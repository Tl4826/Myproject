"""Unit tests for real-photo evaluation summaries and label validation."""
import io
import json
import tempfile
import unittest
from contextlib import redirect_stdout
from pathlib import Path
from unittest.mock import patch

import numpy as np
from PIL import Image

from evaluate_real_photos import evaluate, find_duplicate_images, load_classes, summarize_rows


class RealPhotoEvaluationTests(unittest.TestCase):
    def test_loads_food100_classes(self):
        with tempfile.TemporaryDirectory() as temp:
            path = Path(temp) / "classes.json"
            labels = [f"dish_{index}" for index in range(100)]
            path.write_text(json.dumps({"classes": labels}), encoding="utf-8")
            self.assertEqual(load_classes(path), labels)

    def test_rejects_duplicate_class_labels(self):
        with tempfile.TemporaryDirectory() as temp:
            path = Path(temp) / "classes.json"
            path.write_text(json.dumps(["Pho"] * 50), encoding="utf-8")
            with self.assertRaisesRegex(ValueError, "unique"):
                load_classes(path)


    def test_detects_exact_duplicate_images(self):
        with tempfile.TemporaryDirectory() as temp:
            first = Path(temp) / "first.jpg"
            second = Path(temp) / "second.jpg"
            third = Path(temp) / "third.jpg"
            first.write_bytes(b"same image bytes")
            second.write_bytes(b"same image bytes")
            third.write_bytes(b"different image bytes")
            duplicates = find_duplicate_images([
                (first, "Pho"), (second, "Com tam"), (third, "Banh beo")
            ])
            self.assertEqual(len(duplicates), 1)
            self.assertEqual(duplicates[0], (str(second), str(first)))

    def test_reports_image_weighted_and_balanced_accuracy(self):
        classes = ["Pho", "Com tam", "Bun bo Hue"]
        rows = [
            {"actual": "Pho", "predicted": "Pho", "top1_correct": 1, "top3_correct": 1},
            {"actual": "Pho", "predicted": "Bun bo Hue", "top1_correct": 0, "top3_correct": 1},
            {"actual": "Com tam", "predicted": "Com tam", "top1_correct": 1, "top3_correct": 1},
        ]
        summary = summarize_rows(rows, classes)
        self.assertEqual(summary["top1_accuracy"], 0.6667)
        self.assertEqual(summary["top1_correct"], 2)
        self.assertEqual(summary["top3_correct"], 3)
        self.assertEqual(summary["balanced_top1_accuracy"], 0.75)
        self.assertEqual(summary["top3_accuracy"], 1.0)
        self.assertEqual(summary["balanced_top3_accuracy"], 1.0)
        self.assertEqual(summary["classes_evaluated"], 2)
        self.assertEqual(summary["class_coverage"], 0.6667)
        self.assertEqual(summary["missing_classes"], ["Bun bo Hue"])

    def test_aggregate_report_keeps_counts_without_image_names(self):
        with tempfile.TemporaryDirectory() as temp:
            root = Path(temp)
            model = root / "food_classifier.onnx"
            model.write_bytes(b"stub model")
            labels = [f"dish_{index}" for index in range(100)]
            (root / "classes.json").write_text(json.dumps(labels), encoding="utf-8")
            photos = root / "photos"
            label_dir = photos / labels[0]
            label_dir.mkdir(parents=True)
            Image.new("RGB", (9, 7)).save(label_dir / "private-original.jpg")
            (label_dir / "private-broken.jpg").write_text("invalid image", encoding="utf-8")

            out = root / "report"
            with patch("evaluate_real_photos.ort.InferenceSession") as session:
                session.return_value.get_inputs.return_value = [type("Input", (), {"name": "image"})()]
                session.return_value.run.return_value = [np.arange(100, 0, -1, dtype=np.float32)]
                with redirect_stdout(io.StringIO()):
                    evaluate(photos, out, root, aggregate_only=True)

            self.assertEqual({path.name for path in out.iterdir()}, {"summary.json"})
            report = (out / "summary.json").read_text(encoding="utf-8")
            self.assertNotIn("private-", report)
            summary = json.loads(report)
            self.assertEqual(summary["images_evaluated"], 1)
            self.assertEqual(summary["images_skipped"], 1)
            self.assertEqual(summary["top1_correct"], 1)
            self.assertNotIn("skipped_files", summary)
            self.assertEqual(summary["runtime"]["provider"], "CPUExecutionProvider")

            (root / "model.sha256").write_text("0" * 64, encoding="ascii")
            with self.assertRaisesRegex(ValueError, "does not match model.sha256"):
                evaluate(photos, out, root, aggregate_only=True)


if __name__ == "__main__":
    unittest.main()
