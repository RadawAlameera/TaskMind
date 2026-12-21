# TaskMind

TaskMind, ders ve proje işlerini panolar, listeler ve görevler halinde düzenleyen bir web uygulamasıdır. Kullanıcı hesabına giriş yaptıktan sonra panolarını seçebilir, görevleri taşıyabilir, öncelik ve tarih belirleyebilir. Gemini, serbest metinden görev çıkarır ve büyük görevleri adımlara ayırır.

## Mimari

```mermaid
flowchart LR
  UI[React + TypeScript] -->|HTTP ve JWT| R[FastAPI router]
  R --> S[Servis]
  S --> D[Repository]
  D -->|SQLAlchemy 2| DB[(SQLite)]
  S --> A[Gemini istemcisi]
  A -->|Şemalı JSON| G[Google Gemini]
```

- `backend/app/api` HTTP yollarını, istek ve yanıt tiplerini tanımlar. FastAPI `Depends` her istek için oturumu ve servisleri sağlar.
- `services/workspace.py` görevden listeye, listeden panoya giderek sahipliği denetler. Aynı kontrol okuma, değiştirme ve silme için kullanılır. Görev başka listeye taşındığında alt görevleri de taşınır.
- `repositories/store.py` ORM sorgularını ve kaydetme işlemlerini toplar. SQLite tek dosyalı olduğu için sınıf demosunda ayrı bir veritabanı sunucusu gerektirmez. Tablolar başlangıçta oluşturulur. Şema geçiş sistemi yoktur.
- `models` kalıcı alanları, `schemas` Pydantic v2 ile kabul edilen verileri tanımlar. User → Board → TaskList → Task zincirinde bir görev en fazla bir düzey alt görev taşır. Alt görev aynı tabloda `parent_task_id` ile ana göreve bağlanır.
- `frontend/src/api.ts` istekleri gönderir. `Login.tsx` oturumu, `main.tsx` pano ve düzenleme ekranlarını yönetir. React, Vite, TypeScript ve sade CSS kullanılır. Değişiklikten sonra pano API’den yeniden yüklenir.

## Kurulum

Python 3.12 ve Node.js 24 ile aşağıdaki PowerShell komutlarını proje kökünde çalıştır. Yeni bir kopyada önce yerel ayar dosyasını oluştur. Bu komut mevcut dosyanın üzerine yazmaz.

```powershell
if (!(Test-Path .env)) {
  py -3.12 -c "from pathlib import Path; import secrets; Path('.env').write_text(Path('.env.example').read_text().replace('JWT_SECRET=', 'JWT_SECRET='+secrets.token_hex(32)))"
}
```

Docker kullanırken Python kurulu değilse `.env.example` dosyasını `.env` adıyla kopyala ve JWT_SECRET için parola yöneticisiyle en az 32 karakterlik rastgele bir değer üret. Gemini ayarları aşağıda açıklanmıştır.

### Yerel çalıştırma

İlk terminalde API’yi başlat.

```powershell
py -3.12 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r backend/requirements.txt
Set-Location backend
..\.venv\Scripts\python.exe -m uvicorn app.main:app --reload --port 8000
```

Bu bilgisayarda hazır gelen sanal ortamı kullanıyorsan ilk iki satırı atla. İkinci terminalde proje kökünden arayüzü çalıştır.

```powershell
Set-Location frontend
npm ci
npm run dev -- --strictPort
```

