import { Planner } from "./Planner";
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
import { GoogleButton } from "./GoogleButton";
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
const modes = {
  login: [
    "Tekrar hoş geldin",
    "Görevlerine kaldığın yerden devam et.",
    "Giriş yap",
  ],
  register: [
    "Hesap oluştur",
    "E-postana bir doğrulama bağlantısı göndereceğiz.",
    "Kayıt ol",
  ],
  "verify-email": [
    "E-postanı doğrula",
    "Hesabını etkinleştirmek için bağlantını onayla.",
    "E-postamı doğrula",
  ],
  "resend-verification": [
    "Doğrulama bağlantısı",
    "Kayıt olduğun adresi gir. Son gönderilen bağlantı geçerlidir.",
    "Doğrulama mailini tekrar gönder",
  ],
  "forgot-password": [
    "Şifremi unuttum",
    "Şifreni yenilemek için e-posta adresini gir.",
    "Bağlantı gönder",
  ],
  "reset-password": [
    "Şifre sıfırla",
    "Hesabın için yeni bir şifre belirle.",
    "Şifreyi sıfırla",
  ],
};
type Mode = keyof typeof modes;
const route = location.pathname.slice(1);
const token = new URLSearchParams(location.search).get("token");
if (token) history.replaceState(null, "", location.pathname);
export function Login({ enter }: { enter: () => void }) {
  const mode: Mode = Object.hasOwn(modes, route) ? (route as Mode) : "login";
  const [title, description, label] = modes[mode];
  const [show, setShow] = useState(false),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [notice, setNotice] = useState("");
  const account = mode === "login" || mode === "register";
  const password = account || mode === "reset-password";
  const link = mode === "reset-password" || mode === "verify-email";
  function start(result: { access_token: string; email: string }) {
    sessionStorage.setItem("token", result.access_token);
    sessionStorage.setItem("email", result.email);
    history.replaceState(null, "", "/");
    enter();
  }
  return (
    <main className="login">
      <section className="story">
        <Logo />
        <div>
          <h2>
            Planın net,
            <br />
            <em>zihnin rahat.</em>
          </h2>
          <p>
            Görevlerini tek yerde topla. Gemini ile büyük işleri küçük adımlara
            ayır.
          </p>
          <Planner />
        </div>
      </section>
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
              if (link && !token)
                throw new Error("Bağlantı eksik. Yeni bir bağlantı iste.");
              const result = await api<{
                access_token: string;
                email: string;
                message: string;
              }>("/api/auth/" + mode, "POST", link ? { ...data, token } : data);
              if (mode === "login") start(result);
              else {
                if (link) sessionStorage.clear();
                setNotice(
                  mode === "register"
                    ? "Kayıt tamamlandı. E-postana gelen bağlantıyla hesabını doğrula."
                    : result.message,
                );
              }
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
          <h1>{title}</h1>
          {notice ? (
            <div role="status">
              <p>{notice}</p>
              <a className="primary" href="/">
                Girişe dön
              </a>
            </div>
          ) : (
            <>
              <p>{description}</p>
              {account && import.meta.env.VITE_GOOGLE_CLIENT_ID && (
                <GoogleButton start={start} error={setError} busy={setBusy} />
              )}
              {!link && (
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
              )}
              {password && (
                <label>
                  {mode === "reset-password" ? "Yeni şifre" : "Şifre"}
                  <div className="field">
                    <LockKeyhole />
                    <input
                      name="password"
                      type={show ? "text" : "password"}
                      placeholder={
                        mode === "login" ? "Şifreni gir" : "En az 8 karakter"
                      }
                      minLength={8}
                      maxLength={72}
                      autoComplete={
                        mode === "login" ? "current-password" : "new-password"
                      }
                      required
                    />
                    <button
                      type="button"
                      aria-label={show ? "Şifreyi gizle" : "Şifreyi göster"}
                      onClick={() => setShow(!show)}
                    >
                      {show ? <EyeOff /> : <Eye />}
                    </button>
                  </div>
                </label>
              )}
              {mode === "login" && (
                <a className="forgot" href="/forgot-password">
                  Şifremi unuttum
                </a>
              )}
              {error && <div role="alert">{error}</div>}
              <button className="primary" disabled={busy}>
                {busy ? "Bekle…" : label}
                <ArrowRight />
              </button>
            </>
          )}
          <footer>
            {!notice &&
              (mode === "login" ? (
                <>
                  Hesabın yok mu? <a href="/register">Kayıt ol</a>
                </>
              ) : (
                <a href="/">Girişe dön</a>
              ))}
            {(account || mode === "verify-email") && (
              <a className="resend" href="/resend-verification">
                Doğrulama mailini tekrar gönder
              </a>
            )}
            {mode === "reset-password" && !notice && (
              <a className="resend" href="/forgot-password">
                Yeni bağlantı iste
              </a>
            )}
          </footer>
        </form>
      </div>
    </main>
  );
}
