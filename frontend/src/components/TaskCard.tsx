import { useState } from 'react';
import {
  AlertTriangle,
  CalendarClock,
  Check,
  ChevronDown,
  ChevronUp,
  Image as ImageIcon,
  Loader2,
  Mail,
  MapPin,
  Pencil,
  Sparkles,
  Trash2,
} from 'lucide-react';
import type { Task } from '../types';
import { getDueDateInfo, getSubtaskProgress, getUserInitials, PRIORITY_META } from '../utils/taskUtils';

interface TaskCardProps {
  task: Task;
  aiLoading: boolean;
  onToggleComplete: (task: Task) => void;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
  onGenerateSubtasks: (task: Task) => void;
  onToggleSubtask: (task: Task, subtaskId: string) => void;
}

export function TaskCard({
  task,
  aiLoading,
  onToggleComplete,
  onEdit,
  onDelete,
  onGenerateSubtasks,
  onToggleSubtask,
}: TaskCardProps) {
  const [expanded, setExpanded] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);
  const priority = PRIORITY_META[task.priority];
  const dueInfo = getDueDateInfo(task.dueDate, task.completed, undefined, task.dueTime);
  const subProgress = getSubtaskProgress(task.subtasks);

  const priorityStyles =
    task.priority === 'high'
      ? 'text-[var(--tm-high-text)] bg-[var(--tm-high-bg)] border-[var(--tm-high-border)]'
      : task.priority === 'medium'
        ? 'text-[var(--tm-med-text)] bg-[var(--tm-med-bg)] border-[var(--tm-med-border)]'
        : 'text-[var(--tm-low-text)] bg-[var(--tm-low-bg)] border-[var(--tm-low-border)]';

  const dueStyles =
    dueInfo.state === 'overdue'
      ? 'text-[var(--tm-high-text)] font-semibold'
      : dueInfo.state === 'today' || dueInfo.state === 'upcoming'
        ? 'text-[var(--tm-med-text)] font-semibold'
        : 'text-[var(--tm-text-muted)] font-medium';

  return (
    <article
      className={`tm-task-card group overflow-hidden ${
        task.completed ? 'opacity-70 bg-white/75' : ''
      }`}
    >
      {/* Optional Office Cover Photo */}
      {task.coverImage && (
        <div className="relative w-full h-32 bg-[var(--tm-surface-muted)] overflow-hidden">
          {!imgFailed ? (
            <img
              src={task.coverImage}
              alt={`${task.title} görseli`}
              referrerPolicy="no-referrer"
              loading="lazy"
              onError={() => setImgFailed(true)}
              className={`w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03] ${
                task.completed ? 'grayscale-[40%]' : ''
              }`}
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-indigo-100 via-violet-50 to-amber-50 text-[var(--tm-text-muted)]">
              <ImageIcon className="w-6 h-6 opacity-60" aria-hidden="true" />
            </div>
          )}
        </div>
      )}

      <div className="p-3.5">
        <div className="flex items-start gap-2.5">
          <button
            type="button"
            onClick={() => onToggleComplete(task)}
            className={`mt-0.5 inline-flex items-center justify-center w-5 h-5 rounded-[6px] border shrink-0 cursor-pointer transition-all duration-150 ${
              task.completed
                ? 'bg-gradient-to-br from-violet-600 to-indigo-600 border-transparent text-white shadow-sm'
                : 'border-[var(--tm-border-strong)] bg-white hover:border-[var(--tm-accent)]'
            }`}
            aria-pressed={task.completed}
            aria-label={
              task.completed
                ? `Görevi tamamlanmadı olarak işaretle: ${task.title}`
                : `Görevi tamamlandı olarak işaretle: ${task.title}`
            }
          >
            {task.completed && <Check className="w-3.5 h-3.5" aria-hidden="true" />}
          </button>

          <div className="flex-1 min-w-0">
            <h4
              className={`text-sm font-semibold leading-snug break-words ${
                task.completed ? 'line-through text-[var(--tm-text-muted)]' : 'text-[var(--tm-text)]'
              }`}
            >
              {task.title}
            </h4>

            {task.description && (
              <p className="mt-1 text-xs leading-relaxed text-[var(--tm-text-secondary)] line-clamp-3 break-words">
                {task.description}
              </p>
            )}

            {/* Priority + Due Date & Time */}
            <div className="mt-2.5 flex flex-wrap items-center gap-x-2.5 gap-y-1.5 text-[11px]">
              <span
                className={`inline-flex items-center px-2 py-0.5 rounded-[5px] border font-semibold leading-none ${priorityStyles}`}
              >
                {priority.label}
              </span>

              {dueInfo.state !== 'none' && (
                <span className={`inline-flex items-center gap-1 tabular-nums ${dueStyles}`}>
                  {dueInfo.state === 'overdue' ? (
                    <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  ) : (
                    <CalendarClock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  )}
                  <span>{dueInfo.label}</span>
                </span>
              )}
            </div>

            {/* Location, Assignee & Email details */}
            {(task.location || task.assignee || task.contactEmail) && (
              <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-[var(--tm-text-secondary)]">
                {task.location && (
                  <span className="inline-flex items-center gap-1 min-w-0">
                    <MapPin className="w-3 h-3 text-[var(--tm-text-muted)] shrink-0" aria-hidden="true" />
                    <span className="truncate">{task.location}</span>
                  </span>
                )}
                {task.assignee && (
                  <span className="inline-flex items-center gap-1.5 min-w-0">
                    <span
                      className="inline-flex items-center justify-center w-4 h-4 rounded-full bg-[var(--tm-surface-muted)] border border-[var(--tm-border)] text-[var(--tm-text)] text-[9px] font-bold shrink-0"
                      aria-hidden="true"
                    >
                      {getUserInitials(task.assignee)}
                    </span>
                    <span className="truncate font-medium">{task.assignee}</span>
                  </span>
                )}
                {task.contactEmail && (
                  <a
                    href={`mailto:${task.contactEmail}`}
                    className="inline-flex items-center gap-1 min-w-0 text-[var(--tm-accent)] hover:underline"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <Mail className="w-3 h-3 shrink-0" aria-hidden="true" />
                    <span className="truncate">{task.contactEmail}</span>
                  </a>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Subtask list */}
        {subProgress.total > 0 && expanded && (
          <ul className="mt-3 pt-2.5 border-t border-[var(--tm-border)] space-y-1.5">
            {task.subtasks.map((sub) => (
              <li key={sub.id} className="flex items-start gap-2">
                <button
                  type="button"
                  onClick={() => onToggleSubtask(task, sub.id)}
                  className={`mt-0.5 inline-flex items-center justify-center w-4 h-4 rounded-[4px] border shrink-0 cursor-pointer transition-colors ${
                    sub.completed
                      ? 'bg-[var(--tm-accent)] border-[var(--tm-accent)] text-white'
                      : 'border-[var(--tm-border-strong)] bg-white hover:border-[var(--tm-accent)]'
                  }`}
                  aria-pressed={sub.completed}
                  aria-label={`Alt görevi işaretle: ${sub.title}`}
                >
                  {sub.completed && <Check className="w-2.5 h-2.5" aria-hidden="true" />}
                </button>
                <span
                  className={`text-xs leading-snug break-words ${
                    sub.completed ? 'line-through text-[var(--tm-text-muted)]' : 'text-[var(--tm-text-secondary)]'
                  }`}
                >
                  {sub.title}
                </span>
              </li>
            ))}
          </ul>
        )}

        {/* Action footer */}
        <div className="mt-3 pt-2.5 border-t border-[var(--tm-border)] flex items-center justify-between gap-1.5">
          <div className="flex items-center gap-1 min-w-0">
            {subProgress.total > 0 && (
              <button
                type="button"
                onClick={() => setExpanded((v) => !v)}
                className="inline-flex items-center gap-0.5 px-1.5 py-1 rounded-[6px] text-xs font-medium text-[var(--tm-text-secondary)] hover:bg-[var(--tm-surface-hover)] hover:text-[var(--tm-text)] transition-colors cursor-pointer tabular-nums whitespace-nowrap shrink-0"
                aria-expanded={expanded}
                aria-label={`${subProgress.done}/${subProgress.total} alt görevi göster veya gizle`}
              >
                <span>
                  {subProgress.done}/{subProgress.total}
                </span>
                {expanded ? (
                  <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
                ) : (
                  <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
                )}
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                setExpanded(true);
                onGenerateSubtasks(task);
              }}
              disabled={aiLoading}
              className="inline-flex items-center gap-1 px-2 py-1 rounded-[6px] text-xs font-semibold text-[var(--tm-accent)] hover:bg-[var(--tm-accent-soft)] transition-colors cursor-pointer disabled:opacity-60 whitespace-nowrap shrink-0"
              aria-label={`Gemini ile alt görev öner: ${task.title}`}
            >
              {aiLoading ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
              ) : (
                <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
              )}
              Alt görev
            </button>
          </div>

          <div className="flex items-center gap-0.5 shrink-0">
            <button
              type="button"
              onClick={() => onEdit(task)}
              className="tm-icon-btn w-7 h-7"
              aria-label={`Görevi düzenle: ${task.title}`}
            >
              <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => onDelete(task)}
              className="tm-icon-btn w-7 h-7 hover:text-[var(--tm-high-text)] hover:bg-[var(--tm-high-bg)]"
              aria-label={`Görevi sil: ${task.title}`}
            >
              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
