import {
  Check,
  Plus,
  Pencil,
  Trash2,
  ChevronDown,
  Columns3,
  PanelsTopLeft,
  Search,
  Sparkles,
  SlidersHorizontal,
  Layers,
  X,
} from 'lucide-react';
import type { BoardDetail, BoardList, Priority, Task, TaskFilterStatus } from '../types';
import { filterTasks, PRIORITY_META } from '../utils/taskUtils';
import { useState } from 'react';
export type View = 'compact' | 'full';
type Props = {
  board: BoardDetail;
  view: View;
  switchView: (v: View) => void;
  createList: () => void;
  editList: (l: BoardList) => void;
  removeList: (l: BoardList) => void;
  edit: (t: Task) => void;
  toggle: (t: Task) => void;
  create: (id?: string) => void;
  openAI: () => void;
  query: string;
  search: (v: string) => void;
  status: TaskFilterStatus;
  filter: (s: TaskFilterStatus) => void;
  priority: Priority | 'all';
  setPriority: (value: Priority | 'all') => void;
};
export function FocusBoard({
  board,
  view,
  switchView,
  createList,
  editList,
  removeList,
  edit,
  toggle,
  create,
  openAI,
  query,
  search,
  status,
  filter,
  priority,
  setPriority,
}: Props) {
  const [find, setFind] = useState(false);
  const [menu, setMenu] = useState('');
  const lists = board.lists.map((l) => ({ ...l, tasks: filterTasks(l.tasks, query, status, priority) }));
  return (
    <>
      <div className="desk-title">
        <span>
          <Layers strokeWidth={2.5} />
        </span>
        <h1>{board.title}</h1>
      </div>
      <div
        className="desk-actions"
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget)) setMenu('');
        }}
        onKeyDown={(e) => {
          if (e.key === 'Escape') setMenu('');
        }}
      >
        <div className="tabs">
          {(
            [
              ['compact', 'Pano', Columns3],
              ['full', 'Ayrıntılar', PanelsTopLeft],
            ] as const
          ).map(([v, label, Icon]) => (
            <button
              key={v}
              aria-pressed={view === v}
              onClick={() => {
                switchView(v);
                setMenu('');
              }}
            >
              <Icon />
              {label}
            </button>
          ))}
          <button title="Liste ekle" aria-label="Liste ekle" onClick={createList}>
            <Plus />
          </button>
        </div>
        <div className="tools">
          <button
            aria-label="Görevleri filtrele"
            title="Filtre"
            aria-pressed={status !== 'all' || priority !== 'all'}
            aria-expanded={menu === 'filter'}
            onClick={() => setMenu(menu === 'filter' ? '' : 'filter')}
          >
            <SlidersHorizontal />
          </button>
          <button title="AI Asistan" aria-label="AI Asistanı aç" onClick={openAI}>
            <Sparkles />
          </button>
          <button
            title="Görev ara"
            aria-label="Görev ara"
            aria-pressed={!!query}
            onClick={() => {
              setFind(!find);
              if (find) search('');
            }}
          >
            <Search />
          </button>
          <div className="split">
            <button onClick={() => create()}>Yeni</button>
            <button
              aria-label="Yeni öğe seçenekleri"
              onClick={() => setMenu(menu === 'new' ? '' : 'new')}
            >
              <ChevronDown />
            </button>
          </div>
          {menu && (
            <div className="pop" onClick={() => { if (menu === 'new') setMenu(''); }}>
              {menu === 'new' ? (
                <>
                  <button onClick={createList}>
                    <Plus />
                    Yeni liste
                  </button>
                  {board.lists.map((l) => (
                    <button key={l.id} onClick={() => create(l.id)}>
                      <Plus />
                      {l.title}
                    </button>
                  ))}
                </>
              ) : (
                <>
                  {([
                    ['all', 'Tümü'],
                    ['open', 'Açık'],
                    ['completed', 'Tamamlanan'],
                  ] as const).map(([v, label]) => (
                    <button key={v} aria-pressed={status === v} onClick={() => filter(v)}>
                      {status === v && <Check />}
                      {label}
                    </button>
                  ))}
                  <label className="priority-filter">
                    Öncelik
                    <select
                      value={priority}
                      onChange={(e) => setPriority(e.target.value as Priority | 'all')}
                    >
                      <option value="all">Tümü</option>
                      {Object.entries(PRIORITY_META).map(([value, meta]) => (
                        <option key={value} value={value}>{meta.label}</option>
                      ))}
                    </select>
                  </label>
                </>
              )}
            </div>
          )}
        </div>
      </div>
      {(find || query || status !== 'all' || priority !== 'all') && (
        <div className="findbar">
          {(find || query) && (
            <input
              type="search"
              autoFocus
              placeholder="Görev, kişi veya e-posta ara"
              value={query}
              onChange={(e) => search(e.target.value)}
            />
          )}
          {status !== 'all' && (
            <button onClick={() => filter('all')}>
              {status === 'open' ? 'Açık' : 'Tamamlanan'} <X size={14} />
            </button>
          )}
          {priority !== 'all' && (
            <button onClick={() => setPriority('all')}>
              {PRIORITY_META[priority].label} öncelik <X size={14} />
            </button>
          )}
          <button
            aria-label="Aramayı ve filtreleri temizle"
            onClick={() => {
              search('');
              filter('all');
              setPriority('all');
              setFind(false);
            }}
          >
            <X size={16} />
          </button>
        </div>
      )}
      {view === 'compact' && (
        <div className="lanes">
          {lists.map((l, i) => (
            <section key={l.id} className={'lane tone' + (i % 5)} aria-label={l.title}>
              <div className="lanehead">
                <h2 title={l.title}>{l.title}</h2>
                <span>{l.tasks.length}</span>
                <div className="lane-tools">
                  <button
                    aria-label={l.title + ' düzenle'}
                    title="Listeyi düzenle"
                    onClick={() => editList(board.lists[i])}
                  >
                    <Pencil />
                  </button>
                  <button
                    aria-label={l.title + ' sil'}
                    title="Listeyi sil"
                    onClick={() => removeList(l)}
                  >
                    <Trash2 />
                  </button>
                </div>
              </div>
              {l.tasks.map((t) => (
                <div className="slip" key={t.id}>
                  <button className="taskname" onClick={() => edit(t)}>
                    {t.title}
                  </button>
                  <button
                    className="tick"
                    aria-label={t.title + ' tamamlanma durumu'}
                    aria-pressed={t.completed}
                    onClick={() => toggle(t)}
                  >
                    <Check />
                  </button>
                </div>
              ))}
              <button className="addline" onClick={() => create(l.id)}>
                <Plus />
                Yeni görev
              </button>
            </section>
          ))}
          {lists.length < 4 && (
            <button className="create-lane" onClick={createList}>
              <Plus />
              Yeni liste
            </button>
          )}
        </div>
      )}
    </>
  );
}
