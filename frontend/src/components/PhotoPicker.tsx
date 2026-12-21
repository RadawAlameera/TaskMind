import { useRef, useState, type ChangeEvent } from 'react';
import { Trash2, Upload } from 'lucide-react';

export const OFFICE_COVER_OPTIONS = [
  { label: 'Toplantı Odası', value: '/covers/office_meeting_room_1797874766968.jpg' },
  { label: 'Ekip Atölyesi', value: '/covers/office_team_workshop_1797874765910.jpg' },
  { label: 'Analiz Masası', value: '/covers/office_analytics_desk_1797874766980.jpg' },
  { label: 'Karşılama Masası', value: '/covers/office_onboarding_kit_1797874767357.jpg' },
  { label: 'Marka Stüdyosu', value: '/covers/office_marketing_studio_1797874772647.jpg' },
];

const ALLOWED_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const MAX_INPUT_BYTES = 10 * 1024 * 1024; // 10 MB before client resize
const MAX_DATA_URL_LENGTH = 900_000;

async function compressImageToDataUrl(file: File): Promise<string> {
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Görsel okunamadı.'));
      el.src = objectUrl;
    });

    const maxWidth = 1200;
    const scale = Math.min(1,maxWidth/Math.max(img.width,img.height));
    const width = Math.max(1, Math.round(img.width * scale));
    const height = Math.max(1, Math.round(img.height * scale));

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Görsel işleme başarısız oldu.');
    }
    ctx.drawImage(img, 0, 0, width, height);

    let dataUrl = canvas.toDataURL('image/jpeg', 0.82);
    if (dataUrl.length > MAX_DATA_URL_LENGTH) {
      dataUrl = canvas.toDataURL('image/jpeg', 0.65);
    }
    if (dataUrl.length > MAX_DATA_URL_LENGTH) {
      throw new Error('Görsel sıkıştırıldıktan sonra bile çok büyük. Lütfen daha küçük bir fotoğraf seçin.');
    }
    return dataUrl;
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

interface PhotoPickerProps {
  value: string;
  onChange: (value: string) => void;
  label?: string;
  disabled?: boolean;
}

export function PhotoPicker({
  value,
  onChange,
  label = 'Fotoğraf',
  disabled = false,
}: PhotoPickerProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isCustomUpload = value.startsWith('data:image/') || (value && !OFFICE_COVER_OPTIONS.some((o) => o.value === value));

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    if (!ALLOWED_TYPES.has(file.type)) {
      setError('Lütfen JPEG, PNG veya WebP formatında bir fotoğraf seçin.');
      return;
    }
    if (file.size > MAX_INPUT_BYTES) {
      setError('Dosya boyutu en fazla 10 MB olabilir.');
      return;
    }

    setError(null);
    setUploading(true);
    try {
      const dataUrl = await compressImageToDataUrl(file);
      onChange(dataUrl);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Fotoğraf yüklenemedi.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm font-medium text-[var(--tm-text)]">
          {label} <span className="text-[var(--tm-text-muted)] font-normal">(İsteğe bağlı)</span>
        </span>
        <div className="flex items-center gap-1.5">
          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="sr-only"
            disabled={disabled || uploading}
            onChange={(e) => void handleFileChange(e)}
          />
          <button
            type="button"
            disabled={disabled || uploading}
            onClick={() => inputRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[7px] border border-[var(--tm-border-strong)] bg-white hover:bg-[var(--tm-accent-soft)] hover:border-[var(--tm-accent)] hover:text-[var(--tm-accent-active)] text-xs font-semibold text-[var(--tm-text-secondary)] transition-colors cursor-pointer disabled:opacity-60"
          >
            <Upload className="w-3.5 h-3.5" aria-hidden="true" />
            {uploading ? 'Hazırlanıyor...' : 'Fotoğraf Yükle'}
          </button>
          {value && (
            <button
              type="button"
              disabled={disabled}
              onClick={() => {
                onChange('');
                setError(null);
              }}
              className="inline-flex items-center gap-1 px-2 py-1 rounded-[7px] text-xs font-medium text-[var(--tm-high-text)] hover:bg-[var(--tm-high-bg)] transition-colors cursor-pointer disabled:opacity-60"
              aria-label="Fotoğrafı kaldır"
            >
              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
              Kaldır
            </button>
          )}
        </div>
      </div>

      {isCustomUpload && (
        <div className="relative h-28 w-full rounded-[10px] overflow-hidden border border-[var(--tm-accent)]/40 bg-[var(--tm-bg)]">
          <img
            src={value}
            alt="Yüklenen fotoğraf önizlemesi"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
          <span className="absolute bottom-2 left-2 px-2 py-0.5 rounded-[5px] bg-[#191038]/75 text-white text-[10px] font-semibold">
            Özel Fotoğraf
          </span>
        </div>
      )}

      <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
        <button
          type="button"
          disabled={disabled}
          onClick={() => {
            onChange('');
            setError(null);
          }}
          className={`relative h-12 rounded-[8px] border overflow-hidden text-[10px] font-semibold transition-all cursor-pointer ${
            value === ''
              ? 'border-[var(--tm-accent)] ring-2 ring-[var(--tm-accent)]/30 text-[var(--tm-accent-active)] bg-[var(--tm-accent-soft)]'
              : 'border-[var(--tm-border)] hover:border-[var(--tm-border-strong)] text-[var(--tm-text-muted)] bg-[var(--tm-bg)]'
          }`}
          aria-pressed={value === ''}
        >
          Yok
        </button>
        {OFFICE_COVER_OPTIONS.map((opt) => {
          const selected = value === opt.value;
          return (
            <button
              key={opt.label}
              type="button"
              disabled={disabled}
              onClick={() => {
                onChange(opt.value);
                setError(null);
              }}
              className={`relative h-12 rounded-[8px] border overflow-hidden transition-all cursor-pointer ${
                selected
                  ? 'border-[var(--tm-accent)] ring-2 ring-[var(--tm-accent)]/30'
                  : 'border-[var(--tm-border)] hover:border-[var(--tm-border-strong)]'
              }`}
              aria-pressed={selected}
              aria-label={opt.label}
              title={opt.label}
            >
              <img
                src={opt.value}
                alt={opt.label}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </button>
          );
        })}
      </div>

      {error && <p className="text-xs font-medium text-[var(--tm-high-text)]">{error}</p>}
    </div>
  );
}
