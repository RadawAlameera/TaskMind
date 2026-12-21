import { useState, type FormEvent } from 'react';
import { AlertCircle, CheckCircle2, Loader2 } from 'lucide-react';
import { api } from '../api/client';
import { getPasswordValidationError } from '../utils/taskUtils';
import { AuthLayout } from './AuthLayout';

interface ResetPasswordViewProps {
  token: string;
  onGoToLogin: () => void;
  onGoToForgot: () => void;
}

export function ResetPasswordView({ token, onGoToLogin, onGoToForgot }: ResetPasswordViewProps) {
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(
    token ? null : 'Şifre sıfırlama bağlantısı geçersiz veya eksik.',
  );
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    if (!token) {
      setErrorMessage('Şifre sıfırlama bağlantısı geçersiz veya eksik.');
      return;
    }
    const pwError = getPasswordValidationError(password);
    if (pwError) {
      setErrorMessage(pwError);
      return;
    }
    if (password !== confirmPassword) {
      setErrorMessage('Girdiğiniz şifreler eşleşmiyor.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.resetPassword({ token, password });
      setSuccessMessage(res.message);
      setPassword('');
      setConfirmPassword('');
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Şifre güncellenemedi.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout>
      <div className="bg-white/95 backdrop-blur-md border border-[var(--tm-border)] rounded-[var(--tm-radius-lg)] p-7 sm:p-9 shadow-[var(--tm-shadow-md)]">
        <div className="mb-6">
          <h2 className="tm-display text-[28px] font-semibold tracking-tight text-[var(--tm-text)]">
            Yeni Şifre Belirle
          </h2>
          <p className="mt-2 text-sm text-[var(--tm-text-secondary)]">
            Hesabınız için en az 8 karakterli güvenli bir şifre girin.
          </p>
        </div>

        {errorMessage && (
          <div
            className="mb-5 flex items-start gap-2.5 rounded-[var(--tm-radius-md)] border border-[var(--tm-high-border)] bg-[var(--tm-high-bg)] p-3.5 text-sm text-[var(--tm-high-text)]"
            role="alert"
          >
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{errorMessage}</span>
          </div>
        )}

        {successMessage && (
          <div
            className="mb-5 flex items-start gap-2.5 rounded-[var(--tm-radius-md)] border border-[var(--tm-low-border)] bg-[var(--tm-low-bg)] p-3.5 text-sm text-[var(--tm-low-text)]"
            role="status"
          >
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{successMessage}</span>
          </div>
        )}

        {!successMessage && token && (
          <form onSubmit={(e) => void handleSubmit(e)} noValidate className="space-y-4">
            <div>
              <label
                htmlFor="reset-password"
                className="block text-sm font-medium text-[var(--tm-text)] mb-1.5"
              >
                Yeni Şifre
              </label>
              <input
                id="reset-password"
                type="password"
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="En az 8 karakter"
                className="tm-input"
                required
              />
            </div>

            <div>
              <label
                htmlFor="reset-password-confirm"
                className="block text-sm font-medium text-[var(--tm-text)] mb-1.5"
              >
                Yeni Şifre (Tekrar)
              </label>
              <input
                id="reset-password-confirm"
                type="password"
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Şifrenizi tekrar girin"
                className="tm-input"
                required
              />
            </div>

            <button type="submit" disabled={submitting} className="tm-btn-primary w-full py-2.5">
              {submitting && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
              Şifreyi Güncelle
            </button>
          </form>
        )}

        <div className="mt-6 pt-5 border-t border-[var(--tm-border)] flex flex-col gap-2">
          {!token && (
            <button type="button" onClick={onGoToForgot} className="tm-btn-secondary w-full">
              Yeni sıfırlama bağlantısı iste
            </button>
          )}
          <button
            type="button"
            onClick={onGoToLogin}
            className={successMessage || !token ? 'tm-btn-primary w-full' : 'tm-btn-secondary w-full'}
          >
            Giriş ekranına dön
          </button>
        </div>
      </div>
    </AuthLayout>
  );
}
