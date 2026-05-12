import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  isLoggedIn, logout,
  getTeachers, createTeacher, deleteTeacher, type Teacher, type TeacherCreate,
  getGroups, createGroup, deleteGroup, type Group, type GroupCreate,
  getSubjects, createSubject, deleteSubject, type Subject, type SubjectCreate,
  getRooms, createRoom, deleteRoom, type Room, type RoomCreate,
  getCurricula, createCurriculum, deleteCurriculum, type Curriculum, type CurriculumCreate,
} from '../../api';

// ── Общие стили ───────────────────────────────────────────────────────────────

const S = {
  input: {
    padding: '8px 12px', borderRadius: 8, border: '1px solid #e5e7eb',
    fontSize: 14, width: '100%', outline: 'none', boxSizing: 'border-box' as const,
  },
  btn: (color = '#4EF600') => ({
    padding: '8px 16px', borderRadius: 8, border: 'none', cursor: 'pointer',
    backgroundColor: color, color: color === '#4EF600' ? '#1a1a1a' : 'white',
    fontWeight: 600, fontSize: 13,
  }),
  deleteBtn: {
    padding: '4px 10px', borderRadius: 6, border: 'none', cursor: 'pointer',
    backgroundColor: '#fee2e2', color: '#dc2626', fontSize: 12, fontWeight: 600,
  },
  table: { width: '100%', borderCollapse: 'collapse' as const },
  th: { textAlign: 'left' as const, padding: '10px 12px', fontSize: 12, color: '#6b7280', fontWeight: 600, borderBottom: '1px solid #f3f4f6' },
  td: { padding: '10px 12px', fontSize: 14, color: '#1a1a1a', borderBottom: '1px solid #f9fafb' },
  card: { backgroundColor: 'white', borderRadius: 16, padding: 24, boxShadow: '0 1px 4px rgba(0,0,0,0.06)' },
  form: { display: 'flex', gap: 8, flexWrap: 'wrap' as const, alignItems: 'flex-end' },
  label: { fontSize: 12, color: '#6b7280', marginBottom: 4, display: 'block' },
  field: { display: 'flex', flexDirection: 'column' as const, minWidth: 150 },
};

// ── Навбар ────────────────────────────────────────────────────────────────────

