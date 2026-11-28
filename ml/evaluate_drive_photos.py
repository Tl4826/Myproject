"""Colab runner: evaluate labeled images from NutriVN own_photos on Google Drive.

Run in Google Colab after cloning the repository:
    %cd /content/Myproject
    %run ml/evaluate_drive_photos.py

Google authentication requires your interactive approval in Colab.
Only downloads images into a temporary directory in Colab; Drive is read-only.
Edit SOURCE_FOLDERS to add each known folder and its exact Food50/Food100 label.
"""
import argparse
import json
import os
import subprocess
import sys
import tempfile
from pathlib import Path

# Verified folder IDs from the connected Drive.
# Add every additional folder here using its exact model label from classes.json.
# Use None only when a folder does not correspond to a supported model label.
SOURCE_FOLDERS = {
    "comtam": ("1hCMH7OQfRjzWQW-ptFpduVoHAQm1lG8R", "Com tam"),
    "phobo": ("1o7KDCyg0CXmXX04wWf5_PlqqXGNfvQ0f", "Pho"),
    "buncha": ("16JjBYyjMx_sNVLd3-4g8xyk8iXF1m1PG", None),
    "bunthitnuong": (
        os.environ.get("NUTRIVN_DRIVE_BUNTHITNUONG_FOLDER_ID", "").strip() or None,
        "Bun thit nuong",
    ),
    "banhbeo": (
        os.environ.get("NUTRIVN_DRIVE_BANHBEO_FOLDER_ID", "").strip() or None,
        "Banh beo",
    ),
    "banhkhot": (
        os.environ.get("NUTRIVN_DRIVE_BANHKHOT_FOLDER_ID", "").strip() or None,
        "Banh khot",
    ),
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
    if len(classes) not in (50, 100) or len(classes) != len(set(classes)):
        raise ValueError("Expected 50 or 100 unique model labels")
    return classes


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--model-dir",
        type=Path,
        default=ROOT / ("models_food100" if (ROOT / "models_food100").exists() else "models"),
        help="Directory containing classes.json and the ONNX model or verified shards",
    )
    args = parser.parse_args(argv)
    classes = load_classes(args.model_dir)
    source_folders = {
        name: (folder_id, label)
        for name, (folder_id, label) in SOURCE_FOLDERS.items()
        if folder_id
    }
    if not source_folders:
        raise SystemExit("No Drive folders configured. Set the NUTRIVN_DRIVE_*_FOLDER_ID variables.")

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
    with tempfile.TemporaryDirectory(prefix="nutrivn-drive-") as temp:
        photos = Path(temp) / "photos"
        manifest = {
            "model_class_count": len(classes),
            "sources": {},
            "excluded_without_model_label": {},
            "download_errors": [],
            "scope_note": (
                "Only explicitly mapped folders are evaluated. This is not a full-model "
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
                        manifest["download_errors"].append({
                            "source": source,
                            "file": file["name"],
                            "error": str(exc),
                        })
                page_token = page.get("nextPageToken")
                if not page_token:
                    break
            manifest["sources"][source] = {
                "model_label": target_label,
                "images_downloaded": count,
            }

        output = ROOT.parent / "evaluation-results" / "own_photos"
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
            ],
            check=True,
        )
        print("Reports saved to:", output)
        print("No image files were saved to the report folder or uploaded to GitHub.")


if __name__ == "__main__":
    main()
