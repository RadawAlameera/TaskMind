import { useEffect, useState, type FormEvent } from 'react';
import { Loader2, MessageSquareText, Sparkles } from 'lucide-react';
import type { BoardList } from '../types';

interface AiTaskBarProps {
  lists: BoardList[];
  loading: boolean;
  onAddWithAi: (listId: string, prompt: string) => Promise<boolean>;
  onOpenAgent: () => void;
}

export function AiTaskBar({ lists, loading, onAddWithAi, onOpenAgent }: AiTaskBarProps) {
  const [prompt, setPrompt] = useState('');
  const [selectedListId, setSelectedListId] = useState(lists[0]?.id ?? '');

  useEffect(() => {
    if (lists.length === 0) {
      setSelectedListId('');
      return;
    }
    if (!lists.some((l) => l.id === selectedListId)) {
      setSelectedListId(lists[0].id);
    }
  }, [lists, selectedListId]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = prompt.trim();
    if (!trimmed || !selectedListId || loading) return;
    const ok = await onAddWithAi(selectedListId, trimmed);
    if (ok) {
      setPrompt('');
    }
  };

  const disabled = lists.length === 0 || loading;

  return (
    <section aria-label="Yapay zeka ile görev ekleme" className="tm-ai-shell shrink-0">
      <form
        onSubmit={(e) => void handleSubmit(e)}
        className="tm-ai-inner p-2.5 sm:p-3 flex flex-col lg:flex-row lg:items-center gap-2.5"
      >
        <div className="flex items-center gap-2 flex-1 min-w-0">
          <span
            className="inline-flex items-center justify-center w-8 h-8 rounded-[8px] bg-[var(--tm-accent-soft)] text-[var(--tm-accent)] shrink-0"
            aria-hidden="true"
          >
            <Sparkles className="w-4 h-4" />
          </span>
          <label htmlFor="ai-task-prompt" className="sr-only">
            Gemini ile eklenecek görev tarifi
          </label>
          <input
            id="ai-task-prompt"
            type="text"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder={
              lists.length === 0
                ? 'AI ile görev eklemek için önce bir liste oluşturun...'
                : 'Görev yazın: örn. Cuma 14:00 müşteri sunumu, sorumlu ayse@sirket.com'
            }
            className="tm-input flex-1 min-w-0 border-[var(--tm-border)]"
            disabled={disabled}
            maxLength={500}
          />
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center gap-2 shrink-0 lg:w-auto">
          <label htmlFor="ai-list-select" className="sr-only">
            Hedef liste
          </label>
          <select
            id="ai-list-select"
            value={selectedListId}
            onChange={(e) => setSelectedListId(e.target.value)}
            disabled={disabled}
            className="tm-input w-full sm:w-40 min-w-0 pr-7 truncate"
          >
            {lists.length === 0 ? (
              <option value="">Liste yok</option>
            ) : (
              lists.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.title}
                </option>
              ))
            )}
          </select>

          <button
            type="submit"
            disabled={disabled || !prompt.trim() || !selectedListId}
            className="tm-btn-ai w-full sm:w-auto shrink-0"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                Ekleniyor...
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" aria-hidden="true" />
                Gemini ile ekle
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onOpenAgent}
            className="tm-btn-secondary w-full sm:w-auto shrink-0"
          >
            <MessageSquareText className="w-4 h-4 text-[var(--tm-accent)]" aria-hidden="true" />
            AI Asistan
          </button>
        </div>
      </form>
    </section>
  );
}
