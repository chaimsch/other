#!/bin/bash
cd "$(dirname "$0")"
PORT="${PORT:-8000}"
if [ -x ".venv/bin/python" ]; then
  PY=".venv/bin/python"
else
  PY="python"
fi
exec "$PY" -m uvicorn backend.main:app --reload --host 0.0.0.0 --port "$PORT"
