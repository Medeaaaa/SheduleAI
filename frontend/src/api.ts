const BASE = 'http://localhost:8000';

function getToken() {
  return localStorage.getItem('token');
}

function authHeaders(): HeadersInit {
  const token = getToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    ...init,
    headers: { ...authHeaders(), ...(init.headers ?? {}) },
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.detail ?? `HTTP ${res.status}`);
  }
  return res.json();
}

const JSON_HEADERS = { 'Content-Type': 'application/json' };

// ── Auth ─────────────────────────────────────────────────────────────────────

export async function login(email: string, password: string): Promise<string> {
  const form = new URLSearchParams({ username: email, password });
  const data = await request<{ access_token: string }>('/auth/login', { method: 'POST', body: form });
  localStorage.setItem('token', data.access_token);
  return data.access_token;
}

export async function register(email: string, password: string) {
  return request('/auth/register', {
    method: 'POST', headers: JSON_HEADERS, body: JSON.stringify({ email, password }),
  });
}

export function logout() { localStorage.removeItem('token'); }
export function isLoggedIn() { return !!getToken(); }

// ── Schedule ─────────────────────────────────────────────────────────────────

export interface ScheduleEntry {
  id: number;
  group_id: number; group_name: string;
  subject_id: number; subject_name: string;
  teacher_id: number; teacher_name: string;
  room_id: number; room_name: string; room_capacity: number;
  day: number; slot: number; week_type: string; is_manual: boolean;
}

export const getSchedule = (): Promise<ScheduleEntry[]> => request('/schedule/');
export const generateSchedule = (): Promise<ScheduleEntry[]> => request('/schedule/generate', { method: 'POST' });
export const updateEntry = (id: number, patch: Partial<Pick<ScheduleEntry, 'day' | 'slot' | 'room_id' | 'week_type'>>): Promise<ScheduleEntry> =>
  request(`/schedule/${id}`, { method: 'PATCH', headers: JSON_HEADERS, body: JSON.stringify(patch) });
export const deleteEntry = (id: number): Promise<void> => request(`/schedule/${id}`, { method: 'DELETE' });

// ── Teachers ──────────────────────────────────────────────────────────────────

export interface Teacher { id: number; name: string; email: string | null; max_hours_per_day: number; }
export interface TeacherCreate { name: string; email?: string; max_hours_per_day: number; }

export const getTeachers = (): Promise<Teacher[]> => request('/teachers/');
export const createTeacher = (data: TeacherCreate): Promise<Teacher> =>
  request('/teachers/', { method: 'POST', headers: JSON_HEADERS, body: JSON.stringify(data) });
export const deleteTeacher = (id: number): Promise<void> => request(`/teachers/${id}`, { method: 'DELETE' });

// ── Groups ────────────────────────────────────────────────────────────────────

export interface Group { id: number; name: string; size: number; }
export interface GroupCreate { name: string; size: number; }

export const getGroups = (): Promise<Group[]> => request('/groups/');
export const createGroup = (data: GroupCreate): Promise<Group> =>
  request('/groups/', { method: 'POST', headers: JSON_HEADERS, body: JSON.stringify(data) });
export const deleteGroup = (id: number): Promise<void> => request(`/groups/${id}`, { method: 'DELETE' });

// ── Subjects ──────────────────────────────────────────────────────────────────

export interface Subject { id: number; name: string; requires_lab: boolean; }
export interface SubjectCreate { name: string; requires_lab: boolean; }

export const getSubjects = (): Promise<Subject[]> => request('/subjects/');
export const createSubject = (data: SubjectCreate): Promise<Subject> =>
  request('/subjects/', { method: 'POST', headers: JSON_HEADERS, body: JSON.stringify(data) });
export const deleteSubject = (id: number): Promise<void> => request(`/subjects/${id}`, { method: 'DELETE' });

// ── Rooms ─────────────────────────────────────────────────────────────────────

export interface Room { id: number; name: string; capacity: number; room_type: string; }
export interface RoomCreate { name: string; capacity: number; room_type: string; }

export const getRooms = (): Promise<Room[]> => request('/rooms/');
export const createRoom = (data: RoomCreate): Promise<Room> =>
  request('/rooms/', { method: 'POST', headers: JSON_HEADERS, body: JSON.stringify(data) });
export const deleteRoom = (id: number): Promise<void> => request(`/rooms/${id}`, { method: 'DELETE' });

// ── Curricula ─────────────────────────────────────────────────────────────────

export interface Curriculum { id: number; group_id: number; subject_id: number; teacher_id: number; hours_per_week: number; week_type: string; }
export interface CurriculumCreate { group_id: number; subject_id: number; teacher_id: number; hours_per_week: number; week_type: string; }

export const getCurricula = (): Promise<Curriculum[]> => request('/curricula/');
export const createCurriculum = (data: CurriculumCreate): Promise<Curriculum> =>
  request('/curricula/', { method: 'POST', headers: JSON_HEADERS, body: JSON.stringify(data) });
export const deleteCurriculum = (id: number): Promise<void> => request(`/curricula/${id}`, { method: 'DELETE' });
