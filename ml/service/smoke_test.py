"""Smoke-test the deployed NutriVN AI API without modifying production data.

Usage:
    python ml/service/smoke_test.py https://YOUR-PREVIEW.vercel.app
    python ml/service/smoke_test.py https://YOUR-PREVIEW.vercel.app --expected-classes 100
"""
import argparse
import io
import json
import urllib.error
import urllib.request

SUPPORTED_CLASS_COUNTS = {50, 100}


def request(url, data=None, content_type=None):
    headers = {}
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


def main(base_url, expected_classes=None):
    base_url = base_url.rstrip("/")
    status, payload = request(base_url + "/api/health")
    health = validate_health_response(status, payload, expected_classes)
    classes = health["classes"]
    print(f"PASS: health and {len(classes)} unique labels")

    body, mime = multipart_image(b"this is not an image", "fake.png")
    status, _ = request(base_url + "/api/predict", body, mime)
    assert status == 400, f"Invalid image should return HTTP 400, got {status}"
    print("PASS: invalid image rejected (400)")

    try:
        from PIL import Image
    except ImportError:
        print("SKIP: image prediction (install Pillow: pip install pillow)")
        return

    buf = io.BytesIO()
    Image.new("RGB", (224, 224), (120, 170, 80)).save(buf, format="PNG")
    body, mime = multipart_image(buf.getvalue())
    status, payload = request(base_url + "/api/predict", body, mime)
    try:
        result = json.loads(payload)
    except (TypeError, ValueError) as exc:
        raise AssertionError("Prediction endpoint did not return valid JSON") from exc
    assert status == 200, f"Prediction failed: {status}: {result}"
    assert result.get("mon") in classes, "Unknown predicted class"
    assert 0 <= result.get("do_tin_cay", -1) <= 1, "Invalid model score"
    top3 = result.get("top3", [])
    assert len(top3) == 3, f"Expected top3, got {top3}"
    assert all(item.get("mon") in classes for item in top3), "Unknown top3 label"
    assert top3[0]["mon"] == result["mon"], "Top1 does not match prediction"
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
    args = parser.parse_args()
    main(args.base_url, args.expected_classes)
