import { useCallback, useEffect, useState, type FormEvent } from 'react';
import {
  CalendarClock,
  Columns3,
  LayoutGrid,
  Loader2,
  LogOut,
  Mail,
  Menu,
  Pencil,
  Plus,
  Search,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { api } from '../api/client';
import type {
  BoardDetail,
  BoardList,
  BoardSummary,
  RankedEmail,
  Task,
  TaskFilterStatus,
  ToastType,
  User,
} from '../types';
import { filterTasks, getDueDateInfo, getUserInitials } from '../utils/taskUtils';
import { AiAgentDrawer } from './AiAgentDrawer';
import { AiTaskBar } from './AiTaskBar';
import { BrandMark } from './AuthLayout';
import { BoardModal, type BoardFormPayload } from './BoardModal';
import { ConfirmDialog } from './ConfirmDialog';
import { GmailInboxPanel } from './GmailInboxPanel';
import { ListModal, type ListFormPayload } from './ListModal';
import { TaskCard } from './TaskCard';
import { TaskModal, type TaskFormPayload } from './TaskModal';

interface WorkspaceViewProps {
  user: User;
  selectedBoardId: string | null;
  onSelectBoard: (boardId: string | null) => void;
  onLogout: () => Promise<void>;
  onToast: (type: ToastType, message: string) => void;
}

type ActiveView = 'board' | 'gmail';

type ConfirmState =
  | { kind: 'board'; id: string; title: string }
  | { kind: 'list'; id: string; title: string }
  | { kind: 'task'; id: string; title: string }
  | null;

export function WorkspaceView({
  user,
  selectedBoardId,
  onSelectBoard,
  onLogout,
  onToast,
}: WorkspaceViewProps) {
  const [activeView, setActiveView] = useState<ActiveView>('board');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [agentOpen, setAgentOpen] = useState(false);

  const [boards, setBoards] = useState<BoardSummary[]>([]);
  const [boardsLoading, setBoardsLoading] = useState(true);
  const [boardsError, setBoardsError] = useState<string | null>(null);

  const [boardDetail, setBoardDetail] = useState<BoardDetail | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<TaskFilterStatus>('all');

  // Modals
  const [boardModal, setBoardModal] = useState<{ open: boolean; mode: 'create' | 'edit' }>({
    open: false,
    mode: 'create',
  });
  const [boardSaving, setBoardSaving] = useState(false);

  const [listModal, setListModal] = useState<{
    open: boolean;
    mode: 'create' | 'edit';
    list: BoardList | null;
  }>({ open: false, mode: 'create', list: null });
  const [listSaving, setListSaving] = useState(false);

  const [taskModal, setTaskModal] = useState<{
    open: boolean;
    mode: 'create' | 'edit';
    listId: string;
    task: Task | null;
  }>({ open: false, mode: 'create', listId: '', task: null });
  const [taskSaving, setTaskSaving] = useState(false);

  const [confirmState, setConfirmState] = useState<ConfirmState>(null);
  const [deleting, setDeleting] = useState(false);

  // AI loading states
  const [aiAddingTask, setAiAddingTask] = useState(false);
  const [aiTaskLoadingIds, setAiTaskLoadingIds] = useState<Record<string, boolean>>({});
  const [loggingOut, setLoggingOut] = useState(false);
  const [seedingOffice, setSeedingOffice] = useState(false);

  const fetchBoards = useCallback(async () => {
    setBoardsLoading(true);
    setBoardsError(null);
    try {
      const res = await api.listBoards();
      setBoards(res.boards);
      if (res.boards.length === 0) {
        onSelectBoard(null);
      } else if (!selectedBoardId || !res.boards.some((b) => b.id === selectedBoardId)) {
        onSelectBoard(res.boards[0].id);
      }
    } catch (err) {
      setBoardsError(err instanceof Error ? err.message : 'Panolar yüklenemedi.');
    } finally {
      setBoardsLoading(false);
    }
  }, [onSelectBoard, selectedBoardId]);

  const fetchBoardDetail = useCallback(async (boardId: string, silent = false) => {
    if (!silent) {
      setDetailLoading(true);
      setDetailError(null);
    }
    try {
      const res = await api.getBoard(boardId);
      setBoardDetail(res.board);
      const allTasks = res.board.lists.flatMap((l) => l.tasks);
      setBoards((prev) =>
        prev.map((b) =>
          b.id === res.board.id
            ? {
                ...b,
                title: res.board.title,
                description: res.board.description,
                dueDate: res.board.dueDate,
                dueTime: res.board.dueTime,
                contactEmail: res.board.contactEmail,
                coverImage: res.board.coverImage,
                listCount: res.board.lists.length,
                taskCount: allTasks.length,
                completedCount: allTasks.filter((t) => t.completed).length,
                updatedAt: res.board.updatedAt,
              }
            : b,
        ),
      );
    } catch (err) {
      if (!silent) {
        setDetailError(err instanceof Error ? err.message : 'Pano detayı yüklenemedi.');
      }
    } finally {
      if (!silent) {
        setDetailLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    void fetchBoards();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!selectedBoardId) {
      setBoardDetail(null);
      return;
    }
    void fetchBoardDetail(selectedBoardId);
  }, [selectedBoardId, fetchBoardDetail]);

  const handleBoardSubmit = async (data: BoardFormPayload) => {
    setBoardSaving(true);
    try {
      if (boardModal.mode === 'create') {
        const res = await api.createBoard(data);
        setBoards((prev) => [res.board, ...prev]);
        onSelectBoard(res.board.id);
        setActiveView('board');
        setBoardModal({ open: false, mode: 'create' });
        setSidebarOpen(false);
        onToast('success', `"${res.board.title}" panosu oluşturuldu.`);
      } else if (boardDetail) {
        const res = await api.updateBoard(boardDetail.id, data);
        setBoardDetail((prev) =>
          prev
            ? {
                ...prev,
                title: res.board.title,
                description: res.board.description,
                dueDate: res.board.dueDate,
                dueTime: res.board.dueTime,
                contactEmail: res.board.contactEmail,
                coverImage: res.board.coverImage,
              }
            : prev,
        );
        setBoards((prev) => prev.map((b) => (b.id === res.board.id ? { ...b, ...res.board } : b)));
        setBoardModal({ open: false, mode: 'edit' });
        onToast('success', 'Pano bilgileri güncellendi.');
      }
    } catch (err) {
      onToast('error', err instanceof Error ? err.message : 'Pano kaydedilemedi.');
    } finally {
      setBoardSaving(false);
    }
  };

  const handleListSubmit = async (data: ListFormPayload) => {
    if (!boardDetail) return;
    setListSaving(true);
    try {
      if (listModal.mode === 'create') {
        const res = await api.createList(boardDetail.id, data);
        setBoardDetail((prev) => (prev ? { ...prev, lists: [...prev.lists, res.list] } : prev));
        setBoards((prev) =>
          prev.map((b) => (b.id === boardDetail.id ? { ...b, listCount: b.listCount + 1 } : b)),
        );
        setListModal({ open: false, mode: 'create', list: null });
        onToast('success', `"${res.list.title}" listesi eklendi.`);
      } else if (listModal.list) {
        await api.updateList(listModal.list.id, data);
        await fetchBoardDetail(boardDetail.id, true);
        setListModal({ open: false, mode: 'create', list: null });
        onToast('success', 'Liste güncellendi.');
      }
    } catch (err) {
      onToast('error', err instanceof Error ? err.message : 'Liste kaydedilemedi.');
    } finally {
      setListSaving(false);
    }
  };

  const handleTaskSubmit = async (payload: TaskFormPayload) => {
    if (!boardDetail) return;
    setTaskSaving(true);
    try {
      if (taskModal.mode === 'create') {
        await api.createTask(payload.listId, {
          title: payload.title,
          description: payload.description,
          priority: payload.priority,
          dueDate: payload.dueDate,
          dueTime: payload.dueTime,
          location: payload.location,
          assignee: payload.assignee,
          contactEmail: payload.contactEmail,
          coverImage: payload.coverImage,
        });
        onToast('success', 'Görev eklendi.');
      } else if (taskModal.task) {
        await api.updateTask(taskModal.task.id, {
          title: payload.title,
          description: payload.description,
          priority: payload.priority,
          dueDate: payload.dueDate,
          dueTime: payload.dueTime,
          location: payload.location,
          assignee: payload.assignee,
          contactEmail: payload.contactEmail,
          coverImage: payload.coverImage,
          listId: payload.listId,
          subtasks: payload.subtasks,
        });
        onToast('success', 'Görev güncellendi.');
      }
      setTaskModal({ open: false, mode: 'create', listId: '', task: null });
      await fetchBoardDetail(boardDetail.id, true);
    } catch (err) {
      onToast('error', err instanceof Error ? err.message : 'Görev kaydedilemedi.');
    } finally {
      setTaskSaving(false);
    }
  };

  const handleToggleComplete = async (task: Task) => {
    if (!boardDetail) return;
    try {
      await api.updateTask(task.id, { completed: !task.completed });
      await fetchBoardDetail(boardDetail.id, true);
    } catch (err) {
      onToast('error', err instanceof Error ? err.message : 'Görev durumu güncellenemedi.');
    }
  };

  const handleToggleSubtask = async (task: Task, subtaskId: string) => {
    if (!boardDetail) return;
    const child = task.subtasks.find(s=>s.id===subtaskId); if (!child) return;
    try {
      await api.updateTask(subtaskId,{completed:!child.completed});
      await fetchBoardDetail(boardDetail.id, true);
    } catch (err) {
      onToast('error', err instanceof Error ? err.message : 'Alt görev güncellenemedi.');
    }
  };

  const handleConfirmDelete = async () => {
    if (!confirmState) return;
    setDeleting(true);
    try {
      if (confirmState.kind === 'board') {
        await api.deleteBoard(confirmState.id);
        const remaining = boards.filter((b) => b.id !== confirmState.id);
        setBoards(remaining);
        onSelectBoard(remaining[0]?.id ?? null);
        onToast('success', 'Pano silindi.');
      } else if (confirmState.kind === 'list' && boardDetail) {
        await api.deleteList(confirmState.id);
        await fetchBoardDetail(boardDetail.id, true);
        onToast('success', 'Liste silindi.');
      } else if (confirmState.kind === 'task' && boardDetail) {
        await api.deleteTask(confirmState.id);
        await fetchBoardDetail(boardDetail.id, true);
        onToast('success', 'Görev silindi.');
      }
      setConfirmState(null);
    } catch (err) {
      onToast('error', err instanceof Error ? err.message : 'Silme işlemi başarısız oldu.');
    } finally {
      setDeleting(false);
    }
  };

  const handleAiAddTask = async (listId: string, prompt: string): Promise<boolean> => {
    if (!boardDetail) return false;
    setAiAddingTask(true);
    try {
      const res = await api.aiAddTask({ listId, prompt });
      await fetchBoardDetail(boardDetail.id, true);
      onToast('success', `"${res.task.title}" görevi Gemini ile eklendi.`);
      return true;
    } catch (err) {
      onToast('error', err instanceof Error ? err.message : 'Gemini görevi oluşturamadı.');
      return false;
    } finally {
      setAiAddingTask(false);
    }
  };

  const handleGenerateSubtasks = async (task: Task) => {
    if (!boardDetail) return;
    setAiTaskLoadingIds((prev) => ({ ...prev, [task.id]: true }));
    try {
      const res = await api.aiGenerateSubtasks(task.id);
      await fetchBoardDetail(boardDetail.id, true);
      if (res.addedCount > 0) {
        onToast('success', `${res.addedCount} yeni alt görev önerisi eklendi.`);
      } else {
        onToast('info', 'Eklenecek yeni bir alt görev önerisi bulunamadı.');
      }
    } catch (err) {
      onToast('error', err instanceof Error ? err.message : 'Alt görev önerisi alınamadı.');
    } finally {
      setAiTaskLoadingIds((prev) => ({ ...prev, [task.id]: false }));
    }
  };

  const handleCreateTaskFromEmail = async (email: RankedEmail, targetListId: string) => {
    try {
      await api.createTask(targetListId, {
        title: email.suggestedTaskTitle || email.subject,
        description: `${email.reason}\n\nGönderen: ${email.fromName}${email.fromEmail ? ` <${email.fromEmail}>` : ''}\n${email.snippet}`,
        priority: email.suggestedPriority,
        dueDate: email.suggestedDueDate,
        dueTime: null,
        location: 'Gmail',
        assignee: user.name,
        contactEmail: email.fromEmail || '',
      });
      if (selectedBoardId) {
        await fetchBoardDetail(selectedBoardId, true);
      }
      onToast('success', `"${email.suggestedTaskTitle}" görevi panoya eklendi.`);
    } catch (err) {
      onToast('error', err instanceof Error ? err.message : 'E-posta göreve dönüştürülemedi.');
      throw err;
    }
  };

  const handleLogoutClick = async () => {
    setLoggingOut(true);
    try {
      await onLogout();
    } finally {
      setLoggingOut(false);
    }
  };

  const handleSeedOffice = async () => {
    setSeedingOffice(true);
    try {
      const res = await api.createOfficeTemplate();
      setBoards((prev) => [...res.boards, ...prev]);
      if (res.boards[0]) {
        onSelectBoard(res.boards[0].id);
        setActiveView('board');
      }
      onToast('success', 'Ofis şablonu yeni bir pano olarak eklendi.');
    } catch (err) {
      onToast('error', err instanceof Error ? err.message : 'Ofis örneği yüklenemedi.');
    } finally {
      setSeedingOffice(false);
    }
  };

  const activeTotalTasks = boardDetail?.lists.reduce((sum, l) => sum + l.tasks.length, 0) ?? 0;
  const activeCompletedTasks =
    boardDetail?.lists.reduce((sum, l) => sum + l.tasks.filter((t) => t.completed).length, 0) ?? 0;

  const boardDueInfo = boardDetail
    ? getDueDateInfo(boardDetail.dueDate, false, undefined, boardDetail.dueTime)
    : null;

  return (
    <div className="min-h-screen lg:h-screen flex lg:overflow-hidden bg-[var(--tm-bg)]">
      {/* Mobile Sidebar Backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-[#1f1e1c]/40 backdrop-blur-[1px] lg:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Notion-Inspired Calm Sidebar */}
      <aside
        className={`tm-sidebar fixed inset-y-0 left-0 z-40 w-[264px] lg:w-[268px] shrink-0 flex flex-col transition-transform duration-200 lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
        aria-label="Panolar menüsü"
      >
        <div className="h-14 px-4 flex items-center justify-between border-b border-[var(--tm-sidebar-border)] shrink-0">
          <BrandMark />
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="inline-flex items-center justify-center w-8 h-8 rounded-[6px] text-[var(--tm-text-muted)] hover:bg-[var(--tm-surface-hover)] hover:text-[var(--tm-text)] transition-colors lg:hidden cursor-pointer"
            aria-label="Menüyü kapat"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* Workspace Quick Actions */}
        <div className="px-2.5 pt-3 pb-2 space-y-0.5 shrink-0 border-b border-[var(--tm-sidebar-border)]">
          <button
            type="button"
            onClick={() => {
              setAgentOpen(true);
              setSidebarOpen(false);
            }}
            className="w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-[7px] text-[13.5px] font-medium text-[var(--tm-accent-active)] hover:bg-[var(--tm-accent-soft)] transition-colors cursor-pointer"
          >
            <Sparkles className="w-4 h-4 text-[var(--tm-accent)] shrink-0" aria-hidden="true" />
            <span>AI Asistan</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveView('gmail');
              setSidebarOpen(false);
            }}
            className={`w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-[7px] text-[13.5px] font-medium transition-colors cursor-pointer ${
              activeView === 'gmail'
                ? 'bg-[var(--tm-surface-hover)] text-[var(--tm-text)] font-semibold'
                : 'text-[var(--tm-text-secondary)] hover:bg-[var(--tm-surface-hover)] hover:text-[var(--tm-text)]'
            }`}
            aria-current={activeView === 'gmail' ? 'page' : undefined}
          >
            <Mail className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Gmail · Önemli Mailler</span>
          </button>

          <button
            type="button"
            onClick={() => setBoardModal({ open: true, mode: 'create' })}
            className="w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-[7px] text-[13.5px] font-medium text-[var(--tm-text-secondary)] hover:bg-[var(--tm-surface-hover)] hover:text-[var(--tm-text)] transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Yeni Pano</span>
          </button>
        </div>

        {boards.length>0&&<button className="mx-3 mt-2 flex items-center gap-2 rounded-md px-2 py-1.5 text-xs text-stone-600 hover:bg-stone-200" disabled={seedingOffice} onClick={()=>{setSidebarOpen(false);void handleSeedOffice()}}><Columns3 size={15}/>{seedingOffice?"Hazırlanıyor…":"Ofis şablonunu kullan"}</button>}
        {/* Boards List */}
        <nav className="flex-1 overflow-y-auto px-2.5 py-3 tm-kanban-scroll" aria-label="Pano listesi">
          <p className="px-2.5 pb-1.5 text-[11px] font-semibold text-[var(--tm-text-muted)] tracking-wide">
            Panolarım
          </p>

          {boardsLoading && (
            <div className="space-y-1.5 px-1.5">
              <div className="tm-skeleton h-8 w-full" />
              <div className="tm-skeleton h-8 w-full" />
              <div className="tm-skeleton h-8 w-4/5" />
            </div>
          )}

          {!boardsLoading && boardsError && (
            <div className="px-2.5 py-2 text-xs text-[var(--tm-high-text)]">
              <p>{boardsError}</p>
              <button
                type="button"
                onClick={() => void fetchBoards()}
                className="mt-1.5 underline font-semibold cursor-pointer"
              >
                Tekrar dene
              </button>
            </div>
          )}

          {!boardsLoading && !boardsError && boards.length === 0 && (
            <p className="px-2.5 py-2 text-xs text-[var(--tm-text-muted)] leading-relaxed">
              Henüz pano yok. Başlamak için “Yeni Pano”yu seçin.
            </p>
          )}

          {!boardsLoading && !boardsError && boards.length > 0 && (
            <ul className="space-y-0.5">
              {boards.map((board) => {
                const isActive = activeView === 'board' && board.id === selectedBoardId;
                return (
                  <li key={board.id}>
                    <button
                      type="button"
                      onClick={() => {
                        onSelectBoard(board.id);
                        setActiveView('board');
                        setSidebarOpen(false);
                      }}
                      title={board.title}
                      className={`w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-[7px] text-[13.5px] transition-colors cursor-pointer ${
                        isActive
                          ? 'bg-[var(--tm-surface-hover)] text-[var(--tm-text)] font-semibold'
                          : 'text-[var(--tm-text-secondary)] hover:bg-[var(--tm-surface-hover)] hover:text-[var(--tm-text)] font-medium'
                      }`}
                      aria-current={isActive ? 'page' : undefined}
                    >
                      <span className="flex items-center gap-2 min-w-0">
                        <LayoutGrid
                          className={`w-4 h-4 shrink-0 ${
                            isActive ? 'text-[var(--tm-text)]' : 'text-[var(--tm-text-muted)]'
                          }`}
                          aria-hidden="true"
                        />
                        <span className="truncate">{board.title}</span>
                      </span>
                      <span className="text-[11px] tabular-nums shrink-0 text-[var(--tm-text-muted)]">
                        {board.taskCount}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </nav>

        <p className="px-4 pb-2.5 text-[11px] leading-relaxed tm-display italic text-[var(--tm-text-muted)]">
          “Doğru sıra, en büyük hızdır.”
        </p>

        {/* User Footer */}
        <div className="p-3 border-t border-[var(--tm-sidebar-border)] shrink-0">
          <div className="flex items-center gap-2.5 px-1">
            <span
              className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-[var(--tm-ink-primary)] text-white text-[11px] font-bold shrink-0"
              aria-hidden="true"
            >
              {getUserInitials(user.name)}
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-[13px] font-semibold text-[var(--tm-text)] truncate">{user.name}</p>
              <p className="text-[11px] text-[var(--tm-text-muted)] truncate">{user.email}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => void handleLogoutClick()}
            disabled={loggingOut}
            className="tm-btn-secondary w-full mt-2.5 py-1.5 text-xs"
          >
            {loggingOut ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
            ) : (
              <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
            )}
            Çıkış Yap
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 lg:h-full lg:overflow-hidden">
        {/* Crisp Notion Top Bar */}
        <header className="sticky top-0 z-20 lg:static h-14 px-4 sm:px-6 bg-white/92 backdrop-blur-md border-b border-[var(--tm-border)] flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="tm-icon-btn lg:hidden shrink-0"
              aria-label="Panolar menüsünü aç"
            >
              <Menu className="w-5 h-5" aria-hidden="true" />
            </button>

            <h1 className="tm-display text-lg sm:text-[20px] font-semibold tracking-tight text-[var(--tm-text)] truncate">
              {activeView === 'gmail'
                ? 'Gmail · Önemli Mailler'
                : boardDetail
                  ? boardDetail.title
                  : 'Panolar'}
            </h1>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setActiveView(activeView === 'gmail' ? 'board' : 'gmail')}
              className="tm-btn-secondary text-xs py-1.5 px-2.5 hidden sm:inline-flex"
            >
              <Mail className="w-3.5 h-3.5" aria-hidden="true" />
              {activeView === 'gmail' ? 'Panoya Dön' : 'Gmail'}
            </button>

            {activeView === 'board' && boardDetail && (
              <>
                <button
                  type="button"
                  onClick={() => setBoardModal({ open: true, mode: 'edit' })}
                  className="tm-icon-btn"
                  aria-label="Panoyu düzenle"
                >
                  <Pencil className="w-4 h-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setConfirmState({ kind: 'board', id: boardDetail.id, title: boardDetail.title })
                  }
                  className="tm-icon-btn hover:text-[var(--tm-high-text)] hover:bg-[var(--tm-high-bg)]"
                  aria-label="Panoyu sil"
                >
                  <Trash2 className="w-4 h-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => setListModal({ open: true, mode: 'create', list: null })}
                  className="tm-btn-primary text-xs sm:text-[13px] px-3 py-1.5"
                >
                  <Plus className="w-4 h-4" aria-hidden="true" />
                  <span className="hidden sm:inline">Liste Ekle</span>
                  <span className="sm:hidden">Liste</span>
                </button>
              </>
            )}
          </div>
        </header>

        {/* Workspace Body */}
        <main className="flex-1 flex flex-col lg:min-h-0 lg:overflow-hidden px-4 sm:px-6 py-4 gap-3.5">
          {activeView === 'gmail' ? (
            <div className="flex-1 overflow-y-auto tm-kanban-scroll">
              <GmailInboxPanel
                boards={boards}
                activeBoard={boardDetail}
                onCreateTaskFromEmail={handleCreateTaskFromEmail}
                onToast={onToast}
              />
            </div>
          ) : (
            <>
              {!boardsLoading && boards.length === 0 && (
                <div className="flex-1 flex items-center justify-center">
                  <div className="max-w-md text-center bg-white border border-[var(--tm-border)] rounded-[14px] p-8 shadow-[var(--tm-shadow-sm)]">
                    <span
                      className="inline-flex items-center justify-center w-12 h-12 rounded-[12px] tm-brand-badge text-white mx-auto"
                      aria-hidden="true"
                    >
                      <Columns3 className="w-6 h-6" />
                    </span>
                    <h2 className="mt-4 tm-display text-2xl font-semibold text-[var(--tm-text)]">
                      İlk panonuzu oluşturun
                    </h2>
                    <p className="mt-2 text-sm text-[var(--tm-text-secondary)] leading-relaxed">
                      Ofis
                      örneğini tek tıkla yükleyebilir veya tarih, saat, fotoğraf ve e-posta
                      içeren kendi panonuzu açabilirsiniz.
                    </p>
                    <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-2.5">
                      <button
                        type="button"
                        onClick={() => void handleSeedOffice()}
                        disabled={seedingOffice}
                        className="tm-btn-primary w-full sm:w-auto"
                      >
                        {seedingOffice && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
                        Ofis şablonunu kullan
                      </button>
                      <button
                        type="button"
                        onClick={() => setBoardModal({ open: true, mode: 'create' })}
                        className="tm-btn-secondary w-full sm:w-auto"
                      >
                        <Plus className="w-4 h-4" aria-hidden="true" />
                        Boş Pano Oluştur
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {selectedBoardId && detailLoading && (
                <div className="space-y-4">
                  <div className="tm-skeleton h-24 w-full" />
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="tm-skeleton h-64 w-full" />
                    <div className="tm-skeleton h-64 w-full" />
                    <div className="tm-skeleton h-64 w-full" />
                  </div>
                </div>
              )}

              {selectedBoardId && !detailLoading && detailError && (
                <div className="max-w-md mx-auto my-auto text-center bg-white border border-[var(--tm-high-border)] rounded-[12px] p-6">
                  <p className="text-sm font-medium text-[var(--tm-high-text)]">{detailError}</p>
                  <button
                    type="button"
                    onClick={() => void fetchBoardDetail(selectedBoardId)}
                    className="tm-btn-secondary mt-4"
                  >
                    Tekrar dene
                  </button>
                </div>
              )}

              {boardDetail && !detailLoading && !detailError && (
                <>
                  {/* Notion-Style Page Cover & Metadata Header */}
                  {(boardDetail.coverImage ||
                    (boardDueInfo && boardDueInfo.state !== 'none') ||
                    boardDetail.contactEmail || boardDetail.description) && (
                    <div className="shrink-0 rounded-[12px] border border-[var(--tm-border)] bg-white overflow-hidden shadow-[var(--tm-shadow-sm)]">
                      {boardDetail.coverImage && (
                        <div className="relative h-24 sm:h-28 w-full overflow-hidden bg-[var(--tm-surface-muted)]">
                          <img
                            src={boardDetail.coverImage}
                            alt={`${boardDetail.title} kapak fotoğrafı`}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/25 via-transparent to-transparent" />
                        </div>
                      )}
                      <div className="px-3.5 py-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[var(--tm-text-secondary)]">
                        {boardDueInfo && boardDueInfo.state !== 'none' && (
                          <span className="inline-flex items-center gap-1.5 font-medium tabular-nums">
                            <CalendarClock className="w-3.5 h-3.5 text-[var(--tm-text-muted)]" aria-hidden="true" />
                            {boardDueInfo.label}
                          </span>
                        )}
                        {boardDetail.contactEmail && (
                          <a
                            href={`mailto:${boardDetail.contactEmail}`}
                            className="inline-flex items-center gap-1.5 font-medium text-[var(--tm-accent)] hover:underline"
                          >
                            <Mail className="w-3.5 h-3.5" aria-hidden="true" />
                            {boardDetail.contactEmail}
                          </a>
                        )}
                        {boardDetail.description && (
                          <span className="text-[var(--tm-text-muted)] truncate max-w-lg">
                            {boardDetail.description}
                          </span>
                        )}
                      </div>
                    </div>
                  )}

                  {/* AI Task Bar + Assistant Trigger */}
                  <AiTaskBar
                    lists={boardDetail.lists}
                    loading={aiAddingTask}
                    onAddWithAi={handleAiAddTask}
                    onOpenAgent={() => setAgentOpen(true)}
                  />

                  {/* Toolbar: summary counts, search, status filter */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 shrink-0">
                    <span className="text-xs text-[var(--tm-text-muted)] tabular-nums whitespace-nowrap">
                      {boardDetail.lists.length} liste · {activeCompletedTasks}/{activeTotalTasks} tamamlandı
                    </span>

                    <div className="flex flex-wrap sm:flex-nowrap items-center gap-2">
                      <div className="relative flex-1 sm:flex-initial sm:w-56">
                        <Search
                          className="w-3.5 h-3.5 text-[var(--tm-text-muted)] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
                          aria-hidden="true"
                        />
                        <input
                          type="search"
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          placeholder="Görev, kişi veya mail ara..."
                          className="tm-input pl-8 py-1.5 text-xs"
                          aria-label="Panoda görev ara"
                        />
                      </div>

                      <div
                        className="inline-flex items-center p-0.5 rounded-[var(--tm-radius-sm)] bg-[var(--tm-surface-muted)] border border-[var(--tm-border)] shrink-0"
                        role="group"
                        aria-label="Görev durumu filtresi"
                      >
                        {(
                          [
                            { id: 'all', label: 'Tümü' },
                            { id: 'open', label: 'Açık' },
                            { id: 'completed', label: 'Biten' },
                          ] as const
                        ).map((item) => (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => setStatusFilter(item.id)}
                            className={`px-2.5 py-1 text-xs font-medium rounded-[5px] transition-colors cursor-pointer whitespace-nowrap ${
                              statusFilter === item.id
                                ? 'bg-white text-[var(--tm-text)] shadow-[var(--tm-shadow-sm)]'
                                : 'text-[var(--tm-text-secondary)] hover:text-[var(--tm-text)]'
                            }`}
                            aria-pressed={statusFilter === item.id}
                          >
                            {item.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Kanban Lists Area */}
                  <div className="lg:flex-1 lg:min-h-0 overflow-x-auto lg:overflow-y-hidden tm-kanban-scroll pb-4 lg:pb-2">
                    <div className="flex items-start gap-3.5 lg:h-full">
                      {boardDetail.lists.map((list, idx) => {
                        const visibleTasks = filterTasks(list.tasks, searchQuery, statusFilter);
                        const laneIdx = idx % 5;
                        const listDue = getDueDateInfo(list.dueDate, false, undefined, list.dueTime);

                        return (
                          <section
                            key={list.id}
                            className={`tm-lane-${laneIdx} w-[294px] sm:w-[308px] shrink-0 lg:max-h-full flex flex-col rounded-[12px] overflow-hidden`}
                            aria-label={`Liste: ${list.title}`}
                          >
                            {/* Optional List Cover Photo */}
                            {list.coverImage && (
                              <div className="h-16 w-full overflow-hidden bg-[var(--tm-surface-muted)] shrink-0">
                                <img
                                  src={list.coverImage}
                                  alt={`${list.title} fotoğrafı`}
                                  referrerPolicy="no-referrer"
                                  className="w-full h-full object-cover"
                                />
                              </div>
                            )}

                            {/* List Header with full metadata */}
                            <div className="px-3.5 pt-3 pb-2 shrink-0 space-y-1.5">
                              <div className="flex items-center justify-between gap-2">
                                <div className="flex items-center gap-2 min-w-0">
                                  <h2 className="text-[13.5px] font-bold text-[var(--tm-text)] truncate">
                                    {list.title}
                                  </h2>
                                  <span
                                    className={`tm-lane-chip-${laneIdx} inline-flex items-center justify-center min-w-[20px] h-[18px] px-1.5 rounded-full text-[11px] font-semibold tabular-nums shrink-0`}
                                  >
                                    {list.tasks.length}
                                  </span>
                                </div>
                                <div className="flex items-center gap-0.5 shrink-0">
                                  <button
                                    type="button"
                                    onClick={() => setListModal({ open: true, mode: 'edit', list })}
                                    className="tm-icon-btn w-7 h-7"
                                    aria-label={`Listeyi düzenle: ${list.title}`}
                                  >
                                    <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setConfirmState({ kind: 'list', id: list.id, title: list.title })
                                    }
                                    className="tm-icon-btn w-7 h-7 hover:text-[var(--tm-high-text)] hover:bg-[var(--tm-high-bg)]"
                                    aria-label={`Listeyi sil: ${list.title}`}
                                  >
                                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                                  </button>
                                </div>
                              </div>

                              {(list.description || listDue.state !== 'none' || list.contactEmail) && (
                                <div className="space-y-1 text-[11px] text-[var(--tm-text-muted)]">
                                  {list.description && (
                                    <p className="leading-snug line-clamp-2">{list.description}</p>
                                  )}
                                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5">
                                    {listDue.state !== 'none' && (
                                      <span className="inline-flex items-center gap-1 tabular-nums">
                                        <CalendarClock className="w-3 h-3" aria-hidden="true" />
                                        {listDue.label}
                                      </span>
                                    )}
                                    {list.contactEmail && (
                                      <a
                                        href={`mailto:${list.contactEmail}`}
                                        className="inline-flex items-center gap-1 text-[var(--tm-accent)] hover:underline truncate max-w-full"
                                      >
                                        <Mail className="w-3 h-3 shrink-0" aria-hidden="true" />
                                        <span className="truncate">{list.contactEmail}</span>
                                      </a>
                                    )}
                                  </div>
                                </div>
                              )}
                            </div>

                            {/* Task Cards */}
                            <div className="lg:flex-1 lg:overflow-y-auto px-3 pb-2 space-y-2.5 tm-kanban-scroll">
                              {visibleTasks.length === 0 ? (
                                <p className="py-6 px-3 text-center text-xs text-[var(--tm-text-muted)] border border-dashed border-[var(--tm-border-strong)] rounded-[10px]">
                                  {list.tasks.length === 0
                                    ? 'Bu listede henüz görev yok.'
                                    : 'Filtreye uygun görev bulunamadı.'}
                                </p>
                              ) : (
                                visibleTasks.map((task) => (
                                  <TaskCard
                                    key={task.id}
                                    task={task}
                                    aiLoading={Boolean(aiTaskLoadingIds[task.id])}
                                    onToggleComplete={(t) => void handleToggleComplete(t)}
                                    onEdit={(t) =>
                                      setTaskModal({ open: true, mode: 'edit', listId: t.listId, task: t })
                                    }
                                    onDelete={(t) =>
                                      setConfirmState({ kind: 'task', id: t.id, title: t.title })
                                    }
                                    onGenerateSubtasks={(t) => void handleGenerateSubtasks(t)}
                                    onToggleSubtask={(t, subId) => void handleToggleSubtask(t, subId)}
                                  />
                                ))
                              )}
                            </div>

                            {/* Add Task Button */}
                            <div className="p-2.5 pt-1.5 shrink-0">
                              <button
                                type="button"
                                onClick={() =>
                                  setTaskModal({ open: true, mode: 'create', listId: list.id, task: null })
                                }
                                className="w-full flex items-center justify-center gap-1.5 py-2 px-3 rounded-[7px] text-xs font-medium text-[var(--tm-text-secondary)] hover:bg-white hover:text-[var(--tm-text)] border border-transparent hover:border-[var(--tm-border)] transition-colors cursor-pointer"
                              >
                                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                                Görev Ekle
                              </button>
                            </div>
                          </section>
                        );
                      })}

                      {/* Add New List Button (opens full ListModal!) */}
                      <div className="w-[216px] shrink-0 pr-1">
                        <button
                          type="button"
                          onClick={() => setListModal({ open: true, mode: 'create', list: null })}
                          className="w-full h-11 flex items-center justify-center gap-1.5 rounded-[10px] bg-white border border-dashed border-[var(--tm-border-strong)] text-xs font-semibold text-[var(--tm-text-secondary)] hover:border-[var(--tm-text)] hover:text-[var(--tm-text)] transition-colors cursor-pointer"
                        >
                          <Plus className="w-4 h-4" aria-hidden="true" />
                          Yeni Liste Ekle
                        </button>
                      </div>
                    </div>
                  </div>
                </>
              )}
            </>
          )}
        </main>
      </div>

      {/* Modals & Drawers */}
      <BoardModal
        open={boardModal.open}
        mode={boardModal.mode}
        defaultEmail={user.email}
        initialData={
          boardModal.mode === 'edit' && boardDetail
            ? {
                title: boardDetail.title,
                description: boardDetail.description,
                dueDate: boardDetail.dueDate,
                dueTime: boardDetail.dueTime,
                contactEmail: boardDetail.contactEmail,
                coverImage: boardDetail.coverImage,
              }
            : undefined
        }
        submitting={boardSaving}
        onSubmit={handleBoardSubmit}
        onClose={() => setBoardModal({ open: false, mode: 'create' })}
      />

      <ListModal
        open={listModal.open}
        mode={listModal.mode}
        defaultEmail={user.email}
        initialData={
          listModal.mode === 'edit' && listModal.list
            ? {
                title: listModal.list.title,
                description: listModal.list.description,
                dueDate: listModal.list.dueDate,
                dueTime: listModal.list.dueTime,
                contactEmail: listModal.list.contactEmail,
                coverImage: listModal.list.coverImage,
              }
            : undefined
        }
        submitting={listSaving}
        onSubmit={handleListSubmit}
        onClose={() => setListModal({ open: false, mode: 'create', list: null })}
      />

      <TaskModal
        open={taskModal.open}
        mode={taskModal.mode}
        lists={boardDetail?.lists ?? []}
        defaultListId={taskModal.listId}
        defaultEmail={user.email}
        task={taskModal.task}
        submitting={taskSaving}
        onSubmit={handleTaskSubmit}
        onClose={() => setTaskModal({ open: false, mode: 'create', listId: '', task: null })}
      />


      {agentOpen&&<AiAgentDrawer board={boardDetail} busy={aiAddingTask} onAdd={handleAiAddTask} onClose={()=>setAgentOpen(false)}/>}
      <ConfirmDialog
        open={confirmState !== null}
        title={
          confirmState?.kind === 'board'
            ? 'Panoyu silmek istediğinize emin misiniz?'
            : confirmState?.kind === 'list'
              ? 'Listeyi silmek istediğinize emin misiniz?'
              : 'Görevi silmek istediğinize emin misiniz?'
        }
        description={
          confirmState?.kind === 'board'
            ? `"${confirmState.title}" panosu ve içindeki tüm liste ile görevler kalıcı olarak silinecek.`
            : confirmState?.kind === 'list'
              ? `"${confirmState.title}" listesi ve içindeki tüm görevler kalıcı olarak silinecek.`
              : confirmState
                ? `"${confirmState.title}" görevi kalıcı olarak silinecek.`
                : ''
        }
        confirmLabel="Evet, Sil"
        loading={deleting}
        onConfirm={() => void handleConfirmDelete()}
        onCancel={() => setConfirmState(null)}
      />
    </div>
  );
}
