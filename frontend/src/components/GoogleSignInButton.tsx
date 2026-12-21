import { useEffect, useRef, useState } from 'react';
import { Loader2 } from 'lucide-react';

declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          initialize: (config: {
            client_id: string;
            callback: (response: { credential?: string }) => void;
            auto_select?: boolean;
          }) => void;
          renderButton: (
            parent: HTMLElement,
            options: {
              theme?: 'outline' | 'filled_blue' | 'filled_black';
              size?: 'large' | 'medium' | 'small';
              text?: 'signin_with' | 'signup_with' | 'continue_with';
              shape?: 'rectangular' | 'pill';
              locale?: string;
              width?: number;
            },
          ) => void;
        };
      };
    };
  }
}

interface GoogleSignInButtonProps {
  onCredential: (idToken: string) => Promise<void>;
  disabled?: boolean;
}

const GIS_SCRIPT_ID = 'google-identity-services-sdk';
const GOOGLE_CLIENT_ID = (import.meta.env.VITE_GOOGLE_CLIENT_ID as string | undefined)?.trim() || '';

export function isGoogleButtonVisible(): boolean {
  return Boolean(GOOGLE_CLIENT_ID);
}

export function GoogleSignInButton({ onCredential, disabled }: GoogleSignInButtonProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const callbackRef = useRef(onCredential);
  callbackRef.current = onCredential;
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!GOOGLE_CLIENT_ID) return;
    let cancelled = false;

    const initButton = () => {
      if (cancelled || !window.google?.accounts?.id || !containerRef.current) return;
      try {
        window.google.accounts.id.initialize({
          client_id: GOOGLE_CLIENT_ID,
          callback: (resp) => {
            if (resp.credential) {
              void callbackRef.current(resp.credential);
            }
          },
          auto_select: false,
        });
        containerRef.current.innerHTML = '';
        const width = Math.min(containerRef.current.offsetWidth || 320, 380);
        window.google.accounts.id.renderButton(containerRef.current, {
          theme: 'outline',
          size: 'large',
          text: 'continue_with',
          shape: 'rectangular',
          locale: 'tr',
          width,
        });
        setLoading(false);
        setError(null);
      } catch {
        setLoading(false);
        setError('Google giriş butonu başlatılamadı.');
      }
    };

    const existing = document.getElementById(GIS_SCRIPT_ID) as HTMLScriptElement | null;
    if (existing) {
      if (window.google?.accounts?.id) {
        initButton();
      } else {
        existing.addEventListener('load', initButton, { once: true });
      }
      return () => {
        cancelled = true;
      };
    }

    const script = document.createElement('script');
    script.id = GIS_SCRIPT_ID;
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    script.onload = initButton;
    script.onerror = () => {
      if (!cancelled) {
        setLoading(false);
        setError('Google giriş servisi yüklenemedi.');
      }
    };
    document.head.appendChild(script);

    return () => {
      cancelled = true;
    };
  }, []);

  if (!GOOGLE_CLIENT_ID) {
    return null;
  }

  return (
    <div className={disabled ? 'opacity-60 pointer-events-none' : ''}>
      <div className="relative my-5 flex items-center">
        <div className="flex-1 border-t border-[var(--tm-border)]" />
        <span className="px-3 text-xs font-medium text-[var(--tm-text-muted)]">veya</span>
        <div className="flex-1 border-t border-[var(--tm-border)]" />
      </div>

      <div className="flex flex-col items-center gap-2">
        {loading && (
          <div className="flex items-center justify-center gap-2 h-10 w-full rounded-[var(--tm-radius-sm)] border border-[var(--tm-border)] text-xs text-[var(--tm-text-muted)]">
            <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
            <span>Google ile devam et yükleniyor...</span>
          </div>
        )}
        <div
          ref={containerRef}
          className={`w-full flex justify-center ${loading ? 'hidden' : 'block'}`}
          aria-label="Google ile devam et"
        />
        {error && <p className="text-xs text-[var(--tm-high-text)]">{error}</p>}
      </div>
    </div>
  );
}