function Navbar({ onLogout }: { onLogout: () => void }) {
  return (
    <nav style={{ padding: '16px 32px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', backgroundColor: 'white', boxShadow: '0 1px 4px rgba(0,0,0,0.08)' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={{ width: 32, height: 32, borderRadius: 8, backgroundColor: '#4EF600' }} />
          <span style={{ fontSize: 18, color: '#1a1a1a' }}>ScheduleAI</span>
        </div>
        <Link to="/schedule" style={{ fontSize: 14, color: '#6b7280', textDecoration: 'none' }}>← Расписание</Link>
      </div>
      <button onClick={onLogout} style={S.btn('#f3f4f6')}>Выйти</button>
    </nav>
  );
}

// ── Вкладки ───────────────────────────────────────────────────────────────────

const TABS = ['Учителя', 'Группы', 'Предметы', 'Аудитории', 'Учебный план'] as const;
type Tab = typeof TABS[number];

// ── Учителя ───────────────────────────────────────────────────────────────────

function TeachersTab() {
  const [items, setItems] = useState<Teacher[]>([]);
  const [form, setForm] = useState<TeacherCreate>({ name: '', email: '', max_hours_per_day: 4 });
  const [err, setErr] = useState('');

  useEffect(() => { getTeachers().then(setItems); }, []);

  async function add() {
    setErr('');
    try {
      const t = await createTeacher({ ...form, email: form.email || undefined });
      setItems(p => [...p, t]);
      setForm({ name: '', email: '', max_hours_per_day: 4 });
    } catch (e: unknown) { setErr(e instanceof Error ? e.message : 'Ошибка'); }
  }

  async function remove(id: number) {
    try { await deleteTeacher(id); setItems(p => p.filter(x => x.id !== id)); }
    catch (e: unknown) { setErr(e instanceof Error ? e.message : 'Ошибка'); }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div style={S.card}>
        <h3 style={{ marginBottom: 16, color: '#1a1a1a' }}>Добавить учителя</h3>
        <div style={S.form}>
          <div style={{ ...S.field, minWidth: 220 }}>
            <label style={S.label}>ФИО *</label>
            <input style={S.input} value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} placeholder="Иванов Иван Иванович" />
          </div>
          <div style={S.field}>
            <label style={S.label}>Email</label>
            <input style={S.input} value={form.email} onChange={e => setForm(p => ({ ...p, email: e.target.value }))} placeholder="ivanov@uni.ru" />
          </div>
          <div style={{ ...S.field, minWidth: 120 }}>
            <label style={S.label}>Макс. пар/день</label>
            <input style={S.input} type="number" min={1} max={8} value={form.max_hours_per_day} onChange={e => setForm(p => ({ ...p, max_hours_per_day: Number(e.target.value) }))} />
          </div>
          <button style={S.btn()} onClick={add}>Добавить</button>
        </div>
        {err && <p style={{ color: '#dc2626', fontSize: 13, marginTop: 8 }}>{err}</p>}
      </div>
      <div style={S.card}>
        <table style={S.table}>
          <thead><tr><th style={S.th}>ФИО</th><th style={S.th}>Email</th><th style={S.th}>Макс. пар/день</th><th style={S.th}></th></tr></thead>
          <tbody>
            {items.map(t => (
              <tr key={t.id}>
                <td style={S.td}>{t.name}</td>
                <td style={S.td}>{t.email ?? '—'}</td>
                <td style={S.td}>{t.max_hours_per_day}</td>
                <td style={S.td}><button style={S.deleteBtn} onClick={() => remove(t.id)}>Удалить</button></td>
              </tr>
            ))}
            {items.length === 0 && <tr><td colSpan={4} style={{ ...S.td, color: '#9ca3af', textAlign: 'center' }}>Нет данных</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ── Группы ────────────────────────────────────────────────────────────────────

function GroupsTab() {
  const [items, setItems] = useState<Group[]>([]);
  const [form, setForm] = useState<GroupCreate>({ name: '', size: 25 });
  const [err, setErr] = useState('');

  useEffect(() => { getGroups().then(setItems); }, []);

  async function add() {
    setErr('');
    try { const g = await createGroup(form); setItems(p => [...p, g]); setForm({ name: '', size: 25 }); }
    catch (e: unknown) { setErr(e instanceof Error ? e.message : 'Ошибка'); }
  }

  async function remove(id: number) {
    try { await deleteGroup(id); setItems(p => p.filter(x => x.id !== id)); }
    catch (e: unknown) { setErr(e instanceof Error ? e.message : 'Ошибка'); }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div style={S.card}>
        <h3 style={{ marginBottom: 16, color: '#1a1a1a' }}>Добавить группу</h3>
        <div style={S.form}>
          <div style={S.field}>
            <label style={S.label}>Название *</label>
            <input style={S.input} value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} placeholder="ИТ-23" />
          </div>
          <div style={{ ...S.field, minWidth: 100 }}>
            <label style={S.label}>Кол-во студентов</label>
            <input style={S.input} type="number" min={1} value={form.size} onChange={e => setForm(p => ({ ...p, size: Number(e.target.value) }))} />
          </div>
          <button style={S.btn()} onClick={add}>Добавить</button>
        </div>
        {err && <p style={{ color: '#dc2626', fontSize: 13, marginTop: 8 }}>{err}</p>}
      </div>
      <div style={S.card}>
        <table style={S.table}>
          <thead><tr><th style={S.th}>Название</th><th style={S.th}>Студентов</th><th style={S.th}></th></tr></thead>
          <tbody>
            {items.map(g => (
              <tr key={g.id}>
                <td style={S.td}>{g.name}</td>
                <td style={S.td}>{g.size}</td>
                <td style={S.td}><button style={S.deleteBtn} onClick={() => remove(g.id)}>Удалить</button></td>
              </tr>
            ))}
            {items.length === 0 && <tr><td colSpan={3} style={{ ...S.td, color: '#9ca3af', textAlign: 'center' }}>Нет данных</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ── Предметы ──────────────────────────────────────────────────────────────────

function SubjectsTab() {
  const [items, setItems] = useState<Subject[]>([]);
  const [form, setForm] = useState<SubjectCreate>({ name: '', requires_lab: false });
  const [err, setErr] = useState('');

  useEffect(() => { getSubjects().then(setItems); }, []);

  async function add() {
    setErr('');
    try { const s = await createSubject(form); setItems(p => [...p, s]); setForm({ name: '', requires_lab: false }); }
    catch (e: unknown) { setErr(e instanceof Error ? e.message : 'Ошибка'); }
  }

  async function remove(id: number) {
    try { await deleteSubject(id); setItems(p => p.filter(x => x.id !== id)); }
    catch (e: unknown) { setErr(e instanceof Error ? e.message : 'Ошибка'); }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div style={S.card}>
        <h3 style={{ marginBottom: 16, color: '#1a1a1a' }}>Добавить предмет</h3>
        <div style={S.form}>
          <div style={{ ...S.field, minWidth: 220 }}>
            <label style={S.label}>Название *</label>
            <input style={S.input} value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} placeholder="Линейная алгебра" />
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, paddingBottom: 2 }}>
            <input type="checkbox" id="requires_lab" checked={form.requires_lab} onChange={e => setForm(p => ({ ...p, requires_lab: e.target.checked }))} />
            <label htmlFor="requires_lab" style={{ fontSize: 14, color: '#1a1a1a', cursor: 'pointer' }}>Нужна лаборатория</label>
          </div>
          <button style={S.btn()} onClick={add}>Добавить</button>
        </div>
        {err && <p style={{ color: '#dc2626', fontSize: 13, marginTop: 8 }}>{err}</p>}
      </div>
      <div style={S.card}>
        <table style={S.table}>
          <thead><tr><th style={S.th}>Название</th><th style={S.th}>Лаборатория</th><th style={S.th}></th></tr></thead>
          <tbody>
            {items.map(s => (
              <tr key={s.id}>
                <td style={S.td}>{s.name}</td>
                <td style={S.td}>{s.requires_lab ? '✓' : '—'}</td>
                <td style={S.td}><button style={S.deleteBtn} onClick={() => remove(s.id)}>Удалить</button></td>
              </tr>
            ))}
            {items.length === 0 && <tr><td colSpan={3} style={{ ...S.td, color: '#9ca3af', textAlign: 'center' }}>Нет данных</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ── Аудитории ─────────────────────────────────────────────────────────────────

function RoomsTab() {
  const [items, setItems] = useState<Room[]>([]);
  const [form, setForm] = useState<RoomCreate>({ name: '', capacity: 30, room_type: 'lecture' });
  const [err, setErr] = useState('');

  useEffect(() => { getRooms().then(setItems); }, []);

  async function add() {
    setErr('');
    try { const r = await createRoom(form); setItems(p => [...p, r]); setForm({ name: '', capacity: 30, room_type: 'lecture' }); }
    catch (e: unknown) { setErr(e instanceof Error ? e.message : 'Ошибка'); }
  }

  async function remove(id: number) {
    try { await deleteRoom(id); setItems(p => p.filter(x => x.id !== id)); }
    catch (e: unknown) { setErr(e instanceof Error ? e.message : 'Ошибка'); }
  }

  const typeLabel = (t: string) => ({ lecture: 'Лекция', lab: 'Лаборатория', seminar: 'Семинар' }[t] ?? t);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div style={S.card}>
        <h3 style={{ marginBottom: 16, color: '#1a1a1a' }}>Добавить аудиторию</h3>
        <div style={S.form}>
          <div style={S.field}>
            <label style={S.label}>Название *</label>
            <input style={S.input} value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} placeholder="Ауд. 104" />
          </div>
          <div style={{ ...S.field, minWidth: 100 }}>
            <label style={S.label}>Вместимость</label>
            <input style={S.input} type="number" min={1} value={form.capacity} onChange={e => setForm(p => ({ ...p, capacity: Number(e.target.value) }))} />
          </div>
          <div style={S.field}>
            <label style={S.label}>Тип</label>
            <select style={S.input} value={form.room_type} onChange={e => setForm(p => ({ ...p, room_type: e.target.value }))}>
              <option value="lecture">Лекция</option>
              <option value="seminar">Семинар</option>
              <option value="lab">Лаборатория</option>
            </select>
          </div>
          <button style={S.btn()} onClick={add}>Добавить</button>
        </div>
        {err && <p style={{ color: '#dc2626', fontSize: 13, marginTop: 8 }}>{err}</p>}
      </div>
      <div style={S.card}>
        <table style={S.table}>
          <thead><tr><th style={S.th}>Название</th><th style={S.th}>Вместимость</th><th style={S.th}>Тип</th><th style={S.th}></th></tr></thead>
          <tbody>
            {items.map(r => (
              <tr key={r.id}>
                <td style={S.td}>{r.name}</td>
                <td style={S.td}>{r.capacity}</td>
                <td style={S.td}>{typeLabel(r.room_type)}</td>
                <td style={S.td}><button style={S.deleteBtn} onClick={() => remove(r.id)}>Удалить</button></td>
              </tr>
            ))}
            {items.length === 0 && <tr><td colSpan={4} style={{ ...S.td, color: '#9ca3af', textAlign: 'center' }}>Нет данных</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ── Учебный план ──────────────────────────────────────────────────────────────

function CurriculaTab() {
  const [items, setItems] = useState<Curriculum[]>([]);
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [groups, setGroups] = useState<Group[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [form, setForm] = useState<CurriculumCreate>({ group_id: 0, subject_id: 0, teacher_id: 0, hours_per_week: 2, week_type: 'both' });
  const [err, setErr] = useState('');

  useEffect(() => {
    Promise.all([getCurricula(), getTeachers(), getGroups(), getSubjects()]).then(([c, t, g, s]) => {
      setItems(c); setTeachers(t); setGroups(g); setSubjects(s);
      if (g.length) setForm(p => ({ ...p, group_id: g[0].id }));
      if (s.length) setForm(p => ({ ...p, subject_id: s[0].id }));
      if (t.length) setForm(p => ({ ...p, teacher_id: t[0].id }));
    });
  }, []);

  async function add() {
    setErr('');
    if (!form.group_id || !form.subject_id || !form.teacher_id) { setErr('Заполните все поля'); return; }
    try { const c = await createCurriculum(form); setItems(p => [...p, c]); }
    catch (e: unknown) { setErr(e instanceof Error ? e.message : 'Ошибка'); }
  }

  async function remove(id: number) {
    try { await deleteCurriculum(id); setItems(p => p.filter(x => x.id !== id)); }
    catch (e: unknown) { setErr(e instanceof Error ? e.message : 'Ошибка'); }
  }

  const groupName = (id: number) => groups.find(g => g.id === id)?.name ?? id;
  const subjectName = (id: number) => subjects.find(s => s.id === id)?.name ?? id;
  const teacherName = (id: number) => teachers.find(t => t.id === id)?.name ?? id;
  const wtLabel = (w: string) => ({ both: 'Обе', odd: 'Нечётная', even: 'Чётная' }[w] ?? w);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div style={S.card}>
        <h3 style={{ marginBottom: 16, color: '#1a1a1a' }}>Добавить запись</h3>
        <div style={S.form}>
          <div style={S.field}>
            <label style={S.label}>Группа</label>
            <select style={S.input} value={form.group_id} onChange={e => setForm(p => ({ ...p, group_id: Number(e.target.value) }))}>
              {groups.map(g => <option key={g.id} value={g.id}>{g.name}</option>)}
            </select>
          </div>
          <div style={{ ...S.field, minWidth: 200 }}>
            <label style={S.label}>Предмет</label>
            <select style={S.input} value={form.subject_id} onChange={e => setForm(p => ({ ...p, subject_id: Number(e.target.value) }))}>
              {subjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          </div>
          <div style={{ ...S.field, minWidth: 200 }}>
            <label style={S.label}>Преподаватель</label>
            <select style={S.input} value={form.teacher_id} onChange={e => setForm(p => ({ ...p, teacher_id: Number(e.target.value) }))}>
              {teachers.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
            </select>
          </div>
          <div style={{ ...S.field, minWidth: 80 }}>
            <label style={S.label}>Пар/нед.</label>
            <input style={S.input} type="number" min={1} max={6} value={form.hours_per_week} onChange={e => setForm(p => ({ ...p, hours_per_week: Number(e.target.value) }))} />
          </div>
          <div style={S.field}>
            <label style={S.label}>Неделя</label>
            <select style={S.input} value={form.week_type} onChange={e => setForm(p => ({ ...p, week_type: e.target.value }))}>
              <option value="both">Обе</option>
              <option value="odd">Нечётная</option>
              <option value="even">Чётная</option>
            </select>
          </div>
          <button style={S.btn()} onClick={add}>Добавить</button>
        </div>
        {err && <p style={{ color: '#dc2626', fontSize: 13, marginTop: 8 }}>{err}</p>}
      </div>
      <div style={S.card}>
        <table style={S.table}>
          <thead><tr><th style={S.th}>Группа</th><th style={S.th}>Предмет</th><th style={S.th}>Преподаватель</th><th style={S.th}>Пар/нед.</th><th style={S.th}>Неделя</th><th style={S.th}></th></tr></thead>
          <tbody>
            {items.map(c => (
              <tr key={c.id}>
                <td style={S.td}>{groupName(c.group_id)}</td>
                <td style={S.td}>{subjectName(c.subject_id)}</td>
                <td style={S.td}>{teacherName(c.teacher_id)}</td>
                <td style={S.td}>{c.hours_per_week}</td>
                <td style={S.td}>{wtLabel(c.week_type)}</td>
                <td style={S.td}><button style={S.deleteBtn} onClick={() => remove(c.id)}>Удалить</button></td>
              </tr>
            ))}
            {items.length === 0 && <tr><td colSpan={6} style={{ ...S.td, color: '#9ca3af', textAlign: 'center' }}>Нет данных</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ── Страница ──────────────────────────────────────────────────────────────────

export default function Admin() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<Tab>('Учителя');

  useEffect(() => {
    if (!isLoggedIn()) navigate('/signin');
  }, []);

  function handleLogout() { logout(); navigate('/signin'); }

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#DEE9F1' }}>
      <Navbar onLogout={handleLogout} />

      <div style={{ padding: '24px 32px' }}>
        <h2 style={{ color: '#1a1a1a', marginBottom: 20 }}>Управление данными</h2>

        {/* Tabs */}
        <div style={{ display: 'flex', gap: 4, backgroundColor: 'white', padding: 4, borderRadius: 12, border: '1px solid #e5e7eb', width: 'fit-content', marginBottom: 24 }}>
          {TABS.map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              style={{
                padding: '8px 18px', borderRadius: 9, border: 'none', cursor: 'pointer',
                backgroundColor: activeTab === tab ? '#4EF600' : 'transparent',
                color: '#1a1a1a', fontWeight: activeTab === tab ? 600 : 400,
                fontSize: 14, transition: 'background-color 0.15s',
              }}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Content */}
        {activeTab === 'Учителя'     && <TeachersTab />}
        {activeTab === 'Группы'      && <GroupsTab />}
        {activeTab === 'Предметы'    && <SubjectsTab />}
        {activeTab === 'Аудитории'   && <RoomsTab />}
        {activeTab === 'Учебный план' && <CurriculaTab />}
      </div>
    </div>
  );
}
