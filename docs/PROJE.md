=== ORTAK KURALLAR ===
- Stack: Python 3.12, FastAPI, SQLAlchemy 2.x, SQLite, Pydantic v2, pydantic-settings; React + TypeScript + Vite; pytest, pytest-cov, ruff, pip-audit.
- Mimari: router → service → repository. Router sadece HTTP, iş mantığı service'te, DB erişimi repository'de. Bağımlılıklar Depends ile.
- Klasörler: backend/app/{api,services,repositories,models,schemas,core,ai}, backend/tests/{unit,integration}, frontend/.
- Her iş ayrı branch; küçük Conventional Commits (PR başına en az 3-4); gh CLI ile gerçek PR; testler ve lint geçmeden PR açma; merge commit ile birleştir.
- main'e doğrudan commit yok. Git geçmişini ve tarihleri sahteleme.
- Test sayısı, coverage, PR veya merge durumu uydurma. Çalıştırmadığın şeye "çalıştı" deme.
- .env ve anahtarları asla commit'leme veya gösterme.
- Terminal, git veya gh kullanamıyorsan bunu ilk mesajda söyle ve dur.

=== SÖZLEŞME ===
Veri modeli:
- User(id, email unique, hashed_password nullable, is_verified default False, google_sub nullable unique, token_version default 0, created_at)
- AuthToken(id, user_id, token_hash, purpose: verify_email|reset_password, expires_at, used_at nullable, created_at)
- Board(id, name, owner_id)
- TaskList(id, name, board_id, position)
- Task(id, title, description, due_date nullable, priority: low|medium|high, status: todo|done, list_id, parent_task_id nullable, created_at)

API:
- GET /api/health
- POST /api/auth/register {email, password}
- POST /api/auth/login {email, password} -> {access_token, token_type}
- GET /api/auth/me -> {id, email, is_verified}
- POST /api/auth/verify-email {token}
- POST /api/auth/resend-verification {email}
- POST /api/auth/forgot-password {email}
- POST /api/auth/reset-password {token, new_password}
- POST /api/auth/google {id_token} -> {access_token, token_type}
- GET, POST /api/boards ; GET, PATCH, DELETE /api/boards/{id}
- GET, POST /api/boards/{id}/lists ; PATCH, DELETE /api/lists/{id}
- GET, POST /api/lists/{id}/tasks ; PATCH, DELETE /api/tasks/{id}
- POST /api/ai/parse-task {list_id, text} -> oluşturulan görev
- POST /api/ai/tasks/{id}/subtasks -> oluşturulan alt görevler

Doğrulanmamış kullanıcı giriş yapabilir; board, list, task ve AI endpoint'leri 403 {"detail":"email_not_verified"} döner.

.env: DATABASE_URL, JWT_SECRET, ACCESS_TOKEN_EXPIRE_MINUTES, GEMINI_API_KEY, GEMINI_MODEL, CORS_ORIGIN, SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASSWORD, MAIL_FROM, FRONTEND_URL, GOOGLE_CLIENT_ID, VITE_GOOGLE_CLIENT_ID, VITE_API_URL

## Ofis arayüzü için geriye uyumlu ekler

- Board, TaskList ve Task için isteğe bağlı due_time (HH:MM), contact_email ve cover_image (yerel kapak yolu veya en fazla 900000 karakterlik JPEG veri adresi).
- Board ve TaskList için description ve due_date, Task için location ve assignee.
- POST /api/boards/templates/office doğrulanmış kullanıcı için ayrı bir örnek pano oluşturur. Mevcut panolara dokunmaz.
- Ders sürümünde Google girişi korunur. Posta kutusu ve takvim entegrasyonu yoktur. Eski yerel kapak yolları için API uyumluluğu korunur. Arayüz yalnızca kullanıcının yüklediği JPEG verilerini gösterir.
