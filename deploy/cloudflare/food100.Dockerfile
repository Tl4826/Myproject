# Build from repository root: docker build -f deploy/cloudflare/food100.Dockerfile .
# Standalone AI backend; gateway must map /api/health and /api/predict to /health and /predict.
FROM python:3.12-slim
ENV PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1 FOOD_MODEL_VARIANT=100 MODEL_DIR=/app/ml/models_food100
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY ml/service/app.py ml/service/app.py
COPY ml/assemble_food100.py ml/assemble_food100.py
COPY ml/models_food100/classes.json ml/models_food100/model.sha256 ml/models_food100/
COPY ml/models_food100/parts/ ml/models_food100/parts/
RUN python ml/assemble_food100.py && chmod 0444 ml/models_food100/food_classifier.onnx && rm -rf ml/models_food100/parts && useradd --system --uid 10001 --no-create-home appuser
USER 10001
EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=5s --start-period=60s CMD ["python", "-c", "import urllib.request,json; assert json.load(urllib.request.urlopen('http://127.0.0.1:8080/health',timeout=4))['class_count']==100"]
CMD ["python", "-m", "uvicorn", "ml.service.app:app", "--host", "0.0.0.0", "--port", "8080"]
