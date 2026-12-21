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
  UI -->|İsteğe bağlı giriş| GIS[Google Identity Services]
  GIS -->|ID token| UI
  S -->|İmza ve kimlik kontrolü| V[google-auth]
  S -->|Arka plan görevi| E[EmailService]
  E --> M[SMTP veya yerel posta kutusu]
```

- `backend/app/api` HTTP yollarını, istek ve yanıt tiplerini tanımlar. FastAPI `Depends` her istek için oturumu ve servisleri sağlar.
- `services/workspace.py` görevden listeye, listeden panoya giderek sahipliği denetler. Aynı kontrol okuma, değiştirme ve silme için kullanılır. Görev başka listeye taşındığında alt görevleri de taşınır.
- `repositories/store.py` ORM sorgularını ve kaydetme işlemlerini toplar. SQLite tek dosyalı olduğu için sınıf demosunda ayrı bir veritabanı sunucusu gerektirmez. Tablolar başlangıçta oluşturulur. Eski kullanıcı tablosunu başlangıçta `repositories/migrate.py` günceller.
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

[Uygulamayı aç](http://localhost:5173) ve **Kayıt ol** seçeneğiyle bir hesap oluştur. Aşağıdaki doğrulama adımını tamamlayıp giriş yap. [API belgeleri](http://localhost:8000/docs) ve [sağlık kontrolü](http://localhost:8000/health) ayrı sekmede açılabilir. Yerel veriler proje kökündeki `taskmind.db` dosyasına yazılır.

### Docker Compose

Yerel sunucuları kapat ve proje kökünde çalıştır.

```sh
docker compose up --build
```

Nginx arayüzü 5173, Uvicorn API’yi 8000 portunda sunar. SQLite dosyası `storage` biriminde saklanır. Bu birim yerel çalışma dosyasından ayrıdır. `docker compose down` ile durdurabilirsin. Ortam değişikliklerinden sonra `docker compose up -d --force-recreate` kullan.

## Hesap ve e-posta kurulumu

Yeni hesaplar e-posta doğrulanmadan giriş yapamaz. Böylece doğrulanmamış kullanıcıya JWT verilmez ve korumalı işlemleri ayrı ayrı kısıtlamak gerekmez. Eski sürümden gelen hesaplar erişim kaybını önlemek için doğrulanmış sayılır. Eski JWT’ler geçersiz olur, tekrar giriş gerekir.

### Yerel deneme ve güncelleme

1. Önceki sürümden geçiyorsan API’yi durdur, SQLite dosyasını yedekle ve bağımlılıkları güncelle. Python 3.12 ve SQLite 3.35 veya üzerini kullan. Başlangıçta kullanıcı tablosu tek işlemde yeni şemaya kopyalanır. Kimlikler, şifre özetleri ve pano ilişkileri korunur. Güncel şema tekrar taşınmaz.
2. SMTP_HOST boşken **Kayıt ol** ekranını kullan. Konsolda belirtilen yerel posta dosyasını proje kökündeki `.mailbox` klasöründen aç. Docker aynı klasörü bağlar. Dosya düz metin ve HTML içeren bir `.eml` iletisidir. Bağlantıları gizli tut ve test bitince kendi deneme iletilerini kaldır.
3. İletideki bağlantıyı açıp **E-postamı doğrula** düğmesine bas. Girişe dön ve şifreni kullan. Süre geçtiyse **Doğrulama mailini tekrar gönder** seçeneğini kullan.
4. **Şifremi unuttum** ile sıfırlama iste. Yeni iletideki bağlantıyı aç ve şifreni belirle. Bu işlem posta kutusuna erişimi doğruladığı için hesabı da etkinleştirir. Oturum sürümü artar ve önceki JWT’ler reddedilir.

### SMTP

Proje kökündeki `.env.example` alanlarını `.env` dosyana aktar. Gerçek parolaları yalnızca yerel ayarlarda tut.

1. Sağlayıcında gönderici adresini doğrula ve SMTP erişimini etkinleştir.
2. SMTP_HOST alanına sunucu adresini, SMTP_PORT alanına STARTTLS için 587 veya doğrudan TLS için 465 yaz. SMTP_USER ve SMTP_PASSWORD için sağlayıcının kullanıcı adı ve uygulama parolasını kullan. MAIL_FROM alanına izin verilen göndericiyi yaz.
3. FRONTEND_URL e-postadaki bağlantıların kök adresidir. FRONTEND_ORIGIN tarayıcıya izin verilen CORS kaynağıdır. Yerelde ikisini de `http://localhost:5173` olarak ayarla.
4. API’yi yeniden başlatıp kendi adresinle dene. Posta arka planda gönderilir. Başarılı HTTP yanıtı teslim garantisi vermez. Sağlayıcının kayıtlarını ve sunucudaki genel hata uyarısını kontrol et.

