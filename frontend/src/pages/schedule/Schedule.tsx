import { useEffect, useState, useCallback } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { DndProvider, useDrag, useDrop } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';
import {
  getSchedule,
  generateSchedule,
  updateEntry,
  getGroups,
  logout,
  isLoggedIn,
  type ScheduleEntry,
  type Group,
} from '../../api';

const DAYS = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'];
const SLOTS = [1, 2, 3, 4, 5, 6, 7, 8];
const WEEK_TYPES = [
  { value: 'both', label: 'Обе недели' },
  { value: 'odd',  label: 'Нечётная' },
  { value: 'even', label: 'Чётная' },
];

// ── Drag item ────────────────────────────────────────────────────────────────

const ITEM_TYPE = 'ENTRY';

interface DragItem {
  id: number;
  day: number;
  slot: number;
}

// ── Entry card ───────────────────────────────────────────────────────────────

function EntryCard({ entry, onMoved }: { entry: ScheduleEntry; onMoved: () => void }) {
  const [{ isDragging }, drag] = useDrag<DragItem, void, { isDragging: boolean }>(() => ({
    type: ITEM_TYPE,
    item: { id: entry.id, day: entry.day, slot: entry.slot },
    collect: (monitor) => ({ isDragging: monitor.isDragging() }),
  }));

  return (
    <div
      ref={drag}
      title={`${entry.teacher_name}\n${entry.room_name} (${entry.room_capacity} мест)`}
      style={{
        opacity: isDragging ? 0.4 : 1,
        cursor: 'grab',
        backgroundColor: entry.is_manual ? '#fff9c4' : '#ffffff',
        border: entry.is_manual ? '1.5px solid #f59e0b' : '1.5px solid #e5e7eb',
        borderRadius: 8,
        padding: '6px 8px',
        fontSize: 12,
        lineHeight: 1.3,
        boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
      }}
    >
      <div style={{ fontWeight: 600, color: '#1a1a1a', marginBottom: 2 }}>
        {entry.subject_name}
      </div>
      <div style={{ color: '#6b7280' }}>{entry.teacher_name}</div>
      <div style={{ color: '#9ca3af' }}>{entry.room_name}</div>
    </div>
  );
}

// ── Drop cell ────────────────────────────────────────────────────────────────

function Cell({
  day,
  slot,
  entries,
  onDrop,
}: {
  day: number;
  slot: number;
  entries: ScheduleEntry[];
  onDrop: (id: number, day: number, slot: number) => void;
}) {
  const [{ isOver }, drop] = useDrop<DragItem, void, { isOver: boolean }>(() => ({
    accept: ITEM_TYPE,
    drop: (item) => {
      if (item.day !== day || item.slot !== slot) {
        onDrop(item.id, day, slot);
      }
    },
    collect: (monitor) => ({ isOver: monitor.isOver() }),
  }));

  return (
    <div
      ref={drop}
      style={{
        minHeight: 60,
        padding: 4,
        backgroundColor: isOver ? '#f0fdf4' : 'transparent',
        borderRadius: 6,
        transition: 'background-color 0.15s',
        display: 'flex',
        flexDirection: 'column',
        gap: 4,
      }}
    >
      {entries.map((e) => (
        <EntryCard key={e.id} entry={e} onMoved={() => {}} />
      ))}
    </div>
  );
}

// ── Main page ────────────────────────────────────────────────────────────────

