import { useEffect, useState, type FormEvent } from 'react';
import { Loader2, Mail, X } from 'lucide-react';
import { getDefaultTimeRounded, getTodayIsoLocal, isValidEmailInput } from '../utils/taskUtils';
import { PhotoPicker } from './PhotoPicker';

export interface BoardFormPayload {
  title: string;
  description: string;
  dueDate: string | null;
  dueTime: string | null;
  contactEmail: string;
  coverImage: string | null;
}

interface BoardModalProps {
  open: boolean;
  mode: 'create' | 'edit';
  defaultEmail?: string;
  initialData?: Partial<BoardFormPayload>;
  submitting?: boolean;
  onSubmit: (data: BoardFormPayload) => Promise<void>;
  onClose: () => void;
}

export function BoardModal({
  open,
  mode,
  defaultEmail = '',
  initialData,
  submitting = false,
  onSubmit,
  onClose,
}: BoardModalProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [dueTime, setDueTime] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [coverImage, setCoverImage] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    if (mode === 'edit' && initialData) {
      setTitle(initialData.title ?? '');
      setDescription(initialData.description ?? '');
      setDueDate(initialData.dueDate ?? '');
      setDueTime(initialData.dueTime ?? '');
      setContactEmail(initialData.contactEmail ?? '');
      setCoverImage(initialData.coverImage ?? '');
    } else {
      setTitle('');
      setDescription('');
      setDueDate(getTodayIsoLocal());
      setDueTime(getDefaultTimeRounded());
      setContactEmail('');
      setCoverImage('/covers/office_meeting_room_1797874766968.jpg');
    }
    setError(null);
  }, [open,mode,initialData?.title,initialData?.description,initialData?.dueDate,initialData?.dueTime,initialData?.contactEmail,initialData?.coverImage]);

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
      setError('Pano adı boş olamaz.');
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
      dueDate: dueDate || null,
      dueTime: dueTime || null,
      contactEmail: emailTrimmed,
      coverImage: coverImage || null,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#120b28]/50 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="board-modal-title"
      onClick={() => {
        if (!submitting) onClose();
      }}
    >
      <div
        className="tm-fade-in w-full max-w-lg max-h-[92vh] overflow-y-auto bg-[var(--tm-surface)] border border-[var(--tm-border)] rounded-[var(--tm-radius-lg)] shadow-[var(--tm-shadow-md)] p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3 mb-5">
          <h3 id="board-modal-title" className="tm-display text-xl font-semibold text-[var(--tm-text)]">
            {mode === 'create' ? 'Yeni Pano Oluştur' : 'Panoyu Düzenle'}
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
            <label htmlFor="board-title" className="block text-sm font-medium text-[var(--tm-text)] mb-1.5">
              Pano Adı
            </label>
            <input
              id="board-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Örn. Q1 Ürün Yol Haritası"
              className="tm-input"
              maxLength={80}
              autoFocus
              required
            />
          </div>

          <div>
            <label htmlFor="board-desc" className="block text-sm font-medium text-[var(--tm-text)] mb-1.5">
              Açıklama <span className="text-[var(--tm-text-muted)] font-normal">(İsteğe bağlı)</span>
            </label>
            <textarea
              id="board-desc"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Bu panonun amacını kısaca yazın"
              className="tm-input resize-none"
              rows={2}
              maxLength={300}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="board-date" className="text-sm font-medium text-[var(--tm-text)]">
                  Hedef Tarih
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
                id="board-date"
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="tm-input tabular-nums"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="board-time" className="text-sm font-medium text-[var(--tm-text)]">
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
                id="board-time"
                type="time"
                value={dueTime}
                onChange={(e) => setDueTime(e.target.value)}
                className="tm-input tabular-nums"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label htmlFor="board-email" className="text-sm font-medium text-[var(--tm-text)]">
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
              id="board-email"
              type="email"
              value={contactEmail}
              onChange={(e) => setContactEmail(e.target.value)}
              placeholder={defaultEmail || 'proje@sirket.com'}
              className="tm-input"
              maxLength={254}
            />
          </div>

          <PhotoPicker value={coverImage} onChange={setCoverImage} label="Pano Fotoğrafı" disabled={submitting} />

          {error && <p className="text-xs font-medium text-[var(--tm-high-text)]">{error}</p>}

          <div className="pt-2 flex items-center justify-end gap-2.5">
            <button type="button" onClick={onClose} disabled={submitting} className="tm-btn-secondary">
              Vazgeç
            </button>
            <button type="submit" disabled={submitting} className="tm-btn-primary">
              {submitting && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
              {mode === 'create' ? 'Oluştur' : 'Kaydet'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
