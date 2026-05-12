from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database import get_db
from scheduler.engine import generate_schedule
import models, schemas

router = APIRouter(prefix="/schedule", tags=["schedule"])


def _enrich(e: models.ScheduleEntry) -> dict:
    return {
        "id": e.id,
        "group_id": e.group_id,
        "group_name": e.group.name if e.group else "?",
        "subject_id": e.subject_id,
        "subject_name": e.subject.name if e.subject else "?",
        "teacher_id": e.teacher_id,
        "teacher_name": e.teacher.name if e.teacher else "?",
        "room_id": e.room_id,
        "room_name": e.room.name if e.room else "?",
        "room_capacity": e.room.capacity if e.room else 0,
        "day": e.day,
        "slot": e.slot,
        "week_type": e.week_type,
        "is_manual": e.is_manual,
    }


@router.get("/")
def get_schedule(db: Session = Depends(get_db)):
    entries = db.query(models.ScheduleEntry).all()
    return [_enrich(e) for e in entries]


@router.post("/generate")
def generate(db: Session = Depends(get_db)):
    # Удаляем только авто-сгенерированные записи, ручные — сохраняем
    db.query(models.ScheduleEntry).filter(
        models.ScheduleEntry.is_manual == False
    ).delete()
    db.commit()

    result = generate_schedule(db)
    if result is None:
        raise HTTPException(
            status_code=422,
            detail=(
                "Не удалось построить расписание. "
                "Проверьте ограничения: достаточно ли аудиторий нужного типа и вместимости."
            ),
        )

    for entry_data in result:
        db.add(models.ScheduleEntry(**entry_data))
    db.commit()

    entries = db.query(models.ScheduleEntry).all()
    return [_enrich(e) for e in entries]


@router.patch("/{entry_id}")
def update_entry(
    entry_id: int,
    update: schemas.ScheduleEntryUpdate,
    db: Session = Depends(get_db),
):
    entry = db.get(models.ScheduleEntry, entry_id)
    if not entry:
        raise HTTPException(404, "Запись не найдена")
    for k, v in update.model_dump(exclude_none=True).items():
        setattr(entry, k, v)
    entry.is_manual = True
    db.commit()
    db.refresh(entry)
    return _enrich(entry)


@router.delete("/{entry_id}")
def delete_entry(entry_id: int, db: Session = Depends(get_db)):
    entry = db.get(models.ScheduleEntry, entry_id)
    if not entry:
        raise HTTPException(404, "Запись не найдена")
    db.delete(entry)
    db.commit()
    return {"ok": True}


@router.delete("/")
def clear_schedule(db: Session = Depends(get_db)):
    db.query(models.ScheduleEntry).delete()
    db.commit()
    return {"ok": True}
