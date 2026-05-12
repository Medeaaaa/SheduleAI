"""
Движок генерации расписания на основе Google OR-Tools CP-SAT.

Логика:
  - Для каждой записи учебного плана (Curriculum) создаём N сессий
    (N = hours_per_week), каждая получает переменные: день, слот, аудитория.
  - Жёсткие ограничения:
      1. Преподаватель не может вести две пары одновременно (в рамках одного типа недели).
      2. Группа не может иметь две пары одновременно.
      3. Аудитория не может быть занята дважды в одно время.
      4. Вместимость аудитории ≥ размер группы.
      5. Лабораторные предметы → только лабораторные аудитории.
      6. Недоступность преподавателя (TeacherUnavailability).
  - Мягкая цель: минимизировать число пар в поздних слотах (5–8).
  - Чётная/нечётная неделя: сессии с week_type="both" конфликтуют с обоими.
    Сессии odd vs even — не конфликтуют (разные недели).
"""

from __future__ import annotations
from dataclasses import dataclass
from typing import Optional

from ortools.sat.python import cp_model

DAYS = 6   # Пн=0 .. Сб=5
SLOTS = 8  # пары 1..8 (внутри движка 0-indexed)


@dataclass
class _Session:
    curriculum_id: int
    group_id: int
    group_size: int
    subject_id: int
    requires_lab: bool
    teacher_id: int
    week_type: str   # odd / even / both


@dataclass
class _Room:
    id: int
    capacity: int
    room_type: str   # lecture / lab / seminar


def _weeks_overlap(wt1: str, wt2: str) -> bool:
    """Возвращает True, если две сессии могут оказаться на одной неделе."""
    if wt1 == "both" or wt2 == "both":
        return True
    return wt1 == wt2


def generate_schedule(db) -> Optional[list[dict]]:
    """
    Строит расписание и возвращает список словарей для создания ScheduleEntry.
    Возвращает None если решение не найдено.
    """
    from models import Curriculum, Room, TeacherUnavailability

    curricula = db.query(Curriculum).all()
    rooms = db.query(Room).all()
    unavailabilities = db.query(TeacherUnavailability).all()

    if not curricula:
        return []
    if not rooms:
        return None

    rooms_data = [_Room(r.id, r.capacity, r.room_type) for r in rooms]

    # ── Строим список сессий ──────────────────────────────────────────────────
    sessions: list[_Session] = []
    for c in curricula:
        for _ in range(c.hours_per_week):
            sessions.append(_Session(
                curriculum_id=c.id,
                group_id=c.group_id,
                group_size=c.group.size,
                subject_id=c.subject_id,
                requires_lab=c.subject.requires_lab,
                teacher_id=c.teacher_id,
                week_type=c.week_type,
            ))

    # ── Карта недоступности преподавателей ───────────────────────────────────
    # teacher_id -> set of forbidden timeslots (= day*SLOTS + slot_0indexed)
    # с учётом типа недели сессии
    unavail: dict[int, dict[str, set[int]]] = {}
    for u in unavailabilities:
        ts = u.day * SLOTS + (u.slot - 1)
        unavail.setdefault(u.teacher_id, {"odd": set(), "even": set(), "both": set()})
        unavail[u.teacher_id][u.week_type].add(ts)

    # ── CP-SAT модель ─────────────────────────────────────────────────────────
    model = cp_model.CpModel()
    n = len(sessions)

    day_vars: list = []
    slot_vars: list = []
    room_vars: list = []
    ts_vars: list = []   # combined = day * SLOTS + slot  (0-indexed)

    for i, s in enumerate(sessions):
        d  = model.new_int_var(0, DAYS - 1,          f"d_{i}")
        sl = model.new_int_var(0, SLOTS - 1,         f"sl_{i}")
        r  = model.new_int_var(0, len(rooms_data)-1, f"r_{i}")
        ts = model.new_int_var(0, DAYS * SLOTS - 1,  f"ts_{i}")
        model.add(ts == d * SLOTS + sl)

        day_vars.append(d)
        slot_vars.append(sl)
        room_vars.append(r)
        ts_vars.append(ts)

        # ── Допустимые аудитории ──────────────────────────────────────────
        valid = []
        for ri, room in enumerate(rooms_data):
            if room.capacity < s.group_size:
                continue
            if s.requires_lab and room.room_type != "lab":
                continue
            if not s.requires_lab and room.room_type == "lab":
                continue  # не ставить обычные пары в лабу
            valid.append(ri)

        if not valid:
            # Расслабляем: любая аудитория с достаточной вместимостью
            valid = [ri for ri, room in enumerate(rooms_data) if room.capacity >= s.group_size]

        if not valid:
            # Совсем нет подходящей аудитории — задача нерешаема
            return None

        model.add_allowed_assignments([r], [(v,) for v in valid])

        # ── Недоступность преподавателя ───────────────────────────────────
        if s.teacher_id in unavail:
            t_map = unavail[s.teacher_id]
            if s.week_type == "odd":
                forbidden = t_map["odd"] | t_map["both"]
            elif s.week_type == "even":
                forbidden = t_map["even"] | t_map["both"]
            else:
                forbidden = t_map["odd"] | t_map["even"] | t_map["both"]
            for fts in forbidden:
                model.add(ts != fts)

    # ── Попарные ограничения ──────────────────────────────────────────────────
    for i in range(n):
        for j in range(i + 1, n):
            si, sj = sessions[i], sessions[j]
            if not _weeks_overlap(si.week_type, sj.week_type):
                continue

            ts_i, ts_j = ts_vars[i], ts_vars[j]
            r_i,  r_j  = room_vars[i], room_vars[j]

            # Преподаватель не может быть в двух местах
            if si.teacher_id == sj.teacher_id:
                model.add(ts_i != ts_j)

            # Группа не может иметь две пары одновременно
            if si.group_id == sj.group_id:
                model.add(ts_i != ts_j)

            # Одна аудитория — одна пара в слот
            same_ts = model.new_bool_var(f"sts_{i}_{j}")
            model.add(ts_i == ts_j).only_enforce_if(same_ts)
            model.add(ts_i != ts_j).only_enforce_if(same_ts.Not())
            model.add(r_i != r_j).only_enforce_if(same_ts)

    # ── Мягкая цель: меньше поздних пар (слоты 5-8, индекс 4-7) ─────────────
    late_flags = []
    for i in range(n):
        flag = model.new_bool_var(f"late_{i}")
        model.add(slot_vars[i] >= 4).only_enforce_if(flag)
        model.add(slot_vars[i] < 4).only_enforce_if(flag.Not())
        late_flags.append(flag)

    model.minimize(sum(late_flags))

    # ── Решаем ───────────────────────────────────────────────────────────────
    solver = cp_model.CpSolver()
    solver.parameters.max_time_in_seconds = 30.0
    solver.parameters.num_search_workers = 4
    status = solver.solve(model)

    if status not in (cp_model.OPTIMAL, cp_model.FEASIBLE):
        return None

    # ── Собираем результат ───────────────────────────────────────────────────
    results = []
    for i, s in enumerate(sessions):
        results.append({
            "group_id":   s.group_id,
            "subject_id": s.subject_id,
            "teacher_id": s.teacher_id,
            "room_id":    rooms_data[solver.value(room_vars[i])].id,
            "day":        solver.value(day_vars[i]),
            "slot":       solver.value(slot_vars[i]) + 1,  # → 1-indexed
            "week_type":  s.week_type,
            "is_manual":  False,
        })

    return results
