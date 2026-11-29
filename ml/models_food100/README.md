# Food100 ONNX staging artifacts

This directory contains the **100-class** model exported from Colab on 2026-11-12.

- Source: Google Drive `Myproject_food100/food_classifier.onnx`
- Size: **16,532,589 bytes**
- SHA-256: `9f6959570e714c4c5196b5988c66255248f8d40739ede7ff3be9338ee3b48c24`
- Labels: `classes.json`, exact order from `ml/train_food_100.py`
- Model: split into 15 raw binary Git blobs under `parts/` preserving every byte.

Reassemble and validate with `python ml/assemble_food100.py`. The assembled ONNX is ignored by Git. The API reconstructs a verified model into writable temporary storage when running in a read-only deployment.

Do **not** overwrite `ml/models/food_classifier.onnx` (the Food50 fallback) until testing and deployment review are complete.

## Recorded held-out evaluation

The saved Colab artifact is preserved at [evaluation/test_metrics.json](evaluation/test_metrics.json):

- Classes: 100
- Best epoch: 9
- Best validation macro-F1: 0.79988
- Held-out test accuracy: 0.83829 (83.83%)
- Held-out test macro-F1: 0.83899
- Test images: 22,540

Provenance: copied from the user's Google Drive `Myproject_food100/test_metrics.json` on 29 November 2026. The corresponding ONNX file in that Drive folder was downloaded and its SHA-256 matched the artifact hash above. These metrics are recorded training-run results; this update did not retrain the model or independently recompute the held-out metrics. They are not a real-phone-photo evaluation.

## Recorded error analysis from the same Colab folder

The saved `per_class_report.json` and `confusion_matrix.npy` were inspected from the same `Myproject_food100` Drive folder. Lowest class F1 scores in that report:

| Class | F1 | Test support |
|---|---:|---:|
| apple_pie | 0.596 | 250 |
| ravioli | 0.662 | 250 |
| chocolate_mousse | 0.665 | 250 |
| Banh duc | 0.669 | 133 |
| Banh canh | 0.678 | 193 |

Largest off-diagonal confusion counts in the saved matrix:

| Actual | Predicted | Errors |
|---|---|---:|
| chocolate_mousse | chocolate_cake | 39 |
| ravioli | gnocchi | 32 |
| baby_back_ribs | steak | 17 |
| Banh canh | Hu tieu | 16 |
| Bun rieu | Bun bo Hue | 16 |

These are dataset-test errors from the recorded run, not real-phone-photo results. They identify useful priorities for the next training iteration: collect varied hard examples for visually similar pairs, inspect label consistency, and then re-evaluate on a separate phone-photo set. No retraining or weight changes are included in this PR.
