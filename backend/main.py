from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from database import engine, Base
import models  # noqa: F401 — регистрирует таблицы в Base

from routers import auth, teachers, rooms, groups, subjects, curricula, schedule, seed

# Создаём все таблицы при старте (SQLite)
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="ScheduleAI API",
    description="API для генерации расписания с помощью CP-SAT (Google OR-Tools)",
    version="0.1.0",
)

# CORS — разрешаем фронтенд на localhost (Vite dev server)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(teachers.router)
app.include_router(rooms.router)
app.include_router(groups.router)
app.include_router(subjects.router)
app.include_router(curricula.router)
app.include_router(schedule.router)
app.include_router(seed.router)


@app.get("/")
def root():
    return {"message": "ScheduleAI API is running. Docs: /docs"}
