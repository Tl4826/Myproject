"""Unit tests for deployed API health validation in smoke_test.py."""
import json
import unittest

from smoke_test import validate_health_response


class SmokeTestHealthValidation(unittest.TestCase):
    def payload(self, count):
        labels = [f"dish_{index}" for index in range(count)]
        return json.dumps({"ok": True, "class_count": count, "classes": labels}).encode()

    def test_accepts_food50(self):
        health = validate_health_response(200, self.payload(50))
        self.assertEqual(len(health["classes"]), 50)

    def test_accepts_food100(self):
        health = validate_health_response(200, self.payload(100))
        self.assertEqual(len(health["classes"]), 100)

    def test_can_require_specific_variant(self):
        with self.assertRaisesRegex(AssertionError, "Expected 100 classes"):
            validate_health_response(200, self.payload(50), expected_classes=100)

    def test_rejects_mismatched_count(self):
        payload = json.dumps({
            "ok": True, "class_count": 100, "classes": ["Pho"]
        })
        with self.assertRaisesRegex(AssertionError, "class_count=100"):
            validate_health_response(200, payload)

    def test_rejects_duplicate_labels(self):
        payload = json.dumps({
            "ok": True, "class_count": 50, "classes": ["Pho"] * 50
        })
        with self.assertRaisesRegex(AssertionError, "duplicate"):
            validate_health_response(200, payload)

    def test_rejects_unsupported_class_count(self):
        payload = json.dumps({
            "ok": True, "class_count": 12, "classes": [f"dish_{i}" for i in range(12)]
        })
        with self.assertRaisesRegex(AssertionError, "supported 50"):
            validate_health_response(200, payload)


if __name__ == "__main__":
    unittest.main()
