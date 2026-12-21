import { ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import type { Task } from '../types';

export function shift(d: Date, n: number) {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n, 12);
}
export function iso(d: Date) {
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, '0'),
    String(d.getDate()).padStart(2, '0'),
  ].join('-');
}
const monday = (d: Date) => shift(d, -((d.getDay() + 6) % 7));
const month = (d: Date) => d.toLocaleDateString('tr-TR', { month: 'long', year: 'numeric' });
type Dates = { date: Date; setDate: (d: Date) => void };

export function MiniMonth({ date, setDate }: Dates) {
  const start = new Date(date.getFullYear(), date.getMonth(), 1, 12);
  const step = (n: number) => setDate(new Date(date.getFullYear(), date.getMonth() + n, 1, 12));
  return (
    <div className="mini">
      <div className="calnav">
        <b>{month(date)}</b>
        <button aria-label="Önceki ay" onClick={() => step(-1)}>
          <ChevronLeft />
        </button>
        <button aria-label="Sonraki ay" onClick={() => step(1)}>
          <ChevronRight />
        </button>
      </div>
      <div className="month">
        {['Pt', 'Sa', 'Ça', 'Pe', 'Cu', 'Ct', 'Pa'].map((x) => (
          <small key={x}>{x}</small>
        ))}
        {Array.from({ length: 42 }, (_, i) => {
          const d = shift(monday(start), i);
          return (
            <button
              key={i}
              title={iso(d)}
              className={
                iso(d) === iso(date)
                  ? 'picked'
                  : d.getMonth() !== date.getMonth()
                    ? 'outside'
                    : iso(d) === iso(new Date())
                      ? 'today'
                      : ''
              }
              onClick={() => setDate(d)}
            >
              {d.getDate()}
            </button>
          );
        })}
      </div>
    </div>
  );
}

type Props = Dates & {
  tasks: Task[];
  edit: (t: Task) => void;
  create: (day: string, time: string) => void;
  colors: Map<string, number>;
  span: number;
  setSpan: (n: number) => void;
};
export function Schedule({ date, setDate, tasks, edit, create, colors, span, setSpan }: Props) {
  const start = span === 7 ? monday(date) : date;
  const days = Array.from({ length: span }, (_, i) => shift(start, i));
  const step = (n: number) => setDate(shift(start, n * span));
  const events = (day: string, hour: number) =>
    tasks.filter((t) => t.dueDate === day && (t.dueTime ? Number(t.dueTime.slice(0, 2)) : -1) === hour);
  const hours = [-1, ...Array.from({ length: 24 }, (_, i) => i)];
  return (
    <div className="agenda">
      <div className="calnav">
        <b>{month(date)}</b>
        <select aria-label="Gün sayısı" value={span} onChange={(e) => setSpan(Number(e.target.value))}>
          {[1, 5, 7].map((n) => (
            <option key={n} value={n}>
              {n} gün
            </option>
          ))}
        </select>
        <button onClick={() => setDate(new Date())}>Bugün</button>
        <button aria-label="Önceki dönem" onClick={() => step(-1)}>
          <ChevronLeft />
        </button>
        <button aria-label="Sonraki dönem" onClick={() => step(1)}>
          <ChevronRight />
        </button>
      </div>
      <div
        className="sheet"
        key={span}
        ref={(el) => {
          if (el && !el.dataset.ready) {
            el.dataset.ready = '1';
            el.scrollTop = 8 * 68;
          }
        }}
      >
        <div style={{ minWidth: span * 135 + 66 }}>
          <div className="weekday">
            <span>Saat</span>
            {days.map((d) => (
              <button
                key={iso(d)}
                onClick={() => {
                  setDate(d);
                  setSpan(1);
                }}
              >
                {d.toLocaleDateString('tr-TR', { weekday: 'short' })}{' '}
                <strong className={iso(d) === iso(new Date()) ? 'picked' : ''}>{d.getDate()}</strong>
              </button>
            ))}
          </div>
          {hours.map((h) => {
            const time = h < 0 ? '' : String(h).padStart(2, '0') + ':00';
            return (
              <div key={h} className={h < 0 ? 'allDay' : 'hour'}>
                <span>{time || 'Tüm gün'}</span>
                {days.map((d) => (
                  <div className="cell" key={iso(d)}>
                    <button
                      className="slot"
                      aria-label={iso(d) + ' ' + time + ' görev ekle'}
                      onClick={() => create(iso(d), time)}
                    >
                      <Plus size={15} />
                    </button>
                    {events(iso(d), h).map((t) => (
                      <button
                        key={t.id}
                        className={'event tone' + colors.get(t.listId)}
                        onClick={() => edit(t)}
                      >
                        <b>{t.dueTime}</b> {t.completed ? '✓ ' : ''}
                        {t.title}
                      </button>
                    ))}
                  </div>
                ))}
              </div>
            );
          })}
        </div>
      </div>
      {tasks.some((t) => !t.dueDate) && (
        <details>
          <summary>Tarihsiz görevler ({tasks.filter((t) => !t.dueDate).length})</summary>
          {tasks
            .filter((t) => !t.dueDate)
            .map((t) => (
              <button className="event" key={t.id} onClick={() => edit(t)}>
                {t.title}
              </button>
            ))}
        </details>
      )}
    </div>
  );
}
