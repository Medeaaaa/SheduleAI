from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database import get_db
import models, schemas

router = APIRouter(prefix="/subjects", tags=["subjects"])


@router.get("/", response_model=list[schemas.SubjectRead])
def get_all(db: Session = Depends(get_db)):
    return db.query(models.Subject).all()


@router.post("/", response_model=schemas.SubjectRead)
def create(subject: schemas.SubjectCreate, db: Session = Depends(get_db)):
    db_s = models.Subject(**subject.model_dump())
    db.add(db_s)
    db.commit()
    db.refresh(db_s)
    return db_s


@router.put("/{subject_id}", response_model=schemas.SubjectRead)
def update(subject_id: int, subject: schemas.SubjectCreate, db: Session = Depends(get_db)):
    db_s = db.get(models.Subject, subject_id)
    if not db_s:
        raise HTTPException(404, "Предмет не найден")
    for k, v in subject.model_dump().items():
        setattr(db_s, k, v)
    db.commit()
    db.refresh(db_s)
    return db_s


@router.delete("/{subject_id}")
def delete(subject_id: int, db: Session = Depends(get_db)):
    db_s = db.get(models.Subject, subject_id)
    if not db_s:
        raise HTTPException(404, "Предмет не найден")
    db.delete(db_s)
    db.commit()
    return {"ok": True}
