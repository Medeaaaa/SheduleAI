from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database import get_db
import models, schemas

router = APIRouter(prefix="/curricula", tags=["curricula"])


@router.get("/", response_model=list[schemas.CurriculumRead])
def get_all(db: Session = Depends(get_db)):
    return db.query(models.Curriculum).all()


@router.post("/", response_model=schemas.CurriculumRead)
def create(curriculum: schemas.CurriculumCreate, db: Session = Depends(get_db)):
    db_c = models.Curriculum(**curriculum.model_dump())
    db.add(db_c)
    db.commit()
    db.refresh(db_c)
    return db_c


@router.put("/{curriculum_id}", response_model=schemas.CurriculumRead)
def update(curriculum_id: int, curriculum: schemas.CurriculumCreate, db: Session = Depends(get_db)):
    db_c = db.get(models.Curriculum, curriculum_id)
    if not db_c:
        raise HTTPException(404, "Запись учебного плана не найдена")
    for k, v in curriculum.model_dump().items():
        setattr(db_c, k, v)
    db.commit()
    db.refresh(db_c)
    return db_c


@router.delete("/{curriculum_id}")
def delete(curriculum_id: int, db: Session = Depends(get_db)):
    db_c = db.get(models.Curriculum, curriculum_id)
    if not db_c:
        raise HTTPException(404, "Запись учебного плана не найдена")
    db.delete(db_c)
    db.commit()
    return {"ok": True}
