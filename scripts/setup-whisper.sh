#!/usr/bin/env bash
# Downloads the Whisper.cpp English base model into ./models (one time, ~140 MB).
set -euo pipefail
cd "$(dirname "$0")/.."
mkdir -p models
MODEL="${1:-base.en}"
URL="https://huggingface.co/ggerganov/whisper.cpp/resolve/main/ggml-${MODEL}.bin"
if [ -f "models/ggml-${MODEL}.bin" ]; then echo "models/ggml-${MODEL}.bin already exists"; exit 0; fi
echo "Downloading ggml-${MODEL}.bin (model file only; your data never leaves this machine)…"
curl -L --fail -o "models/ggml-${MODEL}.bin" "$URL"
echo "Done. Set WHISPER_MODEL_PATH=./models/ggml-${MODEL}.bin in .env.local"
