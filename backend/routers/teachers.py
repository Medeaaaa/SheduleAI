from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database import get_db
import models, schemas

router = APIRouter(prefix="/teachers", tags=["teachers"])


@router.get("/", response_model=list[schemas.TeacherRead])
def get_all(db: Session = Depends(get_db)):
    return db.query(models.Teacher).all()


@router.get("/{teacher_id}", response_model=schemas.TeacherRead)
def get_one(teacher_id: int, db: Session = Depends(get_db)):
    t = db.get(models.Teacher, teacher_id)
    if not t:
        raise HTTPException(404, "Преподаватель не найден")
    return t


@router.post("/", response_model=schemas.TeacherRead)
def create(teacher: schemas.TeacherCreate, db: Session = Depends(get_db)):
    db_t = models.Teacher(**teacher.model_dump())
    db.add(db_t)
    db.commit()
    db.refresh(db_t)
    return db_t


@router.put("/{teacher_id}", response_model=schemas.TeacherRead)
def update(teacher_id: int, teacher: schemas.TeacherCreate, db: Session = Depends(get_db)):
    db_t = db.get(models.Teacher, teacher_id)
    if not db_t:
        raise HTTPException(404, "Преподаватель не найден")
    for k, v in teacher.model_dump().items():
        setattr(db_t, k, v)
    db.commit()
    db.refresh(db_t)
    return db_t


@router.delete("/{teacher_id}")
def delete(teacher_id: int, db: Session = Depends(get_db)):
    db_t = db.get(models.Teacher, teacher_id)
    if not db_t:
        raise HTTPException(404, "Преподаватель не найден")
    db.delete(db_t)
    db.commit()
    return {"ok": True}


@router.get("/{teacher_id}/unavailability", response_model=list[schemas.TeacherUnavailabilityRead])
def get_unavailability(teacher_id: int, db: Session = Depends(get_db)):
    return (
        db.query(models.TeacherUnavailability)
        .filter(models.TeacherUnavailability.teacher_id == teacher_id)
        .all()
    )


@router.post("/{teacher_id}/unavailability", response_model=schemas.TeacherUnavailabilityRead)
def add_unavailability(
    teacher_id: int,
    unavail: schemas.TeacherUnavailabilityCreate,
    db: Session = Depends(get_db),
):
    if not db.get(models.Teacher, teacher_id):
        raise HTTPException(404, "Преподаватель не найден")
    db_u = models.TeacherUnavailability(teacher_id=teacher_id, **unavail.model_dump())
    db.add(db_u)
    db.commit()
    db.refresh(db_u)
    return db_u


@router.delete("/unavailability/{unavail_id}")
def delete_unavailability(unavail_id: int, db: Session = Depends(get_db)):
    db_u = db.get(models.TeacherUnavailability, unavail_id)
    if not db_u:
        raise HTTPException(404, "Запись не найдена")
    db.delete(db_u)
    db.commit()
    return {"ok": True}
