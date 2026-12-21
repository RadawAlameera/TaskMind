import { useState, type FormEvent } from 'react';
import { AlertCircle, CheckCircle2, Loader2, MailWarning } from 'lucide-react';
import { api, ApiError } from '../api/client';
import type { User } from '../types';
import { getPasswordValidationError, isValidEmailInput } from '../utils/taskUtils';
import { AuthLayout } from './AuthLayout';
import { GoogleSignInButton } from './GoogleSignInButton';

export type AuthMode = 'login' | 'register' | 'forgot';

interface AuthViewProps {
  initialMode: AuthMode;
  onModeChange: (mode: AuthMode) => void;
  onAuthenticated: (user: User) => void;
}

export function AuthView({ initialMode, onModeChange, onAuthenticated }: AuthViewProps) {
  const [mode, setMode] = useState<AuthMode>(initialMode);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [resending, setResending] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [needsVerificationEmail, setNeedsVerificationEmail] = useState<string | null>(null);

  const switchMode = (next: AuthMode) => {
    setMode(next);
    setErrorMessage(null);
    setSuccessMessage(null);
    setNeedsVerificationEmail(null);
    onModeChange(next);
  };

  const handleResend = async (targetEmail: string) => {
    if (!targetEmail || !isValidEmailInput(targetEmail)) {
      setErrorMessage('Lütfen geçerli bir e-posta adresi girin.');
      return;
    }
    setResending(true);
    setErrorMessage(null);
    setSuccessMessage(null);
    try {
      const res = await api.resendVerification(targetEmail);
      setSuccessMessage(res.message);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Doğrulama maili gönderilemedi.');
    } finally {
      setResending(false);
    }
  };

  const handleGoogleCredential = async (credential: string) => {
    setSubmitting(true);
    setErrorMessage(null);
    setSuccessMessage(null);
    try {
      const res = await api.googleLogin(credential);
      onAuthenticated(res.user);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Google ile giriş yapılamadı.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);
    setNeedsVerificationEmail(null);

    const trimmedEmail = email.trim();
    if (!isValidEmailInput(trimmedEmail)) {
      setErrorMessage('Lütfen geçerli bir e-posta adresi girin.');
      return;
    }

    if (mode === 'forgot') {
      setSubmitting(true);
      try {
        const res = await api.forgotPassword(trimmedEmail);
        setSuccessMessage(res.message);
      } catch (err) {
        setErrorMessage(err instanceof Error ? err.message : 'İşlem sırasında bir hata oluştu.');
      } finally {
        setSubmitting(false);
      }
      return;
    }

    if (mode === 'register') {
      const pwErr = getPasswordValidationError(password);
      if (pwErr) {
        setErrorMessage(pwErr);
        return;
      }
      setSubmitting(true);
      try {
const res=await api.register({email:trimmedEmail,password});
        setSuccessMessage(res.message);
        setNeedsVerificationEmail(trimmedEmail);
        setPassword('');
      } catch (err) {
        setErrorMessage(err instanceof Error ? err.message : 'Kayıt işlemi başarısız oldu.');
      } finally {
        setSubmitting(false);
      }
      return;
    }

    // Login
    if (!password) {
      setErrorMessage('Lütfen şifrenizi girin.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await api.login({ email: trimmedEmail, password });
      onAuthenticated(res.user);
    } catch (err) {
      if (err instanceof ApiError && err.status === 403 && err.code === 'email_not_verified') {
        setNeedsVerificationEmail(trimmedEmail);
        setErrorMessage(err.message);
      } else {
        setErrorMessage(err instanceof Error ? err.message : 'Giriş yapılamadı.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const title =
    mode === 'login'
      ? 'Hesabınıza giriş yapın'
      : mode === 'register'
        ? 'Yeni hesap oluşturun'
        : 'Şifrenizi sıfırlayın';

  const subtitle =
    mode === 'login'
      ? 'Panolarınıza ve görevlerinize kaldığınız yerden devam edin.'
      : mode === 'register'
        ? 'E-posta adresinizle birkaç saniyede başlayın.'
        : 'Kayıtlı e-posta adresinizi girin, sıfırlama bağlantısını iletelim.';

  return (
    <AuthLayout>
      <div className="bg-white/95 backdrop-blur-md border border-[var(--tm-border)] rounded-[var(--tm-radius-lg)] p-7 sm:p-9 shadow-[var(--tm-shadow-md)]">
        <div className="mb-6">
          <h2 className="tm-display text-[28px] font-semibold tracking-tight leading-tight text-[var(--tm-text)]">{title}</h2>
          <p className="mt-2 text-sm text-[var(--tm-text-secondary)] leading-relaxed">{subtitle}</p>
        </div>

        {/* Unverified email warning / resend banner */}
        {needsVerificationEmail && (
          <div
            className="mb-5 rounded-[var(--tm-radius-md)] border border-[var(--tm-med-border)] bg-[var(--tm-med-bg)] p-3.5 text-sm text-[var(--tm-med-text)]"
            role="alert"
          >
            <div className="flex items-start gap-2.5">
              <MailWarning className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-amber-900">E-posta doğrulaması bekleniyor</p>
                <p className="text-xs text-amber-800 mt-0.5 leading-relaxed">
                  {needsVerificationEmail} adresini doğruladıktan sonra panolarınıza erişebilirsiniz.
                </p>
                <button
                  type="button"
                  onClick={() => void handleResend(needsVerificationEmail)}
                  disabled={resending}
                  className="mt-2.5 inline-flex items-center gap-1.5 text-xs font-semibold text-amber-900 underline underline-offset-2 hover:text-amber-700 cursor-pointer disabled:opacity-60"
                >
                  {resending && <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />}
                  Doğrulama mailini tekrar gönder
                </button>
              </div>
            </div>
          </div>
        )}

        {errorMessage && !needsVerificationEmail && (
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

        <form onSubmit={(e) => void handleSubmit(e)} noValidate className="space-y-4">

          <div>
            <label
              htmlFor="auth-email"
              className="block text-sm font-medium text-[var(--tm-text)] mb-1.5"
            >
              E-posta
            </label>
            <input
              id="auth-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="ornek@sirket.com"
              className="tm-input"
              required
            />
          </div>

          {mode !== 'forgot' && (
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label
                  htmlFor="auth-password"
                  className="block text-sm font-medium text-[var(--tm-text)]"
                >
                  Şifre
                </label>
                {mode === 'login' && (
                  <button
                    type="button"
                    onClick={() => switchMode('forgot')}
                    className="text-xs font-medium text-[var(--tm-accent)] hover:text-[var(--tm-accent-hover)] cursor-pointer"
                  >
                    Şifremi unuttum
                  </button>
                )}
              </div>
              <input
                id="auth-password"
                type="password"
                autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={mode === 'register' ? 'En az 8 karakter' : '••••••••'}
                className="tm-input"
                required
              />
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="tm-btn-primary w-full py-2.5 mt-1"
          >
            {submitting && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
            {mode === 'login'
              ? 'Giriş Yap'
              : mode === 'register'
                ? 'Kayıt Ol'
                : 'Sıfırlama Bağlantısı Gönder'}
          </button>
        </form>

        {mode !== 'forgot' && (
          <GoogleSignInButton onCredential={handleGoogleCredential} disabled={submitting} />
        )}

        <div className="mt-6 pt-5 border-t border-[var(--tm-border)] text-center text-sm text-[var(--tm-text-secondary)]">
          {mode === 'login' ? (
            <>
              Hesabınız yok mu?{' '}
              <button
                type="button"
                onClick={() => switchMode('register')}
                className="font-semibold text-[var(--tm-accent)] hover:text-[var(--tm-accent-hover)] cursor-pointer"
              >
                Kayıt olun
              </button>
            </>
          ) : (
            <>
              Zaten hesabınız var mı?{' '}
              <button
                type="button"
                onClick={() => switchMode('login')}
                className="font-semibold text-[var(--tm-accent)] hover:text-[var(--tm-accent-hover)] cursor-pointer"
              >
                Giriş yapın
              </button>
            </>
          )}
        </div>
      </div>
    </AuthLayout>
  );
}
