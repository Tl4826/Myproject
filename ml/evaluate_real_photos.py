"""Evaluate Food50 or Food100 ONNX on independently labeled photos.

Dataset layout:
  photos/
    Banh cuon/001.jpg
    Hu tieu/001.jpg
    Pho/001.jpg
Folder names MUST exactly match the selected model_dir/classes.json.
Run from repository root:
  python ml/evaluate_real_photos.py --photos path/to/photos --out evaluation-results
Photos are processed locally and are never uploaded or copied into the report.
"""
import argparse
import csv
import hashlib
import json
import sys
from collections import Counter, defaultdict
from pathlib import Path

import numpy as np
import onnxruntime as ort
from PIL import Image, ImageOps, UnidentifiedImageError

ROOT = Path(__file__).resolve().parent
sys.path.insert(0, str(ROOT.parent))
MODEL_DIR = ROOT / ("models_food100" if (ROOT / "models_food100").exists() else "models")
MEAN = np.array([0.485, 0.456, 0.406], dtype=np.float32)
STD = np.array([0.229, 0.224, 0.225], dtype=np.float32)
EXTENSIONS = {".jpg", ".jpeg", ".png", ".webp", ".bmp"}


def load_classes(path):
    path = Path(path)
    if path.is_dir():
        path = path / "classes.json"
    labels_data = json.loads(path.read_text(encoding="utf-8"))
    if isinstance(labels_data, list):
        classes = labels_data
    elif isinstance(labels_data, dict) and isinstance(labels_data.get("classes"), list):
        classes = labels_data["classes"]
    elif isinstance(labels_data, dict) and all(str(key).isdigit() for key in labels_data):
        indexes = sorted(int(key) for key in labels_data)
        if indexes != list(range(len(indexes))):
            raise ValueError("Numeric class indexes must be contiguous from zero")
        classes = [labels_data[str(index)] for index in indexes]
    elif isinstance(labels_data, dict) and all(
        isinstance(value, int) and not isinstance(value, bool)
        for value in labels_data.values()
    ):
        indexes = sorted(labels_data.values())
        if indexes != list(range(len(indexes))):
            raise ValueError("Class indexes must be contiguous from zero")
        classes = [
            name for name, _ in sorted(labels_data.items(), key=lambda item: item[1])
        ]
    else:
        raise ValueError("Unsupported classes.json format")

    if (
        not isinstance(classes, list)
        or len(classes) not in (50, 100)
        or not all(isinstance(label, str) and label.strip() for label in classes)
        or len(classes) != len(set(classes))
    ):
        raise ValueError("Expected 50 or 100 unique, non-empty class labels")
    return classes


def preprocess(path, class_count):
    with Image.open(path) as source:
        image = ImageOps.exif_transpose(source).convert("RGB")
    if class_count == 100:
        w, h = image.size
        if w <= h:
            new_w, new_h = 256, int(256 * h / w)
        else:
            new_w, new_h = int(256 * w / h), 256
        image = image.resize((new_w, new_h), Image.Resampling.BILINEAR)
        left, top = (new_w - 224) // 2, (new_h - 224) // 2
        image = image.crop((left, top, left + 224, top + 224))
    else:
        image = image.resize((224, 224), Image.Resampling.BILINEAR)
    pixels = np.asarray(image, dtype=np.float32) / 255.0
    return ((pixels - MEAN) / STD).transpose(2, 0, 1)[None]


def find_duplicate_images(items):
    """Return exact duplicate image paths so repeated files cannot inflate accuracy."""
    seen = {}
    duplicates = []
    for path, _label in items:
        digest = hashlib.sha256(Path(path).read_bytes()).hexdigest()
        if digest in seen:
            duplicates.append((str(path), str(seen[digest])))
        else:
            seen[digest] = path
    return duplicates


def summarize_rows(rows, classes, failures=None):
    if not rows:
        raise ValueError("No valid prediction rows to summarize")
    failures = failures or []
    per_class = defaultdict(list)
    confusion = Counter()
    for row in rows:
        per_class[row["actual"]].append(row)
        if not row["top1_correct"]:
            confusion[(row["actual"], row["predicted"])] += 1

    class_results = [
        {
            "class": label,
            "images": len(per_class[label]),
            "top1_accuracy": round(
                sum(item["top1_correct"] for item in per_class[label])
                / len(per_class[label]),
                4,
            ),
            "top3_accuracy": round(
                sum(item["top3_correct"] for item in per_class[label])
                / len(per_class[label]),
                4,
            ),
        }
        for label in classes
        if per_class[label]
    ]
    macro_top1 = sum(item["top1_accuracy"] for item in class_results) / len(class_results)
    macro_top3 = sum(item["top3_accuracy"] for item in class_results) / len(class_results)
    missing_classes = [label for label in classes if not per_class[label]]
    return {
        "model_class_count": len(classes),
        "images_evaluated": len(rows),
        "images_skipped": len(failures),
        "classes_evaluated": len(class_results),
        "class_coverage": round(len(class_results) / len(classes), 4),
        "top1_accuracy": round(
            sum(row["top1_correct"] for row in rows) / len(rows), 4
        ),
        "top3_accuracy": round(
            sum(row["top3_correct"] for row in rows) / len(rows), 4
        ),
        "balanced_top1_accuracy": round(macro_top1, 4),
        "balanced_top3_accuracy": round(macro_top3, 4),
        "missing_classes": missing_classes,
        "per_class": class_results,
        "most_confused_pairs": [
            {"actual": actual, "predicted": predicted, "count": count}
            for (actual, predicted), count in confusion.most_common(20)
        ],
        "skipped_files": failures,
        "note": (
            "Results apply only to supplied labeled photos. Overall accuracy is image-weighted; "
            "balanced accuracy is the mean of per-class accuracy. A partial class set is not "
            "a full-model accuracy estimate. Softmax scores are not calibrated, and this "
            "closed-set classifier has no unknown-food detector."
        ),
    }