[Uygulamayı aç](http://localhost:5173) ve **Kayıt ol** seçeneğiyle bir hesap oluştur. [API belgeleri](http://localhost:8000/docs) ve [sağlık kontrolü](http://localhost:8000/health) ayrı sekmede açılabilir. Yerel veriler proje kökündeki `taskmind.db` dosyasına yazılır.

### Docker Compose

Yerel sunucuları kapat ve proje kökünde çalıştır.

```sh
docker compose up --build
```

Nginx arayüzü 5173, Uvicorn API’yi 8000 portunda sunar. SQLite dosyası `storage` biriminde saklanır. Bu birim yerel çalışma dosyasından ayrıdır. `docker compose down` ile durdurabilirsin. Ortam değişikliklerinden sonra `docker compose up -d --force-recreate` kullan.

## Test ve kalite

Proje kökünden çalıştır.

```powershell
Set-Location backend
..\.venv\Scripts\python.exe -m ruff check .
..\.venv\Scripts\python.exe -m pytest tests -q --cov=app --cov-report=term-missing
..\.venv\Scripts\python.exe -m pip_audit
Set-Location ../frontend
npm run lint
npm run build
```

pytest ve HTTPX TestClient, her test için bellekte SQLite kullanır. Birim testleri geçersiz başlık, tarih ve önceliği denetler. Entegrasyon testleri kayıt, JWT, sahiplik, CRUD, Gemini yanıtı ve kota davranışını sınar. Frontend kontrolü TypeScript ve Prettier çalıştırır. Kapsam yüzdesi yalnızca Python uygulamasına aittir.

## Yapay zekâ kullanımı

### Geliştirme aracı

Bu çalışmada OpenAI Codex gereksinimleri aşamalara ayırdı, kodu ve testleri yazdı, terminalde testleri çalıştırdı ve tarayıcıda kayıt ile görev akışını denedi. Claude Code kullanılmadı. Sunuma hazırlanırken bir isteği tarayıcıdan başlayarak router, servis ve repository boyunca izlemek faydalıdır.

### Ürün içi Gemini

Proje kökündeki `.env` dosyasında GEMINI_API_KEY ve hesabında erişebildiğin GEMINI_MODEL değerlerini ayarla, ardından API sürecini yeniden başlat. pydantic-settings başlangıçta bu değerleri okur. Anahtar olmadan manuel görev işlemleri çalışır.

1. Bir pano ve liste oluştur. Üst kutuya “Cuma’ya kadar sunumu hazırla, acil” yaz, hedef listeyi seç ve **Gemini ile ekle** düğmesine bas. `POST /ai/lists/{key}/tasks` Türkiye tarihini kullanarak başlık, tarih ve öncelik ister. Tarih belirtilmezse boş kalabilir.
2. **Alt görevlere böl** düğmesi `POST /ai/tasks/{key}/split` üzerinden başlık ve açıklamanın ilk 500 karakterini Google’a gönderir. Üç ila altı adım tek işlemde kaydedilir. Mevcut alt görevler varken yeniden bölme engellenir.

Gemini’ye göndereceğin metinde hassas bilgi kullanma. Model tarih veya önceliği yanlış yorumlarsa görev başlığına tıklayarak düzenle. Testler gerçek Gemini çağrısı yapmaz.

## Güvenlik ve sınırlamalar

- Parolalar 8 karakterden kısa veya UTF-8 olarak 72 bayttan uzun olamaz. Passlib bcrypt özeti saklanır. PyJWT ile imzalanan erişim belirteci sekmenin sessionStorage alanında tutulur ve sekiz saatte sona erer. Çıkış yerel belirteci temizler.
- Başka kullanıcının kaydı 404 döndürür. Pydantic girdi alanlarını doğrular. Hata yanıtı parola veya model çıktısını yansıtmaz. CORS yalnızca FRONTEND_ORIGIN adresine açıktır.
- Prompt injection riskini azaltmak için sistem talimatı veriden ayrılır. En fazla 500 karakterlik girdi JSON olarak kodlanır, açı parantezleri kaçış dizilerine çevrilir ve veri etiketlerine alınır. google-genai için JSON şeması belirlenir. Pydantic doğrulaması başarısız olursa 502 döner ve kayıt yapılmaz. Çıktı kod olarak çalıştırılmaz.
- İki AI işlemi kullanıcı başına 60 saniyede 10 istek sınırını paylaşır. Sayaç sunucu belleğindedir, yeniden başlatınca sıfırlanır. Çoklu süreç için paylaşılan sayaç gerekir.
- `.env`, SQLite ve bağımlılık klasörlerini paylaşma. Kaynak teslimi için `git archive --format=zip HEAD -o ../TaskMind.zip` kullan.

## SonarCloud ve GitHub Actions

CI iş akışı Ruff, pytest-cov, pip-audit, frontend kontrolü ve derleme ile Docker imajlarının derlenmesini içerir. SonarCloud’a depoyu bağla. GitHub Settings → Secrets and variables → Actions altında SONAR_TOKEN değerini secret, SONAR_PROJECT_KEY ve SONAR_ORGANIZATION değerlerini repository variable olarak ekle. İki değişken tanımlanmadan analiz işi atlanır. CI tabanlı analiz için SonarCloud otomatik analizini kapat.

**Rapor alanı** — İlk analiz tamamlanınca burada proje bağlantısını, kalite kapısı sonucunu ve gerçek ekran görüntüsünü paylaş.

## Karşılaşılan zorluklar

- Windows geçici klasör izinleri dosya tabanlı testi engelledi. Test bağlantısı StaticPool ile iş parçacıkları arasında paylaşılınca bellekteki SQLite tabloları TestClient içinden de erişilebilir oldu.
- Aynı adlı iki test modülü pytest toplamasında çakıştı. Şema testlerinin adı `test_validation.py` olarak değiştirildi.
- Bir görevin başka panoya taşınması sahiplik sınırını aşabilirdi. Servis kaynak ve hedef listelerin aynı panoya ait olduğunu doğrular.
- GitHub CLI oturumu ve uzak depo bulunmadığından aşamalar yerel dallarda birleştirildi. Uzak CI ve SonarCloud sonuçları henüz doğrulanmadı.