### Google ile devam et

1. [Google Cloud Console](https://console.cloud.google.com/) içinde proje seç. Google Auth Platform altında uygulama bilgilerini ve hedef kitleyi ayarla. Test modunda kullanacağın hesapları ekle.
2. Clients bölümünden **Web application** türünde OAuth istemcisi oluştur.
3. **Authorized JavaScript origins** listesine `http://localhost:5173` ekle ve kaydet.
4. Aynı istemci kimliğini GOOGLE_CLIENT_ID ve VITE_GOOGLE_CLIENT_ID alanlarına yaz. VITE_ değerleri tarayıcıya gider. İstemci sırrı girme.
5. Her iki süreci yeniden başlat. Docker için `docker compose up --build` çalıştır. Frontend kimliği boşsa Google betiği ve düğmesi yüklenmez. Ayarladıktan sonra kayıt ve giriş sayfalarında [resmî düğmeyi](https://developers.google.com/identity/gsi/web/guides/display-button) dene.

### API ve güvenlik

POST yollarının öneki `/api/auth` olup eski istemciler için `/auth` da desteklenir.

| Yol | JSON alanları | Sonuç |
|---|---|---|
| /register | email, password | Doğrulama bağlantısı, 24 saat |
| /verify-email | token | Hesabı doğrular |
| /resend-verification | email | Yeni doğrulama bağlantısı ister |
| /forgot-password | email | Sıfırlama bağlantısı, 1 saat |
| /reset-password | token, password | Yeni şifre belirler |
| /login | email, password | TaskMind JWT verir |
| /google | credential | Google ID token doğrulamasından sonra TaskMind JWT verir |

- Her bağlantı 32 rastgele bayttan üretilir. Veritabanında token’ın yalnızca SHA-256 özeti, amacı, kullanıcı kimliği ve son kullanım zamanı tutulur. Aynı amaç için yeni bağlantı öncekini geçersiz kılar. Koşullu silme ve kullanıcı güncellemesi aynı işlemde gerçekleşir. Başarılı işlem kalan bağlantıları temizler.
- Bağlantı açıldığında arayüz token’ı adres çubuğundan kaldırır. Onay vermeden sayfayı yenilersen iletideki bağlantıyı yeniden aç. Token’lar uygulama günlüğüne yazılmaz. Nginx erişim günlüğü kapalıdır. Harici proxy kullanıyorsan sorgu dizilerini ve istek gövdelerini loglama.
- Şifre unutma ve tekrar gönderme işlemleri geçerli biçimdeki e-postalar için hesap varlığından bağımsız aynı genel yanıtı döndürür. Ortak sınır 10 dakikada adres başına 3 ve IP başına 20 istektir. Sınır aşılırsa yanıt değişmez, posta oluşturulmaz. Sayaç tek süreç belleğindedir.
- [Google kimlik doğrulaması](https://developers.google.com/identity/gsi/web/guides/verify-google-id-token) sunucuda google-auth ile yapılır. İmza, süre, issuer, audience ve email_verified denetlenir. E-posta eşleşirse hesaplar bağlanır. Farklı google_sub kabul edilmez. Önceden doğrulanmış yerel şifre korunur. Başkası tarafından oluşturulmuş olabileceği için doğrulanmamış kaydın şifresi kaldırılır.
- Sadece Google ile açılan hesapta şifre yoktur. Şifreli giriş genel hata döndürür. Şifre sıfırlama ile yerel şifre oluşturulabilir. Gmail ve Workspace dışındaki adreslerin sahipliği zamanla değişebilir. Hassas canlı sistemlerde otomatik eşleştirme öncesinde mevcut hesap sahibinden ayrıca onay al.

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
