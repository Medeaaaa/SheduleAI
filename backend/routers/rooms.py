from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database import get_db
import models, schemas

router = APIRouter(prefix="/rooms", tags=["rooms"])


@router.get("/", response_model=list[schemas.RoomRead])
def get_all(db: Session = Depends(get_db)):
    return db.query(models.Room).all()


@router.post("/", response_model=schemas.RoomRead)
def create(room: schemas.RoomCreate, db: Session = Depends(get_db)):
    db_r = models.Room(**room.model_dump())
    db.add(db_r)
    db.commit()
    db.refresh(db_r)
    return db_r


@router.put("/{room_id}", response_model=schemas.RoomRead)
def update(room_id: int, room: schemas.RoomCreate, db: Session = Depends(get_db)):
    db_r = db.get(models.Room, room_id)
    if not db_r:
        raise HTTPException(404, "Аудитория не найдена")
    for k, v in room.model_dump().items():
        setattr(db_r, k, v)
    db.commit()
    db.refresh(db_r)
    return db_r


@router.delete("/{room_id}")
def delete(room_id: int, db: Session = Depends(get_db)):
    db_r = db.get(models.Room, room_id)
    if not db_r:
        raise HTTPException(404, "Аудитория не найдена")
    db.delete(db_r)
    db.commit()
    return {"ok": True}
