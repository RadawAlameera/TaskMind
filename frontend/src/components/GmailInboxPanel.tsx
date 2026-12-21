import { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  LogOut,
  Mail,
  Plus,
  RefreshCw,
  Star,
} from 'lucide-react';
import {configured,connectGmail,disconnectGmail,importantEmails,prepareGmail,GmailError} from '../api/gmail'
import type { BoardDetail, BoardSummary, RankedEmail, ToastType } from '../types';

interface GmailInboxPanelProps {
  boards: BoardSummary[];
  activeBoard: BoardDetail | null;
  onCreateTaskFromEmail: (email: RankedEmail, targetListId: string) => Promise<void>;
  onToast: (type: ToastType, message: string) => void;
}

const TIER_META: Record<RankedEmail['tier'], { label: string; className: string }> = {
  critical: {
    label: 'Kritik',
    className: 'text-[var(--tm-high-text)] bg-[var(--tm-high-bg)] border-[var(--tm-high-border)]',
  },
  high: {
    label: 'Yüksek',
    className: 'text-[var(--tm-med-text)] bg-[var(--tm-med-bg)] border-[var(--tm-med-border)]',
  },
  normal: {
    label: 'Normal',
    className: 'text-[#2f5496] bg-[#f3f5fa] border-[#dde6f6]',
  },
  low: {
    label: 'Düşük',
    className: 'text-[var(--tm-text-muted)] bg-[var(--tm-surface-muted)] border-[var(--tm-border)]',
  },
};

function formatMailDate(raw: string): string {
  const parsed = Date.parse(raw);
  if (Number.isNaN(parsed)) return raw.slice(0, 22);
  return new Intl.DateTimeFormat('tr-TR', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(parsed));
}