def evaluate(photos, out, model_dir):
    model_dir = Path(model_dir)
    classes = load_classes(model_dir / "classes.json")
    if not photos.is_dir():
        raise ValueError(f"Photo folder does not exist: {photos}")
    unknown = sorted(
        path.name for path in photos.iterdir()
        if path.is_dir() and path.name not in classes
    )
    if unknown:
        raise ValueError(
            "Unknown class folders (names must match classes.json): " + ", ".join(unknown)
        )
    items = sorted(
        (path, label)
        for label in classes
        for path in (photos / label).rglob("*")
        if path.is_file() and path.suffix.lower() in EXTENSIONS
    )
    if not items:
        raise ValueError("No labeled images found. Use photos/<exact class label>/image.jpg")
    duplicates = find_duplicate_images(items)
    if duplicates:
        sample = "; ".join(f"{current} duplicates {original}" for current, original in duplicates[:5])
        raise ValueError(
            f"Found {len(duplicates)} exact duplicate image files; remove duplicates before evaluation: {sample}"
        )

    model_file = model_dir / "food_classifier.onnx"
    if not model_file.exists() and (model_dir / "parts").is_dir():
        from ml.assemble_food100 import assemble_model
        model_file = assemble_model(
            model_dir,
            Path(__import__("tempfile").gettempdir())
            / "nutrivn-food100"
            / "food_classifier.onnx",
        )
    if not model_file.is_file():
        raise FileNotFoundError(f"ONNX model not found: {model_file}")

    session = ort.InferenceSession(str(model_file), providers=["CPUExecutionProvider"])
    input_name = session.get_inputs()[0].name
    rows, failures = [], []
    for path, actual in items:
        try:
            logits = np.asarray(
                session.run(None, {input_name: preprocess(path, len(classes))})[0]
            ).reshape(-1)
            if logits.size != len(classes) or not np.all(np.isfinite(logits)):
                raise ValueError("Unexpected or non-finite model output")
            probabilities = np.exp(logits - logits.max())
            probabilities /= probabilities.sum()
            indices = np.argsort(probabilities)[::-1][:3]
            predicted = classes[int(indices[0])]
            rows.append({
                "image": str(path.relative_to(photos)),
                "actual": actual,
                "predicted": predicted,
                "confidence": round(float(probabilities[indices[0]]), 5),
                "top1_correct": int(predicted == actual),
                "top3_correct": int(actual in [classes[int(index)] for index in indices]),
                "top3": " | ".join(
                    f"{classes[int(index)]}: {probabilities[index]:.3f}"
                    for index in indices
                ),
            })
        except (OSError, ValueError, UnidentifiedImageError) as exc:
            failures.append({"image": str(path.relative_to(photos)), "error": str(exc)})

    if not rows:
        raise ValueError("No images could be evaluated")
    out.mkdir(parents=True, exist_ok=True)
    with (out / "predictions.csv").open("w", newline="", encoding="utf-8-sig") as file:
        writer = csv.DictWriter(file, fieldnames=list(rows[0]))
        writer.writeheader()
        writer.writerows(rows)

    summary = summarize_rows(rows, classes, failures)
    (out / "summary.json").write_text(
        json.dumps(summary, indent=2, ensure_ascii=False), encoding="utf-8"
    )
    print(
        f"Evaluated {len(rows)} photos across "
        f"{summary['classes_evaluated']}/{len(classes)} classes; "
        f"skipped {len(failures)}"
    )
    print(
        f"Top-1: {summary['top1_accuracy']:.1%}; "
        f"Top-3: {summary['top3_accuracy']:.1%}; "
        f"balanced Top-1: {summary['balanced_top1_accuracy']:.1%}"
    )
    print(f"Reports: {out / 'summary.json'} and {out / 'predictions.csv'}")
    if summary["missing_classes"]:
        print(
            f"Warning: {len(summary['missing_classes'])} of {len(classes)} classes "
            "have no labeled photos; do not report this as full-model accuracy."
        )


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--photos", type=Path, required=True)
    parser.add_argument("--out", type=Path, default=Path("evaluation-results"))
    parser.add_argument("--model-dir", type=Path, default=MODEL_DIR)
    args = parser.parse_args()
    try:
        evaluate(args.photos, args.out, args.model_dir)
    except (OSError, ValueError, ort.OnnxRuntimeError) as exc:
        print(f"Evaluation failed: {exc}", file=sys.stderr)
        sys.exit(1)
