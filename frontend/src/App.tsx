import { useCallback, useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { api } from "./api/client";
import { AuthLayout } from "./components/AuthLayout";
import { AuthView, type AuthMode } from "./components/AuthView";
import { ResetPasswordView } from "./components/ResetPasswordView";
import { ToastContainer } from "./components/Toast";
import { VerifyEmailView } from "./components/VerifyEmailView";
import { WorkspaceView } from "./components/WorkspaceView";
import type { ToastItem, ToastType, User } from "./types";

function readLocation() {
  return {
    pathname: window.location.pathname,
    search: window.location.search,
  };
}

export default function App() {
  const [location, setLocation] = useState(readLocation);
  const [user, setUser] = useState<User | null>(null);
  const [authChecking, setAuthChecking] = useState(true);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const navigate = useCallback((to: string, replace = false) => {
    if (replace) {
      window.history.replaceState({}, "", to);
    } else {
      window.history.pushState({}, "", to);
    }
    setLocation(readLocation());
  }, []);

  useEffect(() => {
    const onPopState = () => setLocation(readLocation());
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  const pushToast = useCallback((type: ToastType, message: string) => {
    const id = crypto.randomUUID();
    setToasts((prev) => [...prev, { id, type, message }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  useEffect(() => {
    if (location.search.includes("token=")) {
      history.replaceState(null, "", location.pathname);
      sessionStorage.removeItem("token");
      setAuthChecking(false);
      return;
    }
    let active = true;
    api
      .me()
      .then((res) => {
        if (active) setUser(res.user);
      })
      .catch(() => {
        if (active) setUser(null);
      })
      .finally(() => {
        if (active) setAuthChecking(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleAuthenticated = useCallback(
    (authedUser: User) => {
      setUser(authedUser);
      pushToast("success", `Hoş geldiniz, ${authedUser.name}.`);
      navigate("/", true);
    },
    [navigate, pushToast],
  );

  const handleLogout = useCallback(async () => {
    try {
      await api.logout();
      setUser(null);
      pushToast("info", "Oturumunuz kapatıldı.");
      navigate("/login", true);
    } catch (err) {
      pushToast(
        "error",
        err instanceof Error ? err.message : "Çıkış yapılamadı.",
      );
    }
  }, [navigate, pushToast]);

  const queryParams = new URLSearchParams(location.search);
  const path = location.pathname;

  // Dedicated token pages are always accessible regardless of session state
  if (path === "/verify-email") {
    const token = queryParams.get("token") ?? "";
    return (
      <>
        <VerifyEmailView token={token} onGoToLogin={() => navigate("/login")} />
        <ToastContainer toasts={toasts} onDismiss={dismissToast} />
      </>
    );
  }

  if (path === "/reset-password") {
    const token = queryParams.get("token") ?? "";
    return (
      <>
        <ResetPasswordView
          token={token}
          onGoToLogin={() => navigate("/login")}
          onGoToForgot={() => navigate("/forgot-password")}
        />
        <ToastContainer toasts={toasts} onDismiss={dismissToast} />
      </>
    );
  }

  if (authChecking) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--tm-bg)] text-[var(--tm-text-secondary)]">
        <div className="flex items-center gap-2.5 text-sm font-medium">
          <Loader2
            className="w-5 h-5 animate-spin text-[var(--tm-accent)]"
            aria-hidden="true"
          />
          <span>TaskMind yükleniyor...</span>
        </div>
      </div>
    );
  }

  if (!user) {
    const initialMode: AuthMode =
      path === "/register"
        ? "register"
        : path === "/forgot-password"
          ? "forgot"
          : "login";

    return (
      <>
        <AuthView
          initialMode={initialMode}
          onModeChange={(next) => {
            const target =
              next === "register"
                ? "/register"
                : next === "forgot"
                  ? "/forgot-password"
                  : "/login";
            navigate(target, true);
          }}
          onAuthenticated={handleAuthenticated}
        />
        <ToastContainer toasts={toasts} onDismiss={dismissToast} />
      </>
    );
  }

  if (!user.emailVerified)
    return (
      <AuthLayout>
        <div className="rounded-xl bg-white p-8 shadow-xl">
          <h2 className="tm-display text-2xl">
            E-posta doğrulaması bekleniyor
          </h2>
          <p className="my-4">
            Panolarınıza erişmek için {user.email} adresine gönderilen
            bağlantıyı açın.
          </p>
          <button
            className="tm-btn-primary w-full"
            onClick={() => window.location.reload()}
          >
            Doğruladım, devam et
          </button>
          <button
            className="tm-btn-secondary w-full my-3"
            onClick={async () => {
              try {
                pushToast(
                  "info",
                  (await api.resendVerification(user.email)).message,
                );
              } catch {
                pushToast("error", "İstek gönderilemedi.");
              }
            }}
          >
            Doğrulama mailini tekrar gönder
          </button>
          <button onClick={handleLogout}>Çıkış yap</button>
        </div>
        <ToastContainer toasts={toasts} onDismiss={dismissToast} />
      </AuthLayout>
    );
  const boardMatch = /^\/boards\/([^/]+)$/.exec(path);
  const selectedBoardId = boardMatch ? decodeURIComponent(boardMatch[1]) : null;

  return (
    <>
      <WorkspaceView
        user={user}
        selectedBoardId={selectedBoardId}
        onSelectBoard={(boardId) => {
          if (boardId) {
            navigate(`/boards/${encodeURIComponent(boardId)}`, true);
          } else {
            navigate("/", true);
          }
        }}
        onLogout={handleLogout}
        onToast={pushToast}
      />
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </>
  );
}
