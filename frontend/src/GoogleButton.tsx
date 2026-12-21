import { useEffect, useRef } from "react";
import { api } from "./api";

type Session = { email: string; access_token: string };
type Props = {
  start: (session: Session) => void;
  error: (message: string) => void;
  busy: (value: boolean) => void;
};
declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          initialize: (config: {
            client_id: string;
            callback: (response: { credential: string }) => void;
          }) => void;
          renderButton: (
            element: HTMLElement,
            options: Record<string, string | number>,
          ) => void;
        };
      };
    };
  }
}
export function GoogleButton(props: Props) {
  const element = useRef<HTMLDivElement>(null);
  const callbacks = useRef(props);
  callbacks.current = props;
  useEffect(() => {
    const script = document.createElement("script");
    function fail() {
      callbacks.current.error(
        "Google ile giriş yüklenemedi. E-posta ile devam edebilirsin.",
      );
    }
    function render() {
      const id = window.google?.accounts.id;
      if (!id || !element.current) return fail();
      id.initialize({
        client_id: import.meta.env.VITE_GOOGLE_CLIENT_ID,
        callback: async ({ credential }) => {
          const { busy, start, error } = callbacks.current;
          busy(true);
          try {
            start(
              await api<Session>("/api/auth/google", "POST", { credential }),
            );
          } catch (e) {
            error(
              e instanceof TypeError
                ? "Sunucuya ulaşılamadı."
                : (e as Error).message,
            );
          } finally {
            busy(false);
          }
        },
      });
      id.renderButton(element.current, {
        theme: "outline",
        size: "large",
        text: "continue_with",
        locale: "tr",
        width: Math.min(element.current.clientWidth, 400),
      });
    }
    if (window.google) render();
    else {
      script.src = "https://accounts.google.com/gsi/client";
      script.async = true;
      script.onload = render;
      script.onerror = fail;
      document.head.append(script);
    }
    return () => script.remove();
  }, []);
  return (
    <>
      <div ref={element} aria-label="Google ile devam et" />
      <div className="divider">veya e-posta ile</div>
    </>
  );
}
