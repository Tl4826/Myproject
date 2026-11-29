"""Colab runner: evaluate labeled images from the user's own_photos Drive folder.

In a Colab cell after cloning the repository and installing requirements:
    import os
    os.environ["NUTRIVN_DRIVE_OWN_PHOTOS_FOLDER_ID"] = "<own_photos folder ID>"
    %run ml/evaluate_drive_photos.py

Google authentication requires interactive approval in Colab.
Drive is read-only; images are downloaded to a temporary Colab directory and removed afterward.
Only explicitly recognized folder names are evaluated.
"""
import argparse
import json
import os
import subprocess
import sys
import tempfile
from pathlib import Path

# Folder names are mapped to exact Food100 labels. None means intentionally excluded.
FOLDER_LABELS = {
    "comtam": "Com tam",
    "phobo": "Pho",
    "bunthitnuong": "Bun thit nuong",
    "banhbeo": "Banh beo",
    "banhkhot": "Banh khot",
    "buncha": None,
    "food_ai": None,
}
IMAGE_MIMES = {"image/jpeg", "image/png", "image/webp", "image/bmp"}
ROOT = Path(__file__).resolve().parent


def load_classes(model_dir):
    data = json.loads((Path(model_dir) / "classes.json").read_text(encoding="utf-8"))
    if isinstance(data, list):
        classes = data
    elif isinstance(data, dict) and isinstance(data.get("classes"), list):
        classes = data["classes"]
    else:
        raise ValueError("Unsupported classes.json format for Drive evaluation")
    if (
        len(classes) not in (50, 100)
        or not all(isinstance(label, str) and label.strip() for label in classes)
        or len(classes) != len(set(classes))
    ):
        raise ValueError("Expected 50 or 100 unique model labels")
    return classes


def discover_source_folders(service, root_folder_id):
    discovered = {}
    page_token = None
    while True:
        page = service.files().list(
            q=(
                f"'{root_folder_id}' in parents and trashed = false "
                "and mimeType = 'application/vnd.google-apps.folder'"
            ),
            fields="nextPageToken,files(id,name,mimeType)",
            pageSize=1000,
            pageToken=page_token,
        ).execute()
        for folder in page.get("files", []):
            name = folder.get("name", "")
            if name in FOLDER_LABELS:
                discovered[name] = (folder["id"], FOLDER_LABELS[name])
        page_token = page.get("nextPageToken")
        if not page_token:
            break
    return discovered


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--model-dir",
        type=Path,
        default=ROOT / ("models_food100" if (ROOT / "models_food100").exists() else "models"),
        help="Directory containing classes.json and the ONNX model or verified shards",
    )
    parser.add_argument(
        "--own-photos-folder-id",
        default=os.environ.get("NUTRIVN_DRIVE_OWN_PHOTOS_FOLDER_ID", "").strip(),
        help="Google Drive folder ID for own_photos; may also be set in the environment",
    )
    parser.add_argument(
        "--aggregate-only", action="store_true",
        help="Write counts and aggregate metrics without per-image reports",
    )
    args = parser.parse_args(argv)
    if not args.own_photos_folder_id:
        raise SystemExit(
            "Set NUTRIVN_DRIVE_OWN_PHOTOS_FOLDER_ID to the ID of your own_photos Drive folder."
        )
    classes = load_classes(args.model_dir)

    try:
        from google.colab import auth
        import google.auth
        from googleapiclient.discovery import build
        from googleapiclient.http import MediaIoBaseDownload
    except ImportError as exc:
        raise SystemExit(
            "This runner requires Google Colab and google-api-python-client: " + str(exc)
        )

    auth.authenticate_user()
    credentials, _ = google.auth.default(
        scopes=["https://www.googleapis.com/auth/drive.readonly"]
    )
    service = build("drive", "v3", credentials=credentials, cache_discovery=False)
    source_folders = discover_source_folders(service, args.own_photos_folder_id)
    if not source_folders:
        raise SystemExit("No recognized food folders found inside own_photos.")

    with tempfile.TemporaryDirectory(prefix="nutrivn-drive-") as temp:
        photos = Path(temp) / "photos"
        manifest = {
            "model_class_count": len(classes),
            "sources": {},
            "excluded_without_model_label": {},
            "download_errors": [],
            "scope_note": (
                "Only explicitly recognized folders are evaluated. This is not a full-model "
                "evaluation unless all model classes have independently labeled photos."
            ),
        }
        for source, (folder_id, target_label) in source_folders.items():
            count = 0
            page_token = None
            if target_label is not None and target_label not in classes:
                raise ValueError(
                    f"Drive folder {source!r} maps to unsupported label {target_label!r}"
                )
            while True:
                page = service.files().list(
                    q=f"'{folder_id}' in parents and trashed = false",
                    fields="nextPageToken,files(id,name,mimeType,size)",
                    pageSize=1000,
                    pageToken=page_token,
                ).execute()
                for file in page.get("files", []):
                    if file["mimeType"] not in IMAGE_MIMES:
                        continue
                    if target_label is None:
                        manifest["excluded_without_model_label"][source] = (
                            manifest["excluded_without_model_label"].get(source, 0) + 1
                        )
                        continue
                    destination = (
                        photos / target_label
                        / (file["id"] + Path(file["name"]).suffix.lower())
                    )
                    destination.parent.mkdir(parents=True, exist_ok=True)
                    try:
                        with destination.open("wb") as output:
                            downloader = MediaIoBaseDownload(
                                output, service.files().get_media(fileId=file["id"])
                            )
                            done = False
                            while not done:
                                _, done = downloader.next_chunk()
                        count += 1
                    except Exception as exc:
                        destination.unlink(missing_ok=True)
                        manifest["download_errors"].append(
                            {"source": source} if args.aggregate_only else {
                                "source": source, "error": str(exc),
                            }
                        )
                page_token = page.get("nextPageToken")
                if not page_token:
                    break
            manifest["sources"][source] = {
                "model_label": target_label,
                "images_downloaded": count,
            }

        report_folder = "own_photos_aggregate" if args.aggregate_only else "own_photos"
        output = ROOT.parent / "evaluation-results" / report_folder
        output.mkdir(parents=True, exist_ok=True)
        (output / "drive_manifest.json").write_text(
            json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8"
        )
        print("Downloaded images:", manifest["sources"])
        print("Excluded without a model label:", manifest["excluded_without_model_label"])
        mapped_labels = {
            item["model_label"]
            for item in manifest["sources"].values()
            if item["model_label"] is not None and item["images_downloaded"] > 0
        }
        print(f"Mapped classes with images: {len(mapped_labels)}/{len(classes)}")
        if not any(item["images_downloaded"] for item in manifest["sources"].values()):
            raise SystemExit("No labeled images downloaded. Check Drive access.")
        subprocess.run(
            [
                sys.executable,
                str(ROOT / "evaluate_real_photos.py"),
                "--photos",
                str(photos),
                "--out",
                str(output),
                "--model-dir",
                str(args.model_dir),
            ] + (["--aggregate-only"] if args.aggregate_only else []),
            check=True,
        )
        print("Reports saved to:", output)
        print("No image files were saved to the report folder or uploaded to GitHub.")


if __name__ == "__main__":
    main()
