"""Unit tests for private Google Drive folder discovery and Food100 label mapping."""
import unittest

from evaluate_drive_photos import discover_source_folders, FOLDER_LABELS


class FakeRequest:
    def __init__(self, payload):
        self.payload = payload

    def execute(self):
        return self.payload


class FakeFiles:
    def __init__(self, pages):
        self.pages = list(pages)
        self.queries = []

    def list(self, **kwargs):
        self.queries.append(kwargs)
        return FakeRequest(self.pages.pop(0))


class FakeService:
    def __init__(self, pages):
        self._files = FakeFiles(pages)

    def files(self):
        return self._files


class DriveFolderMappingTests(unittest.TestCase):
    def test_maps_only_exact_supported_food100_labels(self):
        service = FakeService([
            {
                "files": [
                    {"id": "1", "name": "comtam"},
                    {"id": "2", "name": "phobo"},
                    {"id": "3", "name": "buncha"},
                ],
                "nextPageToken": "next",
            },
            {
                "files": [
                    {"id": "4", "name": "bunthitnuong"},
                    {"id": "5", "name": "banhbeo"},
                    {"id": "6", "name": "banhkhot"},
                    {"id": "7", "name": "unknown"},
                    {"id": "8", "name": "food_ai"},
                ],
            },
        ])
        result = discover_source_folders(service, "root-id")
        self.assertEqual(result, {
            "comtam": ("1", "Com tam"),
            "phobo": ("2", "Pho"),
            "buncha": ("3", None),
            "bunthitnuong": ("4", "Bun thit nuong"),
            "banhbeo": ("5", "Banh beo"),
            "banhkhot": ("6", "Banh khot"),
            "food_ai": ("8", None),
        })
        self.assertEqual(len(service._files.queries), 2)

    def test_mapping_labels_are_explicit(self):
        supported = {name: label for name, label in FOLDER_LABELS.items() if label}
        self.assertEqual(set(supported.values()), {
            "Com tam", "Pho", "Bun thit nuong", "Banh beo", "Banh khot"
        })
        self.assertIsNone(FOLDER_LABELS["buncha"])


if __name__ == "__main__":
    unittest.main()
