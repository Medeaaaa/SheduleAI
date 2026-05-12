from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database import get_db
import models, schemas

router = APIRouter(prefix="/groups", tags=["groups"])


@router.get("/", response_model=list[schemas.GroupRead])
def get_all(db: Session = Depends(get_db)):
    return db.query(models.Group).all()


@router.post("/", response_model=schemas.GroupRead)
def create(group: schemas.GroupCreate, db: Session = Depends(get_db)):
    db_g = models.Group(**group.model_dump())
    db.add(db_g)
    db.commit()
    db.refresh(db_g)
    return db_g


@router.put("/{group_id}", response_model=schemas.GroupRead)
def update(group_id: int, group: schemas.GroupCreate, db: Session = Depends(get_db)):
    db_g = db.get(models.Group, group_id)
    if not db_g:
        raise HTTPException(404, "Группа не найдена")
    for k, v in group.model_dump().items():
        setattr(db_g, k, v)
    db.commit()
    db.refresh(db_g)
    return db_g


@router.delete("/{group_id}")
def delete(group_id: int, db: Session = Depends(get_db)):
    db_g = db.get(models.Group, group_id)
    if not db_g:
        raise HTTPException(404, "Группа не найдена")
    db.delete(db_g)
    db.commit()
    return {"ok": True}
