from pydantic import BaseModel, EmailStr
from typing import Optional


# ── Auth ──────────────────────────────────────────────────────────────────────

class UserCreate(BaseModel):
    email: EmailStr
    password: str

class UserRead(BaseModel):
    id: int
    email: str
    is_admin: bool
    model_config = {"from_attributes": True}

class Token(BaseModel):
    access_token: str
    token_type: str


# ── Teacher ───────────────────────────────────────────────────────────────────

class TeacherCreate(BaseModel):
    name: str
    email: Optional[str] = None
    max_hours_per_day: int = 4

class TeacherRead(BaseModel):
    id: int
    name: str
    email: Optional[str]
    max_hours_per_day: int
    model_config = {"from_attributes": True}

class TeacherUnavailabilityCreate(BaseModel):
    day: int        # 0-5
    slot: int       # 1-8
    week_type: str = "both"

class TeacherUnavailabilityRead(BaseModel):
    id: int
    teacher_id: int
    day: int
    slot: int
    week_type: str
    model_config = {"from_attributes": True}


# ── Subject ───────────────────────────────────────────────────────────────────

class SubjectCreate(BaseModel):
    name: str
    requires_lab: bool = False

class SubjectRead(BaseModel):
    id: int
    name: str
    requires_lab: bool
    model_config = {"from_attributes": True}


# ── Room ──────────────────────────────────────────────────────────────────────

class RoomCreate(BaseModel):
    name: str
    capacity: int
    room_type: str = "lecture"  # lecture / lab / seminar

class RoomRead(BaseModel):
    id: int
    name: str
    capacity: int
    room_type: str
    model_config = {"from_attributes": True}


# ── Group ─────────────────────────────────────────────────────────────────────

class GroupCreate(BaseModel):
    name: str
    size: int

class GroupRead(BaseModel):
    id: int
    name: str
    size: int
    model_config = {"from_attributes": True}


# ── Curriculum ────────────────────────────────────────────────────────────────

class CurriculumCreate(BaseModel):
    group_id: int
    subject_id: int
    teacher_id: int
    hours_per_week: int = 2
    week_type: str = "both"  # both / odd / even

class CurriculumRead(BaseModel):
    id: int
    group_id: int
    subject_id: int
    teacher_id: int
    hours_per_week: int
    week_type: str
    model_config = {"from_attributes": True}


# ── Schedule ──────────────────────────────────────────────────────────────────

class ScheduleEntryUpdate(BaseModel):
    day: Optional[int] = None       # 0-5
    slot: Optional[int] = None      # 1-8
    room_id: Optional[int] = None
    teacher_id: Optional[int] = None
    week_type: Optional[str] = None

class ScheduleEntryFull(BaseModel):
    id: int
    group_id: int
    group_name: str
    subject_id: int
    subject_name: str
    teacher_id: int
    teacher_name: str
    room_id: int
    room_name: str
    room_capacity: int
    day: int
    slot: int
    week_type: str
    is_manual: bool
