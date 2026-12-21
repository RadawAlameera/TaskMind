import { createRoot } from "react-dom/client";
import { useState, useEffect } from "react";
import {
  Plus,
  LogOut,
  PanelsTopLeft,
  Pencil,
  Trash2,
  Sparkles,
  X,
  Menu,
  LoaderCircle,
  Columns3,
} from "lucide-react";
import "@fontsource-variable/inter";
import "./style.css";
import { api, type Task, type Board, type Column } from "./api";
import { Due } from "./Due";
import { Login, Logo } from "./Login";

type Detail = Board & { lists: Column[] };
type Dialog = {
  title: string;
  path: string;
  name?: string;
  position?: number;
  list?: number;
  task?: Task;
  remove?: boolean;
};
const levels: Record<string, string> = {
  low: "Düşük",
  medium: "Orta",
  high: "Yüksek",
};

function App() {
  const [menu, setMenu] = useState(false);
  const [thinking, setThinking] = useState(false);
  const [active, setActive] = useState(
    location.pathname === "/" && !!sessionStorage.getItem("token"),
  );
  const [boards, setBoards] = useState<Board[]>([]),
    [board, setBoard] = useState<Detail>();
  const [dialog, open] = useState<Dialog>(),
    [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  async function run(action: () => Promise<void>) {
    setError("");
    setBusy(true);
    try {
      await action();
    } catch (e) {
      setError(
        e instanceof TypeError ? "Sunucuya ulaşılamadı." : (e as Error).message,
      );
    } finally {
      setBusy(false);
      setThinking(false);
    }
  }
  async function refresh(id?: number) {
    const items = await api<Board[]>("/boards");
    setBoards(items);
    const current = items.find((b) => b.id === id) || items[0];
    setBoard(current ? await api<Detail>("/boards/" + current.id) : undefined);
  }
  useEffect(() => {
    if (active) void run(() => refresh());
  }, [active]);
  if (!active) return <Login enter={() => setActive(true)} />;
  function save(path: string, method: string, data?: unknown) {
    if (path.startsWith("/ai/")) setThinking(true);
    void run(async () => {
      const result = await api<Board>(path, method, data);
      open(undefined);
      await refresh(path === "/boards" ? result.id : board?.id);
    });
  }
  function toggle(t: Task) {
    const { title, priority, description, due_date, list_id } = t;
    save("/tasks/" + t.id, "PUT", {
      title,
      priority,
      description,
      due_date,
      list_id,
      status: t.status === "done" ? "todo" : "done",
    });
  }
  function actions(path: string, item: Board, position?: number) {
    return (
      <>
        <button
          aria-label={item.name + " adını düzenle"}
          onClick={() =>
            open({ title: "Adı düzenle", name: item.name, path, position })
          }
        >
          <Pencil />
        </button>
        <button
          aria-label={item.name + " sil"}
          onClick={() => open({ title: item.name, path, remove: true })}
        >
          <Trash2 />
        </button>
      </>
    );
  }
  function taskRow(t: Task, children: Task[] = []): React.ReactNode {
    const path = "/tasks/" + t.id;
    return (
      <article
        key={t.id}
        className={
          (t.parent_task_id ? "child " : "") +
          (t.status === "done" ? "completed" : "")
        }
      >
        <div className="row">
          <input
            type="checkbox"
            aria-label={t.title + " tamamlandı"}
            checked={t.status === "done"}
            onChange={() => toggle(t)}
          />
          <button
            className={"grow " + t.status}
            onClick={() =>
              open({ title: "Görevi düzenle", path, list: t.list_id, task: t })
            }
          >
            {t.title}
          </button>
          <button
            aria-label={t.title + " görevini sil"}
            onClick={() => open({ title: t.title, path, remove: true })}
          >
            <Trash2 />
          </button>
        </div>
        {!t.parent_task_id && (
          <>
            {t.description && <p>{t.description}</p>}
            <div className="row meta">
              <span className={t.priority}>{levels[t.priority]}</span>
              {t.due_date && (
                <Due date={t.due_date} done={t.status === "done"} />
              )}
            </div>
            {children.length ? (
              children.map((child) => taskRow(child))
            ) : (
              <button
                className="ai"
                onClick={() => save("/ai" + path + "/split", "POST")}
              >
                <Sparkles />
                Alt görevlere böl
              </button>
            )}
          </>
        )}
      </article>
    );
  }
  const t = dialog?.task;
  const toast = error && (
    <div className="toast" role="alert">
      {error}
      <button
        type="button"
        aria-label="Uyarıyı kapat"
        onClick={() => setError("")}
      >
        <X />
      </button>
    </div>
  );
  const addList = () =>
    board &&
    open({
      title: "Yeni liste",
      path: "/boards/" + board.id + "/lists",
      position: board.lists.length,
    });
  return (
    <div className="workspace" aria-busy={busy}>
      <div className="mobile">
        <Logo />
        <button
          aria-expanded={menu}
          aria-label="Pano menüsü"
          onClick={() => setMenu(!menu)}
        >
          {menu ? <X /> : <Menu />}
        </button>
      </div>
      <aside className={menu ? "visible" : ""}>
        <Logo />
        <div className="row">
          <strong className="grow">Panolarım</strong>
          <button
            aria-label="Yeni pano"
            onClick={() => open({ title: "Yeni pano", path: "/boards" })}
          >
            <Plus />
          </button>
        </div>
        <nav>
          {boards.map((b) => (
            <button
              className={board?.id === b.id ? "selected" : ""}
              key={b.id}
              onClick={() => {
                setMenu(false);
                run(() => refresh(b.id));
              }}
            >
              <PanelsTopLeft />
              {b.name}
            </button>
          ))}
        </nav>
        <div className="row account">
          <span className="grow">{sessionStorage.getItem("email")}</span>
          <button
            aria-label="Çıkış yap"
            title="Çıkış yap"
            onClick={() => {
              sessionStorage.clear();
              location.reload();
            }}
          >
            <LogOut />
          </button>
        </div>
      </aside>
      <main className="panel">
        {board ? (
          <>
            <header className="row">
              <h1>{board.name}</h1>
              {actions("/boards/" + board.id, board)}
              <div className="grow" />
              <button className="primary" onClick={addList}>
                <Plus />
                Liste ekle
              </button>
            </header>
            {board.lists.length ? (
              <>
                <form
                  className="quick row"
                  key={board.id}
                  onSubmit={(e) => {
                    e.preventDefault();
                    setThinking(true);
                    const form = e.currentTarget;
                    const data = new FormData(form);
                    run(async () => {
                      await api(
                        "/ai/lists/" + data.get("list") + "/tasks",
                        "POST",
                        { text: data.get("text") },
                      );
                      form.reset();
                      await refresh(board.id);
                    });
                  }}
                >
                  <Sparkles />
                  <input
                    className="grow"
                    name="text"
                    aria-label="Gemini görev metni"
                    placeholder="Cuma’ya kadar sunumu hazırla, acil"
                    maxLength={500}
                    required
                  />
                  <select name="list" aria-label="Hedef liste">
                    {board.lists.map((l) => (
                      <option value={l.id} key={l.id}>
                        {l.name}
                      </option>
                    ))}
                  </select>
                  <button className="ai" disabled={busy}>
                    {thinking ? (
                      <>
                        <LoaderCircle className="spin" />
                        Hazırlanıyor
                      </>
                    ) : (
                      "Gemini ile ekle"
                    )}
                  </button>
                </form>
                <section>
                  {board.lists.map((l) => (
                    <div className="column" key={l.id}>
                      <div className="row">
                        <strong className="grow">
                          {l.name}{" "}
                          <small>
                            {l.tasks.filter((t) => !t.parent_task_id).length}
                          </small>
                        </strong>
                        {actions("/lists/" + l.id, l, l.position)}
                      </div>
                      {!l.tasks.length && (
                        <p className="hint">
                          İlk görevini ekle veya Gemini’ye ne yapacağını yaz.
                        </p>
                      )}
                      {l.tasks
                        .filter((t) => !t.parent_task_id)
                        .map((t) =>
                          taskRow(
                            t,
                            l.tasks.filter((c) => c.parent_task_id === t.id),
                          ),
                        )}
                      <button
                        onClick={() =>
                          open({
                            title: "Yeni görev",
                            path: "/lists/" + l.id + "/tasks",
                            list: l.id,
                          })
                        }
                      >
                        <Plus />
                        Görev ekle
                      </button>
                    </div>
                  ))}
                </section>
              </>
            ) : (
              <div className="empty">
                <Columns3 />
                <h2>İlk listeni ekle</h2>
                <p>Görevlerini gruplamak için bir liste oluştur.</p>
                <button className="primary" onClick={addList}>
                  <Plus />
                  Liste oluştur
                </button>
              </div>
            )}
          </>
        ) : (
          !busy && (
            <div className="empty">
              <PanelsTopLeft />
              <h1>İlk panonu oluştur</h1>
              <p>Bir ders veya proje için pano açarak başla.</p>
              <button
                className="primary"
                onClick={() => open({ title: "Yeni pano", path: "/boards" })}
              >
                <Plus />
                Pano oluştur
              </button>
            </div>
          )
        )}
      </main>
      {dialog && (
        <dialog
          className="shade"
          ref={(node) => {
            if (node && !node.open) node.showModal();
          }}
          onCancel={() => {
            setError("");
            open(undefined);
          }}
          aria-labelledby="modal-title"
        >
          <form
            className="card"

            onSubmit={(e) => {
              e.preventDefault();
              const data = Object.fromEntries(new FormData(e.currentTarget));
              if (dialog.remove) return save(dialog.path, "DELETE");
              if (!dialog.list)
                return save(dialog.path, dialog.name ? "PUT" : "POST", {
                  name: data.name,
                  position: dialog.position,
                });
              save(dialog.path, t ? "PUT" : "POST", {
                ...data,
                due_date: data.due_date || null,
                ...(t
                  ? {
                      list_id: Number(data.list_id || t.list_id),
                      status: t.status,
                    }
                  : {}),
              });
            }}
          >
            <div className="row">
              <h2 className="grow" id="modal-title">
                {dialog.title}
              </h2>
              <button
                type="button"
                aria-label="Kapat"
                onClick={() => {
                  open(undefined);
                  setError("");
                }}
              >
                <X />
              </button>
            </div>
            {dialog.remove ? (
              <p>
                Bu kayıt ve bağlı içerikler kalıcı olarak silinecek. Emin misin?
              </p>
            ) : dialog.list ? (
              <>
                <label>
                  Görev başlığı
                  <input
                    autoFocus
                    required
                    maxLength={200}
                    name="title"
                    defaultValue={t?.title}
                  />
                </label>
                <label>
                  Açıklama
                  <textarea
                    name="description"
                    maxLength={2000}
                    defaultValue={t?.description}
                  />
                </label>
                <label>
                  Son tarih
                  <input
                    type="date"
                    name="due_date"
                    defaultValue={t?.due_date || ""}
                  />
                </label>
                <label>
                  Öncelik
                  <select
                    name="priority"
                    defaultValue={t?.priority || "medium"}
                  >
                    {Object.entries(levels).map(([k, v]) => (
                      <option key={k} value={k}>
                        {v}
                      </option>
                    ))}
                  </select>
                </label>
                {t && !t.parent_task_id && (
                  <label>
                    Liste
                    <select name="list_id" defaultValue={t.list_id}>
                      {board?.lists.map((l) => (
                        <option value={l.id} key={l.id}>
                          {l.name}
                        </option>
                      ))}
                    </select>
                  </label>
                )}
              </>
            ) : (
              <label>
                Ad
                <input
                  autoFocus
                  required
                  maxLength={80}
                  name="name"
                  defaultValue={dialog.name}
                />
              </label>
            )}
            <button
              className={dialog.remove ? "primary danger" : "primary"}
              disabled={busy}
            >
              {busy ? "Bekle…" : dialog.remove ? "Sil" : "Kaydet"}
            </button>
          </form>
          {toast}
        </dialog>
      )}
      {!dialog && toast}
      {busy && !dialog && (
        <div className="loading" role="status">
          <LoaderCircle className="spin" />
          {thinking ? "Gemini hazırlıyor…" : "İşleniyor…"}
        </div>
      )}
    </div>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
