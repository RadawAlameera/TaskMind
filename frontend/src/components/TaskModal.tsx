import { useEffect, useState, type FormEvent } from 'react';
import { Loader2, Mail, Plus, Trash2, X } from 'lucide-react';
import type { BoardList, Priority, Subtask, Task } from '../types';
import { getDefaultTimeRounded, getTodayIsoLocal, isValidEmailInput } from '../utils/taskUtils';
import { PhotoPicker } from './PhotoPicker';

export interface TaskFormPayload {
  title: string;
  description: string;
  priority: Priority;
  dueDate: string | null;
  dueTime: string | null;
  location: string;
  assignee: string;
  contactEmail: string;
  coverImage: string | null;
  listId: string;
  subtasks?: Subtask[];
}

interface TaskModalProps {
  open: boolean;
  mode: 'create' | 'edit';
  lists: BoardList[];
  defaultListId: string;
  defaultEmail?: string;
  day?: string;
  time?: string;
  task?: Task | null;
  submitting?: boolean;
  onSubmit: (payload: TaskFormPayload) => Promise<void>;
  onClose: () => void;
}

export function TaskModal({
  open,
  mode,
  lists,
  defaultListId,
  defaultEmail = '',
  day,
  time,
  task,
  submitting = false,
  onSubmit,
  onClose,
}: TaskModalProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<Priority>('medium');
  const [dueDate, setDueDate] = useState('');
  const [dueTime, setDueTime] = useState('');
  const [location, setLocation] = useState('');
  const [assignee, setAssignee] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [coverImage, setCoverImage] = useState('');
  const [listId, setListId] = useState(defaultListId);
  const [subtasks, setSubtasks] = useState<Subtask[]>([]);
  const [newSubtaskTitle, setNewSubtaskTitle] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    if (mode === 'edit' && task) {
      setTitle(task.title);
      setDescription(task.description);
      setPriority(task.priority);
      setDueDate(task.dueDate ?? '');
      setDueTime(task.dueTime ?? '');
      setLocation(task.location ?? '');
      setAssignee(task.assignee ?? '');
      setContactEmail(task.contactEmail ?? '');
      setCoverImage(task.coverImage ?? '');
      setListId(task.listId);
      setSubtasks(task.subtasks);
    } else {
      setTitle('');
      setDescription('');
      setPriority('medium');
      setDueDate(day ?? getTodayIsoLocal());
      setDueTime(time ?? getDefaultTimeRounded());
      setLocation('');
      setAssignee('');
      setContactEmail('');
      setCoverImage('');
      setListId(defaultListId || lists[0]?.id || '');
      setSubtasks([]);
    }
    setNewSubtaskTitle('');
    setError(null);
  }, [open, mode, task, defaultListId, lists, day, time]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !submitting) onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, submitting, onClose]);

  if (!open) return null;

  const handleAddSubtask = () => {
    const trimmed = newSubtaskTitle.trim();
    if (!trimmed) return;
    setSubtasks((prev) => [...prev, { id: crypto.randomUUID(), title: trimmed, completed: false }]);
    setNewSubtaskTitle('');
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) {
      setError('Görev başlığı boş olamaz.');
      return;
    }
    if (!listId) {
      setError('Lütfen bir liste seçin.');
      return;
    }
    const emailTrimmed = contactEmail.trim();
    if (emailTrimmed && !isValidEmailInput(emailTrimmed)) {
      setError('Lütfen geçerli bir e-posta adresi girin.');
      return;
    }
    setError(null);
    await onSubmit({
      title: trimmed,
      description: description.trim(),
      priority,
      dueDate: dueDate || null,
      dueTime: dueTime || null,
      location: location.trim(),
      assignee: assignee.trim(),
      contactEmail: emailTrimmed,
      coverImage: coverImage || null,
      listId,
      subtasks: mode === 'edit' ? subtasks : undefined,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#120b28]/50 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="task-modal-title"
      onClick={() => {
        if (!submitting) onClose();
      }}
    >
      <div
        className="tm-fade-in w-full max-w-xl max-h-[92vh] overflow-y-auto bg-[var(--tm-surface)] border border-[var(--tm-border)] rounded-[var(--tm-radius-lg)] shadow-[var(--tm-shadow-md)] p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3 mb-5">
          <h3 id="task-modal-title" className="tm-display text-xl font-semibold text-[var(--tm-text)]">
            {mode === 'create' ? 'Yeni Görev Ekle' : 'Görevi Düzenle'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="tm-icon-btn"
            aria-label="Kapat"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
          <div>
            <label
              htmlFor="task-title"
              className="block text-sm font-medium text-[var(--tm-text)] mb-1.5"
            >
              Başlık
            </label>
            <input
              id="task-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Örn. Yönetim kurulu haftalık brifingi"
              className="tm-input"
              maxLength={200}
              autoFocus
              required
            />
          </div>

          <div>
            <label
              htmlFor="task-desc"
              className="block text-sm font-medium text-[var(--tm-text)] mb-1.5"
            >
              Detaylar <span className="text-[var(--tm-text-muted)] font-normal">(İsteğe bağlı)</span>
            </label>
            <textarea
              id="task-desc"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Görevle ilgili tüm notlar, gündem veya beklentiler"
              className="tm-input resize-none"
              rows={3}
              maxLength={2000}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="task-list"
                className="block text-sm font-medium text-[var(--tm-text)] mb-1.5"
              >
                Liste
              </label>
              <select
                id="task-list"
                value={listId}
                onChange={(e) => setListId(e.target.value)}
                className="tm-input"
              >
                {lists.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.title}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="task-priority"
                className="block text-sm font-medium text-[var(--tm-text)] mb-1.5"
              >
                Öncelik
              </label>
              <select
                id="task-priority"
                value={priority}
                onChange={(e) => setPriority(e.target.value as Priority)}
                className="tm-input"
              >
                <option value="low">Düşük</option>
                <option value="medium">Orta</option>
                <option value="high">Yüksek</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="task-due" className="text-sm font-medium text-[var(--tm-text)]">
                  Tarih
                </label>
                {dueDate && (
                  <button
                    type="button"
                    onClick={() => setDueDate('')}
                    className="text-[11px] font-medium text-[var(--tm-text-muted)] hover:text-[var(--tm-accent)] cursor-pointer"
                  >
                    Temizle
                  </button>
                )}
              </div>
              <input
                id="task-due"
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="tm-input tabular-nums"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="task-time" className="text-sm font-medium text-[var(--tm-text)]">
                  Saat
                </label>
                {dueTime && (
                  <button
                    type="button"
                    onClick={() => setDueTime('')}
                    className="text-[11px] font-medium text-[var(--tm-text-muted)] hover:text-[var(--tm-accent)] cursor-pointer"
                  >
                    Temizle
                  </button>
                )}
              </div>
              <input
                id="task-time"
                type="time"
                value={dueTime}
                onChange={(e) => setDueTime(e.target.value)}
                className="tm-input tabular-nums"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="task-location"
                className="block text-sm font-medium text-[var(--tm-text)] mb-1.5"
              >
                Konum / Oda
              </label>
              <input
                id="task-location"
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Örn. Toplantı Odası A · 5. Kat"
                className="tm-input"
                maxLength={100}
              />
            </div>

            <div>
              <label
                htmlFor="task-assignee"
                className="block text-sm font-medium text-[var(--tm-text)] mb-1.5"
              >
                Sorumlu Kişi
              </label>
              <input
                id="task-assignee"
                type="text"
                value={assignee}
                onChange={(e) => setAssignee(e.target.value)}
                placeholder="Örn. Ayşe Yılmaz"
                className="tm-input"
                maxLength={80}
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label htmlFor="task-email" className="text-sm font-medium text-[var(--tm-text)]">
                E-posta <span className="text-[var(--tm-text-muted)] font-normal">(İsteğe bağlı)</span>
              </label>
              {defaultEmail && contactEmail !== defaultEmail && (
                <button
                  type="button"
                  onClick={() => setContactEmail(defaultEmail)}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--tm-accent)] hover:underline cursor-pointer"
                >
                  <Mail className="w-3 h-3" aria-hidden="true" />
                  Kendi mailimi ekle
                </button>
              )}
            </div>
            <input
              id="task-email"
              type="email"
              value={contactEmail}
              onChange={(e) => setContactEmail(e.target.value)}
              placeholder={defaultEmail || 'sorumlu@sirket.com'}
              className="tm-input"
              maxLength={254}
            />
          </div>

          <PhotoPicker
            value={coverImage}
            onChange={setCoverImage}
            label="Kapak Fotoğrafı"
            disabled={submitting}
          />

          {mode === 'edit' && (
            <div className="pt-2 border-t border-[var(--tm-border)]">
              <p className="text-sm font-medium text-[var(--tm-text)] mb-2">Alt Görevler</p>
              <div className="space-y-2">
                {subtasks.map((sub) => (
                  <div
                    key={sub.id}
                    className="flex items-center gap-2 px-2.5 py-1.5 rounded-[var(--tm-radius-sm)] bg-[var(--tm-bg)]"
                  >
                    <input
                      type="checkbox"
                      checked={sub.completed}
                      onChange={() =>
                        setSubtasks((prev) =>
                          prev.map((item) =>
                            item.id === sub.id ? { ...item, completed: !item.completed } : item,
                          ),
                        )
                      }
                      className="accent-[var(--tm-accent)] w-4 h-4 cursor-pointer"
                      aria-label={`Alt görev tamamlandı: ${sub.title}`}
                    />
                    <span
                      className={`flex-1 text-sm ${
                        sub.completed
                          ? 'line-through text-[var(--tm-text-muted)]'
                          : 'text-[var(--tm-text)]'
                      }`}
                    >
                      {sub.title}
                    </span>
                    <button
                      type="button"
                      onClick={() => setSubtasks((prev) => prev.filter((item) => item.id !== sub.id))}
                      className="tm-icon-btn w-7 h-7"
                      aria-label={`Alt görevi kaldır: ${sub.title}`}
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                ))}
              </div>
              <div className="mt-2.5 flex items-center gap-2">
                <input
                  type="text"
                  value={newSubtaskTitle}
                  onChange={(e) => setNewSubtaskTitle(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddSubtask();
                    }
                  }}
                  placeholder="Yeni alt görev ekle..."
                  className="tm-input"
                  maxLength={200}
                />
                <button
                  type="button"
                  onClick={handleAddSubtask}
                  className="tm-btn-secondary shrink-0"
                  aria-label="Alt görev ekle"
                >
                  <Plus className="w-4 h-4" aria-hidden="true" />
                  Ekle
                </button>
              </div>
            </div>
          )}

          {error && <p className="text-xs font-medium text-[var(--tm-high-text)]">{error}</p>}

          <div className="pt-2 flex items-center justify-end gap-2.5">
            <button type="button" onClick={onClose} disabled={submitting} className="tm-btn-secondary">
              Vazgeç
            </button>
            <button type="submit" disabled={submitting} className="tm-btn-primary">
              {submitting && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
              {mode === 'create' ? 'Görev Ekle' : 'Kaydet'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
