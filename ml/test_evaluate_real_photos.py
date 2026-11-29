"""Unit tests for real-photo evaluation summaries and label validation."""
import json
import tempfile
import unittest
from pathlib import Path

from evaluate_real_photos import find_duplicate_images, load_classes, summarize_rows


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
        self.assertEqual(summary["balanced_top1_accuracy"], 0.75)
        self.assertEqual(summary["top3_accuracy"], 1.0)
        self.assertEqual(summary["balanced_top3_accuracy"], 1.0)
        self.assertEqual(summary["classes_evaluated"], 2)
        self.assertEqual(summary["class_coverage"], 0.6667)
        self.assertEqual(summary["missing_classes"], ["Bun bo Hue"])


if __name__ == "__main__":
    unittest.main()
