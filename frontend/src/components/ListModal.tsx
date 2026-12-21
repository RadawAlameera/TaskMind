import { useEffect, useState, type FormEvent } from 'react';
import { Loader2, Mail, X } from 'lucide-react';

export interface ListFormPayload {
  title: string;
  description?: string;
  dueDate?: string | null;
  dueTime?: string | null;
  contactEmail?: string;
  coverImage?: string | null;
}

interface ListModalProps {
  open: boolean;
  mode: 'create' | 'edit';
  defaultEmail?: string;
  initialData?: Partial<ListFormPayload>;
  submitting?: boolean;
  onSubmit: (data: ListFormPayload) => Promise<void>;
  onClose: () => void;
}

export function ListModal({
  open,
  mode,
  defaultEmail = '',
  initialData,
  submitting = false,
  onSubmit,
  onClose,
}: ListModalProps) {
  const [title, setTitle] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    if (mode === 'edit' && initialData) {
      setTitle(initialData.title ?? '');
    } else {
      setTitle('');
    }
    setError(null);
  }, [open, mode, initialData?.title]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !submitting) onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, submitting, onClose]);

  if (!open) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) {
      setError('Liste adı boş olamaz.');
      return;
    }
    setError(null);
    await onSubmit({
      title: trimmed,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#120b28]/50 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="list-modal-title"
      onClick={() => {
        if (!submitting) onClose();
      }}
    >
      <div
        className="tm-fade-in w-full max-w-lg max-h-[92vh] overflow-y-auto bg-[var(--tm-surface)] border border-[var(--tm-border)] rounded-[var(--tm-radius-lg)] shadow-[var(--tm-shadow-md)] p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3 mb-5">
          <h3 id="list-modal-title" className="tm-display text-xl font-semibold text-[var(--tm-text)]">
            {mode === 'create' ? 'Yeni Liste Oluştur' : 'Listeyi Düzenle'}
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
            <label htmlFor="list-title" className="block text-sm font-medium text-[var(--tm-text)] mb-1.5">
              Liste Adı
            </label>
            <input
              id="list-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Örn. Müşteri Görüşmeleri"
              className="tm-input"
maxLength={80}
              autoFocus
              required
            />
          </div>


          {error && <p className="text-xs font-medium text-[var(--tm-high-text)]">{error}</p>}

          <div className="pt-2 flex items-center justify-end gap-2.5">
            <button type="button" onClick={onClose} disabled={submitting} className="tm-btn-secondary">
              Vazgeç
            </button>
            <button type="submit" disabled={submitting} className="tm-btn-primary">
              {submitting && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
              {mode === 'create' ? 'Listeyi Oluştur' : 'Kaydet'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
