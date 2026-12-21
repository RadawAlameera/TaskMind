import { useRef, useState, type ChangeEvent } from 'react';
import { Trash2, Upload } from 'lucide-react';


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

  const isCustomUpload = value.startsWith('data:image/jpeg;base64,');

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


      {error && <p className="text-xs font-medium text-[var(--tm-high-text)]">{error}</p>}
    </div>
  );
}
