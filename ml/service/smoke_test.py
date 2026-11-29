"""Smoke-test the deployed NutriVN AI API without modifying production data.

Usage:
    python ml/service/smoke_test.py https://YOUR-WORKER.workers.dev
    python ml/service/smoke_test.py https://YOUR-WORKER.workers.dev --expected-classes 100
"""
import argparse
import io
import json
import urllib.error
import urllib.request

SUPPORTED_CLASS_COUNTS = {50, 100}


def request(url, data=None, content_type=None):
    # Identify the QA application rather than using the library default.
    headers = {"User-Agent": "NutriVN-QA-Smoke/1.0"}
    if content_type:
        headers["Content-Type"] = content_type
    req = urllib.request.Request(url, data=data, headers=headers)
    try:
        with urllib.request.urlopen(req, timeout=90) as response:
            return response.status, response.read()
    except urllib.error.HTTPError as exc:
        return exc.code, exc.read()


def multipart_image(image_bytes, filename="test.png"):
    boundary = "nutrivn-smoke-test-boundary"
    body = (
        f"--{boundary}\r\n"
        f'Content-Disposition: form-data; name="file"; filename="{filename}"\r\n'
        "Content-Type: image/png\r\n\r\n"
    ).encode() + image_bytes + f"\r\n--{boundary}--\r\n".encode()
    return body, f"multipart/form-data; boundary={boundary}"


def validate_health_response(status, payload, expected_classes=None):
    if status != 200:
        raise AssertionError(f"Health failed: HTTP {status}: {payload!r}")
    try:
        health = json.loads(payload)
    except (TypeError, ValueError) as exc:
        raise AssertionError("Health endpoint did not return valid JSON") from exc
    if not isinstance(health, dict) or health.get("ok") is not True:
        raise AssertionError(f"Health endpoint is not ready: {health!r}")

    classes = health.get("classes")
    if not isinstance(classes, list) or not classes:
        raise AssertionError("Health response is missing its class labels")
    if not all(isinstance(label, str) and label.strip() for label in classes):
        raise AssertionError("Health response contains an invalid class label")
    if len(classes) != len(set(classes)):
        raise AssertionError("Health response contains duplicate class labels")

    class_count = health.get("class_count", len(classes))
    if isinstance(class_count, bool) or not isinstance(class_count, int):
        raise AssertionError(f"Invalid class_count: {class_count!r}")
    if class_count not in SUPPORTED_CLASS_COUNTS:
        raise AssertionError(
            f"Expected a supported 50- or 100-class model, got {class_count}"
        )
    if class_count != len(classes):
        raise AssertionError(
            f"Health class_count={class_count}, but returned {len(classes)} labels"
        )
    if expected_classes is not None and class_count != expected_classes:
        raise AssertionError(
            f"Expected {expected_classes} classes, API returned {class_count}"
        )
    return health


def validate_prediction_response(status, payload, classes):
    if status != 200:
        raise AssertionError(f"Prediction failed: HTTP {status}")
    try:
        result = json.loads(payload)
    except (TypeError, ValueError) as exc:
        raise AssertionError("Prediction endpoint did not return valid JSON") from exc
    if not isinstance(result, dict) or result.get("mon") not in classes:
        raise AssertionError("Unknown predicted class")

    top3 = result.get("top3")
    if not isinstance(top3, list) or len(top3) != 3:
        raise AssertionError("Prediction response must include exactly three candidates")

    labels, scores = [], []
    for candidate in top3:
        if not isinstance(candidate, dict) or candidate.get("mon") not in classes:
            raise AssertionError("Unknown candidate label")
        score = candidate.get("do_tin_cay")
        if type(score) not in (int, float) or not 0 <= score <= 1:
            raise AssertionError("Invalid candidate score")
        labels.append(candidate["mon"])
        scores.append(score)

    if len(set(labels)) != 3 or scores != sorted(scores, reverse=True):
        raise AssertionError("Candidates must be distinct and sorted by descending score")
    score = result.get("do_tin_cay")
    if labels[0] != result["mon"] or type(score) not in (int, float) or scores[0] != score:
        raise AssertionError("First candidate must match the prediction and score")


def main(base_url, expected_classes=None, api_prefix='/api'):
    from PIL import Image

    base_url = base_url.rstrip("/")
    status, payload = request(base_url + api_prefix + "/health")
    health = validate_health_response(status, payload, expected_classes)
    classes = health["classes"]
    print(f"PASS: health and {len(classes)} unique labels")

    body, mime = multipart_image(b"this is not an image", "fake.png")
    status, _ = request(base_url + api_prefix + "/predict", body, mime)
    if status != 400:
        raise AssertionError(f"Invalid image should return HTTP 400, got {status}")
    print("PASS: invalid image rejected (400)")

    buf = io.BytesIO()
    Image.new("RGB", (224, 224), (120, 170, 80)).save(buf, format="PNG")
    body, mime = multipart_image(buf.getvalue())
    status, payload = request(base_url + api_prefix + "/predict", body, mime)
    validate_prediction_response(status, payload, classes)
    print("PASS: image inference and Top 3 response shape")
    print("Note: synthetic image checks API behavior, not classification accuracy.")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("base_url", help="Preview or production API base URL")
    parser.add_argument(
        "--expected-classes",
        type=int,
        choices=sorted(SUPPORTED_CLASS_COUNTS),
        default=None,
        help="Optionally require a specific model variant (50 or 100 classes)",
    )
    parser.add_argument('--api-prefix', choices=['/api', ''], default='/api', help='Use empty prefix for the standalone Render AI service')
    args = parser.parse_args()
    main(args.base_url, args.expected_classes, args.api_prefix)
