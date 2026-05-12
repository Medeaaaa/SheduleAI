# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**ScheduleAI** — MVP-система автоматического составления университетского расписания. CP-SAT solver (Google OR-Tools) строит расписание без конфликтов на основе учебного плана. Пользователь может вручную редактировать результат через drag-and-drop интерфейс.

## Running the Project

```bash
# Запустить всё сразу
./start.sh
# Backend → http://localhost:8000  (Swagger docs: /docs)
# Frontend → http://localhost:5173
```

```bash
# Backend отдельно (из backend/)
source venv/bin/activate
uvicorn main:app --reload --reload-exclude venv

# Frontend отдельно (из frontend/)
pnpm dev
```

## Backend Setup (first time)

```bash
cd backend
python -m venv venv
source venv/bin/activate
pip install -r requirements.txt
```

**Важно:** требуется `bcrypt==4.0.1` (не новее) из-за несовместимости с passlib. Уже зафиксировано в requirements.txt.

## Seed & Reset Dev Data

```
POST   http://localhost:8000/seed/   # заполнить БД тестовыми данными
DELETE http://localhost:8000/seed/   # очистить всё включая пользователей
```

Тестовые пользователи: `admin / admin` (is_admin=True), `teacher / teacher` (is_admin=False).

Если после seed пользователи не появились — создать вручную:
```bash
cd backend && source venv/bin/activate
python -c "
from database import SessionLocal; from models import User; from auth import hash_password
db = SessionLocal()
db.add(User(email='admin', hashed_password=hash_password('admin'), is_admin=True))
db.add(User(email='teacher', hashed_password=hash_password('teacher'), is_admin=False))
db.commit()
"
```

## Architecture

### Backend (`backend/`)

| Файл | Роль |
|------|------|
| `main.py` | FastAPI app, CORS, подключение роутеров, `create_all` при старте |
| `database.py` | SQLite engine, `SessionLocal`, dependency `get_db` |
| `models.py` | 8 SQLAlchemy ORM моделей |
| `schemas.py` | Pydantic схемы для запросов/ответов |
| `auth.py` | JWT (24ч), bcrypt хэширование, `get_current_user` dependency |
| `routers/` | По файлу на сущность: auth, teachers, rooms, groups, subjects, curricula, schedule, seed |
| `scheduler/engine.py` | CP-SAT движок: `generate_schedule(db) -> list[dict] | None` |

**Модели данных:**
```
Teacher → TeacherUnavailability (hard constraints для солвера)
Group + Subject + Teacher → Curriculum (учебный план, hours_per_week, week_type)
Curriculum → ScheduleEntry (day 0-5, slot 1-8, room_id, is_manual)
```

**week_type:** `"both"` | `"odd"` | `"even"` — чётная/нечётная неделя. Сессии odd vs even не конфликтуют в солвере.

**Типы аудиторий:** `"lecture"` | `"lab"` | `"seminar"`. Лабораторные предметы (`requires_lab=True`) → только lab аудитории. Обычные предметы → никогда в lab.

**Генерация расписания:**
1. `POST /schedule/generate` → `scheduler/engine.py::generate_schedule(db)`
2. Каждый Curriculum разворачивается в N сессий (N = `hours_per_week`)
3. CP-SAT назначает день/слот/аудиторию: hard — нет двойного бронирования, вместимость, недоступность; soft — минимизировать поздние слоты (≥5)
4. Авто-записи удаляются, ручные (`is_manual=True`) сохраняются
5. `PATCH /schedule/{id}` → помечает запись как `is_manual=True`

**Auth:** JWT Bearer, tokenUrl `/auth/login` принимает OAuth2 form (`username` + `password`). `SECRET_KEY` в `auth.py` — сменить в продакшне.

### Frontend (`frontend/src/`)

React 18 + TypeScript + Vite. Tailwind CSS v4 (без `tailwind.config.js`). shadcn/ui компоненты в `src/components/ui/`.

| Путь | Содержимое |
|------|-----------|
| `App.tsx` | Роутер: `/`, `/signin`, `/reg`, `/schedule`, `/admin` |
| `api.ts` | Централизованный API-слой: все fetch-функции с JWT-заголовками |
| `pages/home/` | Лендинг (без авторизации) |
| `pages/signin/` | Форма входа → POST `/auth/login` → редирект на `/schedule` |
| `pages/reg/` | Форма регистрации → POST `/auth/register` → редирект на `/signin` |
| `pages/schedule/` | Сетка расписания: drag-and-drop, фильтр по группе и неделе, кнопка генерации |
| `pages/admin/` | Управление данными: 5 вкладок (Учителя / Группы / Предметы / Аудитории / Учебный план) |

**Дизайн-токены:** фон `#DEE9F1`, акцент `#4EF600` / `#BDFF9E`, текст `#1a1a1a`. Применяются через inline styles.

**Drag-and-drop:** `react-dnd` + `react-dnd-html5-backend`. При перетаскивании вызывается `PATCH /schedule/{id}` с новым day/slot. Перемещённые записи помечаются жёлтым (`is_manual=True`).

**Аутентификация:** JWT хранится в `localStorage`. `isLoggedIn()` → редирект на `/signin` если токена нет.

## Key Constraints

- `TeacherUnavailability` — жёсткое ограничение, солвер никогда не поставит пару в запрещённый слот
- `is_manual=True` записи не удаляются при повторной генерации
- SQLite без миграций — изменение схемы требует удаления `scheduleai.db`
- `bcrypt==4.0.1` обязателен (passlib несовместима с bcrypt 4.1+)
