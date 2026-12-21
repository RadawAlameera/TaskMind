import { useEffect, useState, type FormEvent } from 'react';
import { AlertCircle, CheckCircle2, Loader2 } from 'lucide-react';
import { api } from '../api/client';
import { isValidEmailInput } from '../utils/taskUtils';
import { AuthLayout } from './AuthLayout';

interface VerifyEmailViewProps {
  token: string;
  onGoToLogin: () => void;
}

export function VerifyEmailView({ token, onGoToLogin }: VerifyEmailViewProps) {
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>(token ? 'loading' : 'error');
  const [message, setMessage] = useState<string>(
    token ? 'E-posta adresiniz doğrulanıyor...' : 'Doğrulama bağlantısında geçerli bir anahtar bulunamadı.',
  );
  const [resendEmail, setResendEmail] = useState('');
  const [resending, setResending] = useState(false);
  const [resendFeedback, setResendFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    if (!token) return;
    let active = true;
    api
      .verifyEmail(token)
      .then((res) => {
        if (!active) return;
        setStatus('success');
        setMessage(res.message);
      })
      .catch((err) => {
        if (!active) return;
        setStatus('error');
        setMessage(err instanceof Error ? err.message : 'E-posta doğrulaması başarısız oldu.');
      });
    return () => {
      active = false;
    };
  }, [token]);

  const handleResend = async (e: FormEvent) => {
    e.preventDefault();
    setResendFeedback(null);
    const trimmed = resendEmail.trim();
    if (!isValidEmailInput(trimmed)) {
      setResendFeedback({ type: 'error', text: 'Lütfen geçerli bir e-posta adresi girin.' });
      return;
    }
    setResending(true);
    try {
      const res = await api.resendVerification(trimmed);
      setResendFeedback({ type: 'success', text: res.message });
    } catch (err) {
      setResendFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Doğrulama maili tekrar gönderilemedi.',
      });
    } finally {
      setResending(false);
    }
  };

  return (
    <AuthLayout>
      <div className="bg-white/95 backdrop-blur-md border border-[var(--tm-border)] rounded-[var(--tm-radius-lg)] p-7 sm:p-9 shadow-[var(--tm-shadow-md)]">
        <h2 className="tm-display text-[28px] font-semibold tracking-tight text-[var(--tm-text)]">
          E-posta Doğrulama
        </h2>

        <div className="mt-5">
          {status === 'loading' && (
            <div className="flex items-center gap-3 rounded-[var(--tm-radius-md)] border border-[var(--tm-accent-border)] bg-[var(--tm-accent-soft)] p-4 text-sm text-[var(--tm-accent-active)]">
              <Loader2 className="w-5 h-5 animate-spin shrink-0" aria-hidden="true" />
              <span>{message}</span>
            </div>
          )}

          {status === 'success' && (
            <div
              className="flex items-start gap-3 rounded-[var(--tm-radius-md)] border border-[var(--tm-low-border)] bg-[var(--tm-low-bg)] p-4 text-sm text-[var(--tm-low-text)]"
              role="status"
            >
              <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{message}</span>
            </div>
          )}

          {status === 'error' && (
            <div
              className="flex items-start gap-3 rounded-[var(--tm-radius-md)] border border-[var(--tm-high-border)] bg-[var(--tm-high-bg)] p-4 text-sm text-[var(--tm-high-text)]"
              role="alert"
            >
              <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{message}</span>
            </div>
          )}
        </div>

        {status === 'error' && (
          <form onSubmit={(e) => void handleResend(e)} className="mt-6 pt-5 border-t border-[var(--tm-border)] space-y-3">
            <label
              htmlFor="resend-verify-email"
              className="block text-sm font-medium text-[var(--tm-text)]"
            >
              Yeni doğrulama bağlantısı iste
            </label>
            <input
              id="resend-verify-email"
              type="email"
              value={resendEmail}
              onChange={(e) => setResendEmail(e.target.value)}
              placeholder="ornek@sirket.com"
              className="tm-input"
              required
            />
            {resendFeedback && (
              <p
                className={`text-xs font-medium ${
                  resendFeedback.type === 'success'
                    ? 'text-[var(--tm-low-text)]'
                    : 'text-[var(--tm-high-text)]'
                }`}
              >
                {resendFeedback.text}
              </p>
            )}
            <button type="submit" disabled={resending} className="tm-btn-secondary w-full">
              {resending && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
              Doğrulama mailini tekrar gönder
            </button>
          </form>
        )}

        <button type="button" onClick={onGoToLogin} className="tm-btn-primary w-full mt-6">
          Giriş ekranına dön
        </button>
      </div>
    </AuthLayout>
  );
}