export function GmailInboxPanel({
  boards,
  activeBoard,
  onCreateTaskFromEmail,
  onToast,
}: GmailInboxPanelProps) {
  const [connectedEmail, setConnectedEmail] = useState<string | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [connecting, setConnecting] = useState(false);
  const [loadingMails, setLoadingMails] = useState(false);
  const [emails, setEmails] = useState<RankedEmail[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [targetListId, setTargetListId] = useState(activeBoard?.lists[0]?.id ?? '');
  const [convertingId, setConvertingId] = useState<string | null>(null);
  const [convertedIds, setConvertedIds] = useState<Record<string, boolean>>({});
  const [tierFilter, setTierFilter] = useState<'all' | 'important'>('all');

  useEffect(() => {
    if (activeBoard?.lists.length) {
      if (!activeBoard.lists.some((l) => l.id === targetListId)) {
        setTargetListId(activeBoard.lists[0].id);
      }
    } else {
      setTargetListId('');
    }
  }, [activeBoard, targetListId]);

  const loadEmails = useCallback(async (token: string) => {
    setLoadingMails(true);
    setError(null);
    try {
      setEmails(await importantEmails(token));
    } catch (err) {
      if (err instanceof GmailError && (err.status === 401 || err.status === 403)) {
        setAccessToken(null);
        setConnectedEmail(null);
        setEmails([]);
        setError('Gmail oturumunuzun süresi doldu veya izin reddedildi. Lütfen yeniden bağlanın.');
      } else {
        setError(err instanceof Error ? err.message : 'E-postalar yüklenemedi.');
      }
    } finally {
      setLoadingMails(false);
    }
  }, []);

  useEffect(prepareGmail,[]);
  const handleConnect = async () => {
    setConnecting(true);
    setError(null);
    try {
      const result=await connectGmail()
      setConnectedEmail(result.email)
      setAccessToken(result.token)
      setConvertedIds({})
      await loadEmails(result.token)
    }catch(err){
      setError(err instanceof Error?err.message:"Gmail bağlantısı kurulamadı.")
    } finally {
      setConnecting(false);
    }
  };

  const handleDisconnect = async () => {
    try {
      if(accessToken)disconnectGmail(accessToken);
    } finally {
      setConnectedEmail(null);
      setAccessToken(null);
      setEmails([]);
      setError(null);
      onToast('info', 'Gmail bağlantısı kapatıldı.');
    }
  };

  const handleConvert = async (email: RankedEmail) => {
    if (!targetListId) {
      onToast('info', 'Önce bir pano ve liste seçin.');
      return;
    }
    setConvertingId(email.id);
    try {
      await onCreateTaskFromEmail(email, targetListId);
      setConvertedIds((prev) => ({ ...prev, [email.id]: true }));
    } catch {
      onToast('error','İleti dönüştürülemedi. Hedef listeyi kontrol edin.');
    } finally {
      setConvertingId(null);
    }
  };

  const visibleEmails =
    tierFilter === 'important'
      ? emails.filter((e) => e.tier === 'critical' || e.tier === 'high')
      : emails;

  if (!accessToken || !connectedEmail) {
    return (
      <div className="flex-1 flex items-center justify-center py-8 px-2">
        <div className="w-full max-w-lg rounded-[16px] bg-white border border-[var(--tm-border)] shadow-[var(--tm-shadow-sm)] p-8 text-center">
          <span
            className="inline-flex items-center justify-center w-12 h-12 rounded-[12px] bg-[var(--tm-surface-muted)] border border-[var(--tm-border)] text-[var(--tm-text)] mx-auto"
            aria-hidden="true"
          >
            <Mail className="w-6 h-6" />
          </span>

          <h2 className="mt-4 tm-display text-2xl font-semibold text-[var(--tm-text)]">
            Gmail Gelen Kutusunu Bağlayın
          </h2>
          <p className="mt-2.5 text-sm text-[var(--tm-text-secondary)] leading-relaxed max-w-md mx-auto">
            Son 20 iletinin konu ve gönderen bilgilerini görün. Önemli, yıldızlı ve okunmamış iletiler üstte sıralanır. Yalnızca göreve dönüştürdüğünüz bilgiler TaskMind’e kaydedilir.
          </p>

          {error && (
            <div className="mt-4 flex items-center gap-2 rounded-[8px] border border-[var(--tm-high-border)] bg-[var(--tm-high-bg)] px-3 py-2 text-xs text-[var(--tm-high-text)] text-left">
              <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          <div className="mt-6 flex flex-col items-center gap-3">
            <button
              type="button"
              onClick={() => void handleConnect()}
              disabled={connecting||!configured}
              className="gsi-material-button"
            >
              <span className="gsi-material-button-icon" aria-hidden="true">
                <svg viewBox="0 0 48 48" className="w-full h-full block">
                  <path
                    fill="#EA4335"
                    d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
                  />
                  <path
                    fill="#4285F4"
                    d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
                  />
                  <path
                    fill="#34A853"
                    d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
                  />
                </svg>
              </span>
              <span>{connecting ? 'Bağlanıyor...' : 'Google ile Gmail\'i Bağla'}</span>
            </button>
            <p className="text-xs text-[var(--tm-text-muted)]">
              {configured?'Yalnızca ileti başlıklarına erişilir. Gövde ve ekler okunmaz.':'Bağlantı için Google istemci kimliğini ayarlayın ve Gmail API’yi etkinleştirin.'}
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl w-full mx-auto space-y-5 pb-10">
      {/* Header bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[var(--tm-border)]">
        <div className="min-w-0">
          <h2 className="tm-display text-2xl font-semibold text-[var(--tm-text)]">
            Önemli E-postalar
          </h2>
          <p className="text-xs sm:text-sm text-[var(--tm-text-muted)] mt-0.5 truncate">
            Bağlı hesap: <span className="font-medium text-[var(--tm-text-secondary)]">{connectedEmail}</span>
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => void loadEmails(accessToken)}
            disabled={loadingMails}
            className="tm-btn-secondary text-xs"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loadingMails ? 'animate-spin' : ''}`} aria-hidden="true" />
            Yenile
          </button>
          <button
            type="button"
            onClick={() => void handleDisconnect()}
            className="tm-btn-secondary text-xs"
          >
            <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
            Bağlantıyı Kes
          </button>
        </div>
      </div>

      {/* Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div
          className="inline-flex items-center p-0.5 rounded-[var(--tm-radius-sm)] bg-[var(--tm-surface-muted)] border border-[var(--tm-border)] self-start"
          role="group"
          aria-label="E-posta önem filtresi"
        >
          <button
            type="button"
            onClick={() => setTierFilter('all')}
            className={`px-3 py-1 text-xs font-medium rounded-[5px] cursor-pointer ${
              tierFilter === 'all'
                ? 'bg-white text-[var(--tm-text)] shadow-[var(--tm-shadow-sm)]'
                : 'text-[var(--tm-text-secondary)]'
            }`}
          >
            Tümü ({emails.length})
          </button>
          <button
            type="button"
            onClick={() => setTierFilter('important')}
            className={`px-3 py-1 text-xs font-medium rounded-[5px] cursor-pointer ${
              tierFilter === 'important'
                ? 'bg-white text-[var(--tm-text)] shadow-[var(--tm-shadow-sm)]'
                : 'text-[var(--tm-text-secondary)]'
            }`}
          >
            Kritik &amp; Yüksek ({emails.filter((e) => e.tier === 'critical' || e.tier === 'high').length})
          </button>
        </div>

        {activeBoard && activeBoard.lists.length > 0 && (
          <div className="flex items-center gap-2 text-xs">
            <label htmlFor="gmail-target-list" className="text-[var(--tm-text-muted)] whitespace-nowrap">
              Görev hedef listesi:
            </label>
            <select
              id="gmail-target-list"
              value={targetListId}
              onChange={(e) => setTargetListId(e.target.value)}
              className="tm-input py-1 px-2.5 text-xs w-44"
            >
              {activeBoard.lists.map((l) => (
                <option key={l.id} value={l.id}>
                  {activeBoard.title} · {l.title}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {error && (
        <div className="rounded-[10px] border border-[var(--tm-high-border)] bg-[var(--tm-high-bg)] p-3.5 text-sm text-[var(--tm-high-text)] flex items-center justify-between gap-3">
          <span>{error}</span>
          <button
            type="button"
            onClick={() => void loadEmails(accessToken)}
            className="text-xs font-semibold underline shrink-0 cursor-pointer"
          >
            Tekrar dene
          </button>
        </div>
      )}

      {loadingMails && (
        <div className="space-y-3">
          <div className="tm-skeleton h-28 w-full" />
          <div className="tm-skeleton h-28 w-full" />
          <div className="tm-skeleton h-28 w-full" />
        </div>
      )}

      {!loadingMails && !error && visibleEmails.length === 0 && (
        <div className="rounded-[12px] border border-dashed border-[var(--tm-border-strong)] bg-white p-10 text-center">
          <Mail className="w-7 h-7 text-[var(--tm-text-muted)] mx-auto" aria-hidden="true" />
          <p className="mt-3 text-sm font-medium text-[var(--tm-text)]">
            {tierFilter === 'important'
              ? 'Kritik veya yüksek öncelikli e-posta bulunamadı.'
              : 'Gelen kutunuzda görüntülenecek e-posta yok.'}
          </p>
        </div>
      )}

      {!loadingMails && visibleEmails.length > 0 && (
        <div className="space-y-2.5">
          {visibleEmails.map((email) => {
            const tier = TIER_META[email.tier];
            const isConverted = Boolean(convertedIds[email.id]);
            const isBusy = convertingId === email.id;

            return (
              <article
                key={email.id}
                className="rounded-[12px] bg-white border border-[var(--tm-border)] hover:border-[var(--tm-border-strong)] shadow-[var(--tm-shadow-sm)] p-4 transition-colors"
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2 text-[11px]">
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded-[5px] border font-semibold ${tier.className}`}
                      >
                        {tier.label} · {email.importanceScore}
                      </span>
                      {email.unread && (
                        <span className="inline-flex items-center gap-1 font-semibold text-[var(--tm-accent)]">
                          <span className="w-1.5 h-1.5 rounded-full bg-[var(--tm-accent)]" />
                          Okunmamış
                        </span>
                      )}
                      {email.starred && (
                        <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-400" aria-label="Yıldızlı" />
                      )}
                      <span className="text-[var(--tm-text-muted)] tabular-nums">
                        {formatMailDate(email.date)}
                      </span>
                    </div>

                    <h3 className="text-sm sm:text-[15px] font-semibold text-[var(--tm-text)] leading-snug break-words">
                      {email.subject}
                    </h3>

                    <p className="text-xs text-[var(--tm-text-muted)]">
                      <span className="font-medium text-[var(--tm-text-secondary)]">{email.fromName}</span>
                      {email.fromEmail && (
                        <>
                          {' '}
                          ·{' '}
                          <a
                            href={`mailto:${email.fromEmail}`}
                            className="hover:underline text-[var(--tm-accent)]"
                          >
                            {email.fromEmail}
                          </a>
                        </>
                      )}
                    </p>

                    {email.snippet && (
                      <p className="text-xs text-[var(--tm-text-secondary)] leading-relaxed line-clamp-2">
                        {email.snippet}
                      </p>
                    )}

                    <p className="text-xs font-medium text-[var(--tm-accent-active)] bg-[var(--tm-accent-soft)] border border-[var(--tm-accent-border)] rounded-[6px] px-2.5 py-1.5">
                      {email.reason}
                    </p>
                  </div>

                  <div className="shrink-0 flex sm:flex-col items-stretch sm:items-end justify-end gap-2">
                    <button
                      type="button"
                      disabled={isBusy || isConverted || !targetListId || boards.length === 0}
                      onClick={() => void handleConvert(email)}
                      className={isConverted ? 'tm-btn-secondary text-xs' : 'tm-btn-primary text-xs'}
                    >
                      {isBusy ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                      ) : isConverted ? (
                        <CheckCircle2 className="w-3.5 h-3.5 text-[var(--tm-low-text)]" aria-hidden="true" />
                      ) : (
                        <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                      )}
                      {isConverted ? 'Göreve Eklendi' : 'Göreve Dönüştür'}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
