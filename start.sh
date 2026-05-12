#!/bin/bash

ROOT="$(cd "$(dirname "$0")" && pwd)"
echo "Starting ScheduleAI..."

# Backend
cd "$ROOT/backend"
source venv/bin/activate
uvicorn main:app --reload --reload-exclude venv &
BACKEND_PID=$!
echo "Backend started (PID $BACKEND_PID) → http://localhost:8000"

# Frontend
cd "$ROOT/frontend"
pnpm dev &
FRONTEND_PID=$!
echo "Frontend started (PID $FRONTEND_PID) → http://localhost:5173"

echo ""
echo "Press Ctrl+C to stop both"

# Останавливаем оба процесса при Ctrl+C
trap "kill $BACKEND_PID $FRONTEND_PID 2>/dev/null; echo 'Stopped.'" INT
wait