export default function Schedule() {
  const navigate = useNavigate();
  const [entries, setEntries] = useState<ScheduleEntry[]>([]);
  const [groups, setGroups] = useState<Group[]>([]);
  const [selectedGroup, setSelectedGroup] = useState<number | 'all'>('all');
  const [weekType, setWeekType] = useState<'both' | 'odd' | 'even'>('both');
  const [loading, setLoading] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isLoggedIn()) {
      navigate('/signin');
      return;
    }
    loadData();
  }, []);

  async function loadData() {
    setLoading(true);
    try {
      const [sched, grps] = await Promise.all([getSchedule(), getGroups()]);
      setEntries(sched);
      setGroups(grps);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Ошибка загрузки');
    } finally {
      setLoading(false);
    }
  }

  async function handleGenerate() {
    setGenerating(true);
    setError('');
    try {
      const result = await generateSchedule();
      setEntries(result);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Ошибка генерации');
    } finally {
      setGenerating(false);
    }
  }

  const handleDrop = useCallback(async (id: number, day: number, slot: number) => {
    try {
      const updated = await updateEntry(id, { day, slot });
      setEntries((prev) => prev.map((e) => (e.id === id ? updated : e)));
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Ошибка перемещения');
    }
  }, []);

  function handleLogout() {
    logout();
    navigate('/signin');
  }

  // Filter entries for grid
  const visible = entries.filter((e) => {
    if (selectedGroup !== 'all' && e.group_id !== selectedGroup) return false;
    if (weekType !== 'both') {
      if (e.week_type !== weekType && e.week_type !== 'both') return false;
    }
    return true;
  });

  function cellEntries(day: number, slot: number) {
    return visible.filter((e) => e.day === day && e.slot === slot);
  }

  return (
    <DndProvider backend={HTML5Backend}>
      <div style={{ minHeight: '100vh', backgroundColor: '#DEE9F1' }}>

        {/* Navbar */}
        <nav style={{
          padding: '16px 32px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          backgroundColor: 'white',
          boxShadow: '0 1px 4px rgba(0,0,0,0.08)',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div style={{ width: 32, height: 32, borderRadius: 8, backgroundColor: '#4EF600' }} />
            <span style={{ fontSize: 18, color: '#1a1a1a' }}>ScheduleAI</span>
          </div>
          <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
            <Link
              to="/admin"
              style={{
                padding: '8px 16px',
                borderRadius: 8,
                backgroundColor: 'transparent',
                color: '#6b7280',
                border: '1px solid #e5e7eb',
                textDecoration: 'none',
                fontSize: 14,
              }}
            >
              Управление
            </Link>
            <button
              onClick={handleGenerate}
              disabled={generating}
              style={{
                padding: '8px 20px',
                borderRadius: 8,
                backgroundColor: '#4EF600',
                color: '#1a1a1a',
                border: 'none',
                cursor: generating ? 'not-allowed' : 'pointer',
                fontWeight: 600,
                opacity: generating ? 0.6 : 1,
              }}
            >
              {generating ? 'Генерируем...' : 'Сгенерировать'}
            </button>
            <button
              onClick={handleLogout}
              style={{
                padding: '8px 16px',
                borderRadius: 8,
                backgroundColor: 'transparent',
                color: '#6b7280',
                border: '1px solid #e5e7eb',
                cursor: 'pointer',
              }}
            >
              Выйти
            </button>
          </div>
        </nav>

        {/* Filters */}
        <div style={{ padding: '20px 32px', display: 'flex', gap: 16, alignItems: 'center', flexWrap: 'wrap' }}>
          {/* Group selector */}
          <select
            value={selectedGroup}
            onChange={(e) => setSelectedGroup(e.target.value === 'all' ? 'all' : Number(e.target.value))}
            style={{
              padding: '8px 14px',
              borderRadius: 8,
              border: '1px solid #e5e7eb',
              backgroundColor: 'white',
              color: '#1a1a1a',
              cursor: 'pointer',
            }}
          >
            <option value="all">Все группы</option>
            {groups.map((g) => (
              <option key={g.id} value={g.id}>{g.name}</option>
            ))}
          </select>

          {/* Week type toggle */}
          <div style={{ display: 'flex', gap: 4, backgroundColor: 'white', padding: 4, borderRadius: 10, border: '1px solid #e5e7eb' }}>
            {WEEK_TYPES.map((wt) => (
              <button
                key={wt.value}
                onClick={() => setWeekType(wt.value as typeof weekType)}
                style={{
                  padding: '6px 14px',
                  borderRadius: 7,
                  border: 'none',
                  cursor: 'pointer',
                  backgroundColor: weekType === wt.value ? '#4EF600' : 'transparent',
                  color: '#1a1a1a',
                  fontWeight: weekType === wt.value ? 600 : 400,
                  transition: 'background-color 0.15s',
                }}
              >
                {wt.label}
              </button>
            ))}
          </div>

          {error && <span style={{ color: '#ef4444', fontSize: 14 }}>{error}</span>}

          {entries.length === 0 && !loading && (
            <span style={{ color: '#9ca3af', fontSize: 14 }}>
              Расписание пусто — нажмите «Сгенерировать»
            </span>
          )}
        </div>

        {/* Grid */}
        <div style={{ padding: '0 32px 32px', overflowX: 'auto' }}>
          {loading ? (
            <p style={{ color: '#6b7280', padding: 32 }}>Загрузка...</p>
          ) : (
            <table style={{ borderCollapse: 'separate', borderSpacing: 4, width: '100%', minWidth: 900 }}>
              <thead>
                <tr>
                  <th style={{ width: 40, color: '#6b7280', fontWeight: 500, fontSize: 13, padding: '8px 4px', textAlign: 'center' }}>
                    №
                  </th>
                  {DAYS.map((d) => (
                    <th key={d} style={{ color: '#1a1a1a', fontWeight: 600, fontSize: 14, padding: '8px 4px', textAlign: 'center' }}>
                      {d}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {SLOTS.map((slot) => (
                  <tr key={slot}>
                    <td style={{
                      textAlign: 'center',
                      color: '#9ca3af',
                      fontSize: 12,
                      fontWeight: 600,
                      padding: '4px 0',
                      verticalAlign: 'top',
                      paddingTop: 10,
                    }}>
                      {slot}
                    </td>
                    {DAYS.map((_, dayIdx) => (
                      <td key={dayIdx} style={{
                        backgroundColor: 'white',
                        borderRadius: 8,
                        verticalAlign: 'top',
                        padding: 4,
                        minWidth: 130,
                      }}>
                        <Cell
                          day={dayIdx}
                          slot={slot}
                          entries={cellEntries(dayIdx, slot)}
                          onDrop={handleDrop}
                        />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Legend */}
        <div style={{ padding: '0 32px 24px', display: 'flex', gap: 16, fontSize: 12, color: '#9ca3af' }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span style={{ width: 12, height: 12, backgroundColor: 'white', border: '1.5px solid #e5e7eb', borderRadius: 3, display: 'inline-block' }} />
            Авто
          </span>
          <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span style={{ width: 12, height: 12, backgroundColor: '#fff9c4', border: '1.5px solid #f59e0b', borderRadius: 3, display: 'inline-block' }} />
            Изменено вручную
          </span>
          <span style={{ color: '#d1d5db' }}>Перетащите пару чтобы изменить время</span>
        </div>
      </div>
    </DndProvider>
  );
}
