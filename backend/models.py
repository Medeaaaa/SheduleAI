from sqlalchemy import Column, Integer, String, Boolean, ForeignKey
from sqlalchemy.orm import relationship
from database import Base


class User(Base):
    __tablename__ = "users"
    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, nullable=False)
    hashed_password = Column(String, nullable=False)
    is_admin = Column(Boolean, default=False)


class Teacher(Base):
    __tablename__ = "teachers"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    email = Column(String, unique=True, nullable=True)
    max_hours_per_day = Column(Integer, default=4)

    unavailabilities = relationship(
        "TeacherUnavailability", back_populates="teacher", cascade="all, delete-orphan"
    )
    curricula = relationship("Curriculum", back_populates="teacher")


class TeacherUnavailability(Base):
    """Слот, в который преподаватель недоступен (жёсткое ограничение)."""
    __tablename__ = "teacher_unavailabilities"
    id = Column(Integer, primary_key=True, index=True)
    teacher_id = Column(Integer, ForeignKey("teachers.id"))
    day = Column(Integer)                      # 0=Пн .. 5=Сб
    slot = Column(Integer)                     # 1..8
    week_type = Column(String, default="both") # odd / even / both
    teacher = relationship("Teacher", back_populates="unavailabilities")


class Subject(Base):
    __tablename__ = "subjects"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    requires_lab = Column(Boolean, default=False)
    curricula = relationship("Curriculum", back_populates="subject")


class Room(Base):
    __tablename__ = "rooms"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    capacity = Column(Integer, nullable=False)
    room_type = Column(String, default="lecture")  # lecture / lab / seminar


class Group(Base):
    __tablename__ = "groups"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    size = Column(Integer, nullable=False)
    curricula = relationship("Curriculum", back_populates="group")


class Curriculum(Base):
    """Учебный план: какая группа, у какого препода, какой предмет и сколько пар в неделю."""
    __tablename__ = "curricula"
    id = Column(Integer, primary_key=True, index=True)
    group_id = Column(Integer, ForeignKey("groups.id"))
    subject_id = Column(Integer, ForeignKey("subjects.id"))
    teacher_id = Column(Integer, ForeignKey("teachers.id"))
    hours_per_week = Column(Integer, default=2)    # пар в неделю (для каждого применимого типа недели)
    week_type = Column(String, default="both")     # both / odd / even

    group = relationship("Group", back_populates="curricula")
    subject = relationship("Subject", back_populates="curricula")
    teacher = relationship("Teacher", back_populates="curricula")


class ScheduleEntry(Base):
    __tablename__ = "schedule_entries"
    id = Column(Integer, primary_key=True, index=True)
    group_id = Column(Integer, ForeignKey("groups.id"))
    subject_id = Column(Integer, ForeignKey("subjects.id"))
    teacher_id = Column(Integer, ForeignKey("teachers.id"))
    room_id = Column(Integer, ForeignKey("rooms.id"))
    day = Column(Integer)          # 0=Пн .. 5=Сб
    slot = Column(Integer)         # 1..8
    week_type = Column(String)     # odd / even / both
    is_manual = Column(Boolean, default=False)

    group = relationship("Group")
    subject = relationship("Subject")
    teacher = relationship("Teacher")
    room = relationship("Room")
