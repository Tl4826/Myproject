"""Unit tests for deployed API health validation in smoke_test.py."""
import json
import unittest

from smoke_test import validate_health_response, validate_prediction_response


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


class SmokeTestPredictionValidation(unittest.TestCase):
    def setUp(self):
        self.labels = ["Pho", "pizza", "sushi"]
        self.response = {
            "mon": "Pho",
            "do_tin_cay": 0.55,
            "top3": [
                {"mon": label, "do_tin_cay": score}
                for label, score in zip(self.labels, [0.55, 0.35, 0.10])
            ],
        }

    def validate(self):
        validate_prediction_response(200, json.dumps(self.response), self.labels)

    def test_accepts_ordered_candidates(self):
        self.validate()

    def test_rejects_invalid_candidate_scores(self):
        for score in (True, "0.1", float("nan"), -0.1, 1.1):
            with self.subTest(score=score):
                self.response["top3"][2]["do_tin_cay"] = score
                with self.assertRaisesRegex(AssertionError, "Invalid candidate score"):
                    self.validate()

    def test_rejects_duplicate_candidates(self):
        self.response["top3"][2]["mon"] = "pizza"
        with self.assertRaisesRegex(AssertionError, "distinct"):
            self.validate()

    def test_rejects_unsorted_candidates(self):
        self.response["top3"][1:] = reversed(self.response["top3"][1:])
        with self.assertRaisesRegex(AssertionError, "descending"):
            self.validate()

    def test_rejects_mismatched_top_score(self):
        self.response["do_tin_cay"] = 0.50
        with self.assertRaisesRegex(AssertionError, "First candidate"):
            self.validate()


if __name__ == "__main__":
    unittest.main()
