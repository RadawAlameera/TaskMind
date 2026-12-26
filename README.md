# TaskMind - Yapay Zeka Destekli Görev Yöneticisi

[Kurulum](#kurulum-ve-çalıştırma) · [Testler](#testler) · [GitHub Actions](https://github.com/RadawAlameera/TaskMind/actions/workflows/ci.yml) · [Birleştirilen PR’lar](https://github.com/RadawAlameera/TaskMind/pulls?q=is%3Apr+is%3Amerged) · [Commit geçmişi](https://github.com/RadawAlameera/TaskMind/commits/main/)

[Yapay zekâ kullanım günlüğü](docs/ai-usage-log.md) · [Mimari karar kayıtları](docs/adr/README.md) · [Doğrulama notları](docs/dogrulama.md)

## Proje Hakkında

TaskMind, işleri panolar, listeler ve görevler üzerinden düzenleyen bir web uygulamasıdır. İskenderun Teknik Üniversitesi **Yapay Zeka Destekli Yazılım Geliştirme** dersi için dönem projesi olarak geliştirildi.

## Projenin Amacı

Görev eklerken başlık, tarih ve önceliği tek tek doldurma ihtiyacını azaltmak. Örneğin “Cuma’ya kadar sunumu hazırla, acil” cümlesinden Gemini bir başlık, bitiş tarihi ve öncelik çıkarır. Kullanıcı isterse büyük bir görevi alt görevlere bölebilir. Gemini yapılandırılmadığında görevler form üzerinden eklenebilir.

## Kullanılan Teknolojiler

| Katman | Teknoloji |
|---|---|
| Backend | Python 3.12, FastAPI, SQLAlchemy 2.x, Pydantic v2 |
| Veritabanı | SQLite |
| Kimlik doğrulama | JWT, bcrypt |
| Yapay zeka | Google Gemini API (`google-genai`) |
| Frontend | React, TypeScript, Vite |
| Test | pytest, pytest-cov, httpx |
| Kalite ve CI | GitHub Actions, SonarCloud iş akışı, Ruff, pip-audit |
| Dağıtım | Docker, docker-compose |

## Kullanılan diller ve kod dağılımı

[GitHub’ın dil istatistikleri](https://api.github.com/repos/RadawAlameera/TaskMind/languages) [6c86bbb](https://github.com/RadawAlameera/TaskMind/tree/6c86bbb) sürümünde toplam **248.241 bayt** kod gösteriyor. Her dilin payı, o dildeki kodun bayt cinsinden boyutunun toplama bölünmesiyle hesaplandı.

| Dil | Kullanım alanı | Boyut (bayt) | Kod payı |
| --- | --- | ---: | ---: |
| TypeScript | React arayüzü ve API istemcisi | 165.270 | **%66,6** |
| Python | FastAPI, veritabanı işlemleri ve Gemini entegrasyonu | 61.835 | **%24,9** |
| CSS | Pano düzeni ve görsel stiller | 19.868 | **%8,0** |
| HTML | Web uygulamasının giriş sayfası | 782 | **%0,3** |
| Dockerfile | Frontend ve backend imajlarının oluşturulması | 486 | **%0,2** |

## Özellikler

- **Pano ve Ayrıntılar** görünümlerinde listeler oluşturma, görev ekleme, düzenleme, taşıma, tamamlama ve silme
- Görevleri başlığa, sorumlu kişiye veya konuma göre arama ve tamamlanma durumu ile önceliğe göre filtreleme
- Öncelik, tarih ve saat belirleme, yaklaşan işleri ve geciken görevleri görme
- Gemini yapılandırıldığında doğal dilden görev ekleme ve bir görev için 3–6 alt görev oluşturma
- Kayıt, e-posta doğrulama, giriş, şifre sıfırlama ve JWT ile korunan kullanıcıya özel panolar

**Hızlı deneme** için doğrulanmış hesapla giriş yapıp **Ofis şablonunu kullan** seçeneğine tıkla. Bu işlem dört liste ve 11 örnek görevle ayrı bir pano oluşturur. Mevcut panolar korunur.

## Mimari

İstekler **router → service → repository** sırasıyla işlenir. FastAPI bağımlılıkları `Depends` ile sağlar.

```mermaid
flowchart LR
  UI[React + TypeScript] -->|HTTP ve JWT| R[FastAPI router]
  R --> S[Servis]
  S --> D[Repository]
  D -->|SQLAlchemy 2| DB[(SQLite)]
  S --> A[Gemini istemcisi]
  A -->|Şemalı JSON| G[Google Gemini]
  UI -->|İsteğe bağlı giriş| GIS[Google Identity Services]
  GIS -->|ID token| UI
  S -->|İmza ve kimlik kontrolü| V[google-auth]
  S -->|Arka plan görevi| E[EmailService]
  E --> M[SMTP veya yerel posta kutusu]
```

| Katman | Sorumluluk |
|---|---|
| `api/` (router) | HTTP isteğini alır, şemayla doğrular, cevabı döndürür. İş mantığı içermez. |
| `services/` | İş kuralları, yetki kontrolü, yapay zeka çağrılarının yönetimi |
| `repositories/` | Veritabanı erişimi, SQLAlchemy sorguları |
| `models/` ve `schemas/` | Tablo modelleri ve Pydantic girdi/çıktı şemaları |
| `ai/` | Gemini istemcisi ve prompt şablonları |
| `core/` | Ayarlar, güvenlik (JWT, hash), bağımlılıklar |

**Neden bu mimari?** Bir görev güncellendiğinde API, isteğin biçimini doğrular. Servis, kullanıcının görevin bağlı olduğu panoya erişimini kontrol eder. Repository, değişikliği SQLite’a kaydeder. Bu ayrım sayesinde sahiplik kontrollerini ve Gemini yanıtlarını ayrı ayrı test edebiliriz.

## Kurulum ve Çalıştırma

Python 3.12 ve Node.js 24 ile aşağıdaki PowerShell komutlarını proje kökünde çalıştır. Yeni bir kopyada önce yerel ayar dosyasını oluştur. Bu komut mevcut dosyanın üzerine yazmaz.

```powershell
if (!(Test-Path .env)) {
  py -3.12 -c "from pathlib import Path; import secrets; Path('.env').write_text(Path('.env.example').read_text().replace('JWT_SECRET=', 'JWT_SECRET='+secrets.token_hex(32)))"
}
```

Docker kullanırken Python kurulu değilse `.env.example` dosyasını `.env` adıyla kopyala ve JWT_SECRET için parola yöneticisiyle en az 32 karakterlik rastgele bir değer üret. Gemini için `GEMINI_API_KEY` ve `GEMINI_MODEL` değerlerini sunucuda tanımla. Bu ayarlar eksikse yapay zekâ istekleri HTTP 503 döndürür.

### Ortam değişkenleri

| Alan | Anlamı |
|---|---|
| DATABASE_URL | backend dizininden başlayan SQLite adresi. Örnekteki sqlite:///../taskmind.db proje köküne yazar. Compose içinde /data alanına yönlendirilir. |
| JWT_SECRET | Uygulamaya özgü, en az 32 karakterlik rastgele imza anahtarı |
| ACCESS_TOKEN_EXPIRE_MINUTES | JWT ömrü, varsayılan 480 dakika |
| VITE_API_URL | API kökü, yerelde http://localhost:8000/api |
| FRONTEND_URL, CORS_ORIGIN | Posta bağlantıları ve izin verilen tek tarayıcı kaynağı |
| SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASSWORD, MAIL_FROM | E-posta sunucusu, port, kullanıcı, parola ve gönderen |
| GOOGLE_CLIENT_ID, VITE_GOOGLE_CLIENT_ID | Aynı OAuth web istemcisinin sunucu ve tarayıcı kimliği |
| GEMINI_API_KEY, GEMINI_MODEL | Yalnızca sunucuda kullanılan anahtar ve erişilebilir model |

### Yerel çalıştırma

İlk terminalde API’yi başlat.

```powershell
py -3.12 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r backend/requirements.txt
Set-Location backend
..\.venv\Scripts\python.exe -m uvicorn app.main:app --reload --port 8000
```

İkinci terminalde proje kökünden arayüzü çalıştır.

```powershell
Set-Location frontend
npm ci
npm run dev -- --strictPort
```

[Uygulamayı aç](http://localhost:5173) ve **Kayıt ol** seçeneğiyle bir hesap oluştur. Aşağıdaki doğrulama adımını tamamlayıp giriş yap. [API belgeleri](http://localhost:8000/docs) ve [sağlık kontrolü](http://localhost:8000/api/health) ayrı sekmede açılabilir. Yerel veriler proje kökündeki `taskmind.db` dosyasına yazılır.

### Docker Compose

Yerel sunucuları kapat ve proje kökünde çalıştır.

```sh
docker compose up --build
```

[Compose yapılandırması](docker-compose.yml) iki servisi de yalnızca yerel bilgisayara açar.

| Servis | Bilgisayar → konteyner | Adres |
|---|---|---|
| React ve Nginx | `127.0.0.1:5173 → 80` | [Arayüz](http://localhost:5173) |
| FastAPI ve Uvicorn | `127.0.0.1:8000 → 8000` | [API belgeleri](http://localhost:8000/docs) |

SQLite dosyası `storage` biriminde saklanır. Bu birim, elle çalıştırmada kullanılan `taskmind.db` dosyasından ayrıdır. Servisleri durdurmak için `docker compose down` kullan. Vite ayarları derleme sırasında okunduğundan değiştirdiğinde `docker compose up --build` komutunu tekrar çalıştır.

## Hesap ve e-posta kurulumu

Doğrulanmamış hesap giriş yapabilir ve `GET /api/auth/me` ile profilini okuyabilir. Pano, liste, görev ve AI istekleri doğrulanana kadar `403 {"detail":"email_not_verified"}` döndürür. Bu sayede kullanıcı doğrulama iletisini tekrar isteyebilir. Doğrulama alanı bulunmayan eski hesaplar taşınırken doğrulanmış sayılır. Önceki sürümde açıkça doğrulanmamış kayıtların durumu korunur. JWT alanı değiştiğinden eski oturumlarla tekrar giriş gerekir.

### Yerel deneme ve güncelleme

1. Önceki sürümden geçiyorsan API’yi durdur, SQLite dosyasını yedekle ve bağımlılıkları güncelle. Python 3.12 ve SQLite 3.35 veya üzerini kullan. Başlangıçta kullanıcı tablosu tek işlemde yeni şemaya kopyalanır. Kimlikler, şifre özetleri ve pano ilişkileri korunur. Güncel şema tekrar taşınmaz.
2. SMTP_HOST boşken **Kayıt ol** ekranını kullan. Konsolda belirtilen yerel posta dosyasını proje kökündeki `.mailbox` klasöründen aç. Docker aynı klasörü bağlar. Dosya düz metin ve HTML içeren bir `.eml` iletisidir. Bağlantıları gizli tut ve test bitince kendi deneme iletilerini kaldır.
3. İletideki bağlantıyı aç. Uygulama doğrulama isteğini otomatik gönderir. Giriş ekranına dön veya bekleyen sekmede **Doğruladım, devam et** düğmesini kullan. Gerekirse **Doğrulama mailini tekrar gönder** seçeneğini kullan.
4. **Şifremi unuttum** ile sıfırlama iste. Yeni iletideki bağlantıyı aç ve şifreni belirle. Bu işlem posta kutusuna erişimi doğruladığı için hesabı da etkinleştirir. Oturum sürümü artar ve önceki JWT’ler reddedilir.

### SMTP

Proje kökündeki `.env.example` alanlarını `.env` dosyana aktar. Gerçek parolaları yalnızca yerel ayarlarda tut.

1. Sağlayıcında gönderici adresini doğrula ve SMTP erişimini etkinleştir.
2. SMTP_HOST alanına sunucu adresini, SMTP_PORT alanına STARTTLS için 587 veya doğrudan TLS için 465 yaz. SMTP_USER ve SMTP_PASSWORD için sağlayıcının kullanıcı adı ve uygulama parolasını kullan. MAIL_FROM alanına izin verilen göndericiyi yaz.
3. FRONTEND_URL e-postadaki bağlantıların kök adresidir. CORS_ORIGIN tarayıcıya izin verilen CORS kaynağıdır. Yerelde ikisini de `http://localhost:5173` olarak ayarla.
4. API’yi yeniden başlatıp kendi adresinle dene. Posta arka planda gönderilir. Başarılı HTTP yanıtı teslim garantisi vermez. Sağlayıcının kayıtlarını ve sunucudaki genel hata uyarısını kontrol et.

### İsteğe bağlı Google yapılandırması

Google kimlik doğrulama testlerinde sağlayıcının yanıtı taklit edildi. Bu sürüm canlı bir Google hesabıyla doğrulanmadı.

1. [Google Cloud Console](https://console.cloud.google.com/) içinde proje seç. Google Auth Platform altında uygulama bilgilerini ve hedef kitleyi ayarla. Test modunda kullanacağın hesapları ekle.
2. Clients bölümünden **Web application** türünde OAuth istemcisi oluştur.
3. **Authorized JavaScript origins** listesine `http://localhost` ve `http://localhost:5173` ekle ve kaydet.
4. Aynı istemci kimliğini GOOGLE_CLIENT_ID ve VITE_GOOGLE_CLIENT_ID alanlarına yaz. VITE_ değerleri tarayıcıya gider. İstemci sırrı girme.
5. Her iki süreci yeniden başlat. Docker için `docker compose up --build` çalıştır. Frontend kimliği boşsa Google betiği ve düğmesi yüklenmez. Ayarladıktan sonra kayıt ve giriş sayfalarında [resmî düğmeyi](https://developers.google.com/identity/gsi/web/guides/display-button) dene.

### API ve oturum akışı

[Bağlayıcı sözleşme](docs/PROJE.md) istek gövdelerini ve tüm yöntemleri listeler. Kayıt, giriş ve e-posta işlemleri `/api/auth` altındadır. Girişten dönen JWT, Authorization başlığında Bearer olarak iletilir. İstemci adı e-posta adresinin @ öncesindeki bölümünden türetilir.

- `GET /api/boards` pano özetlerini, `GET /api/boards/{id}` listeleri ve görevleri verir. PATCH yalnızca gönderilen alanları değiştirir. Üst görev taşındığında alt görevler de taşınır.
- SQLite her bağlantıda yabancı anahtarları denetler. Kullanıcı, pano, liste veya ana görev silindiğinde bağlı kayıtlar da silinir. user_id, owner_id, board_id, list_id ve parent_task_id alanlarındaki indeksler aramaları destekler.
- `POST /api/auth/reset-password` token ve new_password alır. Şifre değişince token_version artar. Her korumalı istekte veritabanındaki sürüm ile JWT karşılaştırılır.
- Doğrulama bağlantısı 24 saat, şifre sıfırlama bağlantısı 1 saat geçerlidir. Her bağlantı 32 rastgele bayttan üretilir. Veritabanında token’ın yalnızca SHA-256 özeti, amacı, kullanıcı kimliği ve son kullanım zamanı tutulur. Aynı amaç için yeni bağlantı öncekini geçersiz kılar. used_at değerinin koşullu güncellenmesi ve kullanıcı güncellemesi aynı işlemde gerçekleşir. Başarılı işlem kalan bağlantıları temizler.
- Arayüz bağlantıyı açınca sorgu dizisini adres çubuğundan siler. Geliştirme modunda SMTP_HOST boşsa bağlantı etkileşimli konsola basılır ve .mailbox altında saklanır. Gizli veya yönlendirilmiş süreçte yalnızca .eml dosyasını aç. Canlı sistemde SMTP yapılandır, e-posta bağlantılarını paylaşma. Nginx erişim günlüğü kapalıdır. Harici proxy kullanıyorsan sorgu dizilerini ve istek gövdelerini kaydetme.
- Şifre unutma ve tekrar gönderme işlemleri geçerli biçimdeki e-postalar için hesap varlığından bağımsız aynı genel yanıtı döndürür. Ortak sınır 10 dakikada adres başına 3 ve IP başına 20 istektir. Sınır aşılırsa yanıt değişmez, posta oluşturulmaz. Sayaç tek süreç belleğindedir.
- [Google kimlik doğrulaması](https://developers.google.com/identity/gsi/web/guides/verify-google-id-token) sunucuda google-auth ile yapılır. İmza, süre, issuer, audience ve email_verified denetlenir. E-posta eşleşirse hesaplar bağlanır. Farklı google_sub kabul edilmez. Önceden doğrulanmış yerel şifre korunur. Başkası tarafından oluşturulmuş olabileceği için doğrulanmamış kaydın şifresi kaldırılır ve token_version artırılarak o hesaba ait tüm eski oturumlar kapatılır.
- Sadece Google ile açılan hesapta şifre yoktur. Şifreli giriş genel hata döndürür. Şifre sıfırlama ile yerel şifre oluşturulabilir. Gmail ve Workspace dışındaki adreslerin sahipliği zamanla değişebilir. Hassas canlı sistemlerde otomatik eşleştirme öncesinde mevcut hesap sahibinden ayrıca onay al.

## Testler

Aşağıdaki tablo yerel ölçümleri gösterir. GitHub üzerinde çalışan testleri incelemek için [TaskMind CI](https://github.com/RadawAlameera/TaskMind/actions/workflows/ci.yml) sayfasında ilgili commitin çalıştırma kaydını açın. Özet sayfasında backend kapsamı ve arayüz test sayıları yer alır. Çalıştırma kaydı bulunmayan sürümlerde CI sonucu doğrulanmamıştır.

| Kontrol | Yerel sonuç |
|---|---|
| Backend · pytest | **36 test geçti**, 1 uyarı |
| Python uygulama kapsamı · pytest-cov | **%99** · 724 ifadenin 7’si çalışmadı |
| Frontend · Node.js | **5 test geçti** |
| Ruff, TypeScript ve Vite | Başarılı |

```text
Name     Stmts   Miss  Cover
TOTAL      724      7    99%
36 passed, 1 warning in 19.51s
```

Uyarı Starlette test istemcisinin HTTPX desteğiyle ilgilidir. Yerel doğrulama iletisiyle kayıt, giriş, şifre sıfırlama ve görev kaydı ayrıca test edildi.

[Doğrulama notları](docs/dogrulama.md) · [Sunum planı](docs/sunum.md)

Proje kökünden çalıştır.

```powershell
Set-Location backend
..\.venv\Scripts\python.exe -m ruff check .
..\.venv\Scripts\python.exe -m pytest tests -q --cov=app --cov-report=term-missing
..\.venv\Scripts\python.exe -m pip_audit
Set-Location ../frontend
npm test
npm run lint
npm run build
```

pytest ve HTTPX TestClient, her test için bellekte SQLite kullanır. Birim testleri geçersiz başlık, tarih ve önceliği denetler. Entegrasyon testleri kayıt, JWT, sahiplik, CRUD, Gemini yanıtı ve kota davranışını sınar. Frontend kontrolü Node testlerini ve TypeScript denetimini çalıştırır. Kapsam yüzdesi yalnızca Python uygulamasına aittir.

## Yapay Zeka Kullanımı

### 1. Geliştirme aracı olarak

Proje fikrini ve ders gereksinimlerini planlarken Claude’dan yararlanıldı. OpenAI Codex ile backend, frontend, testler ve CI yapılandırması geliştirildi. Üretilen kod yerel testler, tarayıcı denemeleri ve GitHub Actions ile kontrol edildi.

### 2. Ürünün içinde

Google Gemini, görev metnini yapılandırılmış alanlara dönüştürür ve alt görevler üretir. `backend/app/ai/gemini.py` göreli tarihleri yorumlayabilmesi için modele İstanbul tarihini iletir. Kullanıcı metni en fazla 500 karakter olabilir. Sistem talimatı ve kullanıcı verisi ayrı gönderilir. Pydantic, model yanıtını veritabanına yazılmadan önce doğrular. Uygulama model çıktısını kod olarak çalıştırmaz.

## Güvenlik ve sınırlamalar

- Parolalar 8 karakterden kısa veya UTF-8 olarak 72 bayttan uzun olamaz. Passlib bcrypt özeti saklanır. PyJWT ile imzalanan erişim belirteci sekmenin sessionStorage alanında tutulur ve varsayılan olarak sekiz saatte sona erer. Çıkış yerel belirteci temizler.
- Başka kullanıcının kaydı 404 döndürür. Pydantic girdi alanlarını doğrular. Hata yanıtı parola veya model çıktısını yansıtmaz. CORS yalnızca CORS_ORIGIN adresine açıktır.
- Prompt injection riskini azaltmak için sistem talimatı veriden ayrılır. En fazla 500 karakterlik girdi JSON olarak kodlanır, açı parantezleri kaçış dizilerine çevrilir ve veri etiketlerine alınır. google-genai için JSON şeması belirlenir. Pydantic doğrulaması başarısız olursa 502 döner ve kayıt yapılmaz. Çıktı kod olarak çalıştırılmaz.
- İki AI işlemi kullanıcı başına 60 saniyede 10 istek sınırını paylaşır. Sayaç sunucu belleğindedir, yeniden başlatınca sıfırlanır. Çoklu süreç için paylaşılan sayaç gerekir.
- `.env`, SQLite ve bağımlılık klasörlerini paylaşma. Kaynak teslimi için `git archive --format=zip HEAD -o ../TaskMind.zip` kullan.

## Kod Kalitesi

[TaskMind CI](https://github.com/RadawAlameera/TaskMind/actions/workflows/ci.yml) Ruff, pytest, pip-audit, frontend testleri, TypeScript kontrolü ve Docker derlemelerini çalıştırır. [SonarQube Cloud](https://sonarcloud.io/dashboard?id=aimniv_TaskMind) bağlantısı kaynak depo aimniv/TaskMind için yapılan analizi gösterir. Kaynak depo artık gizli. [Aktarılan sürüm](https://github.com/RadawAlameera/TaskMind/commit/f348e4b9f680d01bcbfcbeb6ab688431b62ff9bb) bu depoda incelenebilir.

### Kaynak deponun SonarQube Cloud sonuçları

[![Kalite kapısı](https://sonarcloud.io/api/project_badges/measure?project=aimniv_TaskMind&metric=alert_status)](https://sonarcloud.io/dashboard?id=aimniv_TaskMind)
[![Güvenlik](https://sonarcloud.io/api/project_badges/measure?project=aimniv_TaskMind&metric=security_rating)](https://sonarcloud.io/dashboard?id=aimniv_TaskMind)
[![Güvenilirlik](https://sonarcloud.io/api/project_badges/measure?project=aimniv_TaskMind&metric=reliability_rating)](https://sonarcloud.io/dashboard?id=aimniv_TaskMind)
[![Bakım kolaylığı](https://sonarcloud.io/api/project_badges/measure?project=aimniv_TaskMind&metric=sqale_rating)](https://sonarcloud.io/dashboard?id=aimniv_TaskMind)

### Kaynak depodaki ilk statik analiz

[312ba3b](https://github.com/RadawAlameera/TaskMind/commit/312ba3b) sürümü için 22 Aralık 2026 tarihinde alınan ilk raporun sonuçları aşağıdadır. Tarih Türkiye saatine göredir.

| Alan | İlk derece | Bulgu |
|---|---|---|
| Güvenlik | C | 12 güvenlik bulgusu |
| Güvenilirlik | C | 1 hata |
| Bakım kolaylığı | A | 8 kod kalitesi bulgusu |

Analiz 6.935 kod satırında %2,4 tekrarlanan satır oranı bildirdi. İlk analizde kalite kapısı hesaplanmadı. Testler bölümündeki %99 kapsam, yerel pytest-cov ölçümüdür.

## Karşılaşılan Zorluklar ve Çözümler

| Zorluk | Çözüm |
|---|---|
| React arayüzü ve FastAPI farklı alan adları bekliyordu. | `frontend/src/api/client.ts` içinde `completed` ve `status` gibi alanların dönüşümü tek yerde toplandı. |
| SMTP ayarlanmadan kayıt olan kullanıcı doğrulama iletisini gelen kutusunda bulamadı. | Geliştirme ortamında bağlantı içeren ileti yerel `.mailbox` dizinine yazıldı. Tek kullanımlık bağlantı gerçek API ile sınandı. |
| Uzun listelerde alt kartlara erişmek zorlaştı ve başlık simgeleri çakıştı. | Başlık, sayaç ve işlem düğmeleri ayrı sütunlara yerleştirildi. İç içe dikey kaydırma kaldırıldı ve 18 kartlı bir liste denendi. |
| Önceki SQLite şemasındaki kullanıcıların hesaplarını korumak gerekiyordu. | Taşıma sırasında kimlikler ve ilişkiler korundu. Doğrulama alanı bulunmayan eski hesaplar doğrulanmış olarak aktarıldı. |

## Geliştirme Süreci

Özellikler ayrı dallarda geliştirildi. İlk birleştirmeler yerel Git geçmişinde yapıldı. [GitHub PR kayıtları](https://github.com/RadawAlameera/TaskMind/pulls?q=is%3Apr) ve [commit geçmişi](https://github.com/RadawAlameera/TaskMind/commits/main/) ayrı ayrı incelenebilir.

## Proje Durumu

Pano, liste, görev ve yerel e-posta akışları çalıştırıldı. Canlı Google girişi, SMTP teslimi ve Gemini üretimi için servis bilgileri gerekiyor. İlk statik analiz tamamlandı. Güvenlik ve güvenilirlik bulguları inceleme bekliyor.

## Geliştirilebilecek Alanlar

1. Görevlerin sürükle-bırak ile taşınması
2. Pano paylaşımı ve ekip çalışması
3. Hatırlatma bildirimleri
4. Veritabanının PostgreSQL'e taşınması

## Geliştirici

Radwah Alameera
