import { useState } from "react";
import {
  ArrowRight,
  Eye,
  EyeOff,
  Mail,
  LockKeyhole,
  Check,
  Sparkle,
} from "lucide-react";
import { api } from "./api";

export function Logo() {
  return (
    <div className="brand">
      <span>
        <Check strokeWidth={3.5} />
        <Sparkle size={14} fill="currentColor" />
      </span>
      TaskMind
    </div>
  );
}
export function Login({ enter }: { enter: () => void }) {
  const [signup, setSignup] = useState(false),
    [show, setShow] = useState(false),
    [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  return (
    <main className="login">
      <div className="auth">
        <Logo />
        <form
          className="card"
          onSubmit={async (e) => {
            e.preventDefault();
            setBusy(true);
            setError("");
            const data = Object.fromEntries(new FormData(e.currentTarget));
            try {
              if (signup) await api("/auth/register", "POST", data);
              const result = await api<{ access_token: string }>(
                "/auth/login",
                "POST",
                data,
              );
              sessionStorage.setItem("token", result.access_token);
              sessionStorage.setItem("email", String(data.email));
              enter();
            } catch (err) {
              setError(
                err instanceof TypeError
                  ? "Sunucuya bağlanılamadı."
                  : (err as Error).message,
              );
            } finally {
              setBusy(false);
            }
          }}
        >
          <h1>{signup ? "Hesap oluştur" : "Tekrar hoş geldin"}</h1>
          <p>
            {signup
              ? "Panolarını oluşturmaya başlamak için kaydol."
              : "Görevlerine kaldığın yerden devam et."}
          </p>
          <label>
            E-posta adresi
            <div className="field">
              <Mail />
              <input
                type="email"
                name="email"
                placeholder="ornek@mail.com"
                autoComplete="email"
                required
              />
            </div>
          </label>
          <label>
            Parola
            <div className="field">
              <LockKeyhole />
              <input
                name="password"
                type={show ? "text" : "password"}
                placeholder={signup ? "En az 8 karakter" : "Parolanı gir"}
                minLength={8}
                maxLength={72}
                autoComplete={signup ? "new-password" : "current-password"}
                required
              />
              <button
                type="button"
                aria-label={show ? "Parolayı gizle" : "Parolayı göster"}
                onClick={() => setShow(!show)}
              >
                {show ? <EyeOff /> : <Eye />}
              </button>
            </div>
          </label>
          {error && <div role="alert">{error}</div>}
          <button className="primary" disabled={busy}>
            {busy ? "Bekle…" : signup ? "Kayıt ol" : "Giriş yap"}
            <ArrowRight />
          </button>
          <footer>
            {signup ? "Zaten hesabın var mı?" : "Hesabın yok mu?"}{" "}
            <button
              disabled={busy}
              type="button"
              onClick={() => {
                setSignup(!signup);
                setError("");
              }}
            >
              {signup ? "Giriş yap" : "Kayıt ol"}
            </button>
          </footer>
        </form>
      </div>
    </main>
  );
}
