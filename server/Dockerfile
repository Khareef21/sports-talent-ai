FROM python:3.12-slim-bookworm

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1

RUN apt-get update && apt-get install -y --no-install-recommends \
    ca-certificates \
    libgl1 \
    libglib2.0-0 \
    libsm6 \
    libxext6 \
    libxrender1 \
    libgomp1 \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

COPY requirements.txt ./
RUN pip install --no-cache-dir -r requirements.txt && \
    python -m pip check

COPY app ./app

RUN mkdir -p app/models && \
    python -c "import os, urllib.request; url = 'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/latest/pose_landmarker_lite.task'; dst = 'app/models/pose_landmarker_lite.task'; urllib.request.urlretrieve(url, dst); assert os.path.isfile(dst) and os.path.getsize(dst) > 1000, 'MediaPipe model download failed or file is too small'"

RUN python -c "import cv2, mediapipe, numpy; from app.main import app; print('Backend import OK')"

EXPOSE 8080

CMD ["sh", "-c", "exec uvicorn app.main:app --host 0.0.0.0 --port ${PORT:-8080}"]
