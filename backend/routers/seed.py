"""
Тестовые данные для разработки.
POST /seed — заполняет БД, если она пустая.
DELETE /seed — очищает всё (кроме пользователей).
"""
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from database import get_db
import models
import auth as auth_utils

router = APIRouter(prefix="/seed", tags=["dev"])


TEACHERS = [
    {"name": "Иванов Александр Сергеевич",  "email": "ivanov@uni.ru",   "max_hours_per_day": 4},
    {"name": "Петрова Мария Ивановна",       "email": "petrova@uni.ru",  "max_hours_per_day": 4},
    {"name": "Сидоров Дмитрий Николаевич",   "email": "sidorov@uni.ru",  "max_hours_per_day": 4},
    {"name": "Козлова Елена Владимировна",   "email": "kozlova@uni.ru",  "max_hours_per_day": 3},
    {"name": "Новиков Андрей Петрович",      "email": "novikov@uni.ru",  "max_hours_per_day": 4},
    {"name": "Морозова Светлана Андреевна",  "email": "morozova@uni.ru", "max_hours_per_day": 3},
]

SUBJECTS = [
    {"name": "Математический анализ",           "requires_lab": False},
    {"name": "Алгоритмы и структуры данных",    "requires_lab": False},
    {"name": "Базы данных",                      "requires_lab": False},
    {"name": "Операционные системы",             "requires_lab": False},
    {"name": "Программирование на Python",       "requires_lab": True},
    {"name": "Экономика",                        "requires_lab": False},
    {"name": "Английский язык",                  "requires_lab": False},
    {"name": "Физика",                           "requires_lab": False},
]

ROOMS = [
    {"name": "Ауд. 101", "capacity": 50, "room_type": "lecture"},
    {"name": "Ауд. 102", "capacity": 50, "room_type": "lecture"},
    {"name": "Ауд. 103", "capacity": 60, "room_type": "lecture"},
    {"name": "Ауд. 201", "capacity": 40, "room_type": "lecture"},
    {"name": "Ауд. 202", "capacity": 30, "room_type": "seminar"},
    {"name": "Ауд. 203", "capacity": 25, "room_type": "seminar"},
    {"name": "Лаб. 301", "capacity": 20, "room_type": "lab"},
    {"name": "Лаб. 302", "capacity": 20, "room_type": "lab"},
    {"name": "Лаб. 303", "capacity": 25, "room_type": "lab"},
]

GROUPS = [
    {"name": "ИТ-21", "size": 25},
    {"name": "ИТ-22", "size": 22},
    {"name": "ЭК-21", "size": 30},
]

# (group_idx, subject_idx, teacher_idx, hours_per_week, week_type)
CURRICULA = [
    # ИТ-21
    (0, 0, 0, 2, "both"),  # Матанализ — Иванов
    (0, 1, 2, 2, "both"),  # Алгоритмы — Сидоров
    (0, 4, 4, 2, "both"),  # Python(lab) — Новиков
    (0, 6, 5, 2, "both"),  # Английский — Морозова
    # ИТ-22
    (1, 0, 0, 2, "both"),  # Матанализ — Иванов
    (1, 2, 1, 2, "both"),  # БД — Петрова
    (1, 3, 3, 2, "both"),  # ОС — Козлова
    (1, 4, 4, 2, "both"),  # Python(lab) — Новиков
    # ЭК-21
    (2, 5, 3, 2, "both"),  # Экономика — Козлова
    (2, 0, 0, 2, "both"),  # Матанализ — Иванов
    (2, 7, 1, 2, "both"),  # Физика — Петрова
    (2, 6, 5, 2, "both"),  # Английский — Морозова
]


USERS = [
    {"email": "admin",   "password": "admin",   "is_admin": True},
    {"email": "teacher", "password": "teacher", "is_admin": False},
]


@router.post("/")
def seed(db: Session = Depends(get_db)):
    if db.query(models.Teacher).count() > 0:
        return {"status": "already seeded", "message": "БД уже содержит данные"}

    for u in USERS:
        if not db.query(models.User).filter(models.User.email == u["email"]).first():
            db.add(models.User(
                email=u["email"],
                hashed_password=auth_utils.hash_password(u["password"]),
                is_admin=u["is_admin"],
            ))

    teachers = [models.Teacher(**t) for t in TEACHERS]
    db.add_all(teachers)

    subjects = [models.Subject(**s) for s in SUBJECTS]
    db.add_all(subjects)

    rooms = [models.Room(**r) for r in ROOMS]
    db.add_all(rooms)

    groups = [models.Group(**g) for g in GROUPS]
    db.add_all(groups)

    db.flush()  # получаем id до commit

    for g_idx, s_idx, t_idx, hours, wt in CURRICULA:
        db.add(models.Curriculum(
            group_id=groups[g_idx].id,
            subject_id=subjects[s_idx].id,
            teacher_id=teachers[t_idx].id,
            hours_per_week=hours,
            week_type=wt,
        ))

    db.commit()
    return {
        "status": "ok",
        "teachers": len(teachers),
        "subjects": len(subjects),
        "rooms": len(rooms),
        "groups": len(groups),
        "curricula": len(CURRICULA),
    }


@router.delete("/")
def clear(db: Session = Depends(get_db)):
    db.query(models.ScheduleEntry).delete()
    db.query(models.Curriculum).delete()
    db.query(models.TeacherUnavailability).delete()
    db.query(models.Teacher).delete()
    db.query(models.Subject).delete()
    db.query(models.Room).delete()
    db.query(models.Group).delete()
    db.query(models.User).delete()
    db.commit()
    return {"status": "cleared"}
