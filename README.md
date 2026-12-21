# TaskMind

TaskMind, ders ve proje işlerini panolar, listeler ve görevler halinde düzenleyen bir web uygulamasıdır. Kullanıcı hesabına giriş yaptıktan sonra panolarını seçebilir, görevleri taşıyabilir, öncelik ve tarih belirleyebilir. Gemini, serbest metinden görev çıkarır ve büyük görevleri adımlara ayırır.

## Kullanılan diller ve kod dağılımı

[GitHub’ın dil istatistikleri](https://api.github.com/repos/aimniv/TaskMind/languages) [6c86bbb](https://github.com/aimniv/TaskMind/tree/6c86bbb) sürümünde toplam **248.241 bayt** kod gösteriyor. Her dilin payı, o dildeki kodun bayt cinsinden boyutunun toplama bölünmesiyle hesaplandı.

| Dil | Kullanım alanı | Boyut (bayt) | Kod payı |
| --- | --- | ---: | ---: |
| TypeScript | React arayüzü ve API istemcisi | 165.270 | **%66,6** |
| Python | FastAPI, veritabanı işlemleri ve Gemini entegrasyonu | 61.835 | **%24,9** |
| CSS | Pano düzeni ve görsel stiller | 19.868 | **%8,0** |
| HTML | Web uygulamasının giriş sayfası | 782 | **%0,3** |
| Dockerfile | Frontend ve backend imajlarının oluşturulması | 486 | **%0,2** |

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
- ZIP’teki React ve TypeScript arayüzü Vite ile derlenir. Tailwind ve CSS tasarımı korunur. `frontend/src/api/client.ts` ekranların kullandığı title, completed ve dueDate alanlarını API’nin name, status ve due_date alanlarına uyarlar.
- [API sözleşmesi](docs/PROJE.md) ofis alanlarını da tanımlar. Panolar, listeler ve görevler FastAPI üzerinden SQLite’a kaydedilir. AI Asistan seçilen listeye doğal dilden görev ekler.

## Pano görünümleri

**Pano** sekmesinde başlığa tıklayarak görevi düzenle. Kartın sağındaki onay düğmesi tamamlanma durumunu değiştirir. **Ayrıntılar** sekmesi kapakları, notları ve alt görevleri gösterir. Görevlerin tarih ve saatleri kartlarda görünür. Yaklaşan üç açık görev kenar çubuğunda listelenir.

## Ofis panosunu deneme

Giriş yaptıktan sonra **Ofis şablonunu kullan** seçeneğine tıkla. Her tıklama dört liste ve 11 örnek görev içeren ayrı bir pano oluşturur. Mevcut panolar korunur. Tarihler oluşturma gününe göre ayarlanır. Görev Ekle penceresinde oda, sorumlu kişi, iletişim adresi ve saat girebilir, kendi fotoğrafını yükleyebilirsin. İletişim alanı otomatik e-posta göndermez.

Arayüz yazı tiplerini sistemden alır. Fotoğraflar tarayıcıda sıkıştırılarak ilgili kayıtta saklanır. Google ile giriş yalnızca kimlik doğrulaması için kullanılır. Uygulama posta kutusuna erişim istemez.

## Kurulum

Python 3.12 ve Node.js 24 ile aşağıdaki PowerShell komutlarını proje kökünde çalıştır. Yeni bir kopyada önce yerel ayar dosyasını oluştur. Bu komut mevcut dosyanın üzerine yazmaz.

```powershell
if (!(Test-Path .env)) {
  py -3.12 -c "from pathlib import Path; import secrets; Path('.env').write_text(Path('.env.example').read_text().replace('JWT_SECRET=', 'JWT_SECRET='+secrets.token_hex(32)))"
}
```

Docker kullanırken Python kurulu değilse `.env.example` dosyasını `.env` adıyla kopyala ve JWT_SECRET için parola yöneticisiyle en az 32 karakterlik rastgele bir değer üret. Gemini ayarları aşağıda açıklanmıştır.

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

Bu bilgisayarda hazır gelen sanal ortamı kullanıyorsan ilk iki satırı atla. İkinci terminalde proje kökünden arayüzü çalıştır.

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

Nginx arayüzü 5173, Uvicorn API’yi 8000 portunda sunar. SQLite dosyası `storage` biriminde saklanır. Bu birim yerel çalışma dosyasından ayrıdır. `docker compose down` ile durdurabilirsin. Ortam değişikliklerinden sonra `docker compose up -d --force-recreate` kullan.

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

### Google ile devam et

1. [Google Cloud Console](https://console.cloud.google.com/) içinde proje seç. Google Auth Platform altında uygulama bilgilerini ve hedef kitleyi ayarla. Test modunda kullanacağın hesapları ekle.
2. Clients bölümünden **Web application** türünde OAuth istemcisi oluştur.
3. **Authorized JavaScript origins** listesine `http://localhost` ve `http://localhost:5173` ekle ve kaydet.
4. Aynı istemci kimliğini GOOGLE_CLIENT_ID ve VITE_GOOGLE_CLIENT_ID alanlarına yaz. VITE_ değerleri tarayıcıya gider. İstemci sırrı girme.
5. Her iki süreci yeniden başlat. Docker için `docker compose up --build` çalıştır. Frontend kimliği boşsa Google betiği ve düğmesi yüklenmez. Ayarladıktan sonra kayıt ve giriş sayfalarında [resmî düğmeyi](https://developers.google.com/identity/gsi/web/guides/display-button) dene.

### API ve güvenlik

[Bağlayıcı sözleşme](docs/PROJE.md) istek gövdelerini ve tüm yöntemleri listeler. Kayıt, giriş ve e-posta işlemleri `/api/auth` altındadır. Girişten dönen JWT, Authorization başlığında Bearer olarak iletilir. İstemci adı e-posta adresinin @ öncesindeki bölümünden türetilir.

- `GET /api/boards` pano özetlerini, `GET /api/boards/{id}` listeleri ve görevleri verir. PATCH yalnızca gönderilen alanları değiştirir. Üst görev taşındığında alt görevler de taşınır.
- SQLite her bağlantıda yabancı anahtarları denetler. Kullanıcı, pano, liste veya ana görev silindiğinde bağlı kayıtlar da silinir. user_id, owner_id, board_id, list_id ve parent_task_id alanlarındaki indeksler aramaları destekler.
- `POST /api/auth/reset-password` token ve new_password alır. Şifre değişince token_version artar. Her korumalı istekte veritabanındaki sürüm ile JWT karşılaştırılır.
- Doğrulama bağlantısı 24 saat, şifre sıfırlama bağlantısı 1 saat geçerlidir. Her bağlantı 32 rastgele bayttan üretilir. Veritabanında token’ın yalnızca SHA-256 özeti, amacı, kullanıcı kimliği ve son kullanım zamanı tutulur. Aynı amaç için yeni bağlantı öncekini geçersiz kılar. used_at değerinin koşullu güncellenmesi ve kullanıcı güncellemesi aynı işlemde gerçekleşir. Başarılı işlem kalan bağlantıları temizler.
- Arayüz bağlantıyı açınca sorgu dizisini adres çubuğundan siler. Geliştirme modunda SMTP_HOST boşsa bağlantı etkileşimli konsola basılır ve .mailbox altında saklanır. Gizli veya yönlendirilmiş süreçte yalnızca .eml dosyasını aç. Canlı sistemde SMTP yapılandır, e-posta bağlantılarını paylaşma. Nginx erişim günlüğü kapalıdır. Harici proxy kullanıyorsan sorgu dizilerini ve istek gövdelerini kaydetme.
- Şifre unutma ve tekrar gönderme işlemleri geçerli biçimdeki e-postalar için hesap varlığından bağımsız aynı genel yanıtı döndürür. Ortak sınır 10 dakikada adres başına 3 ve IP başına 20 istektir. Sınır aşılırsa yanıt değişmez, posta oluşturulmaz. Sayaç tek süreç belleğindedir.
- [Google kimlik doğrulaması](https://developers.google.com/identity/gsi/web/guides/verify-google-id-token) sunucuda google-auth ile yapılır. İmza, süre, issuer, audience ve email_verified denetlenir. E-posta eşleşirse hesaplar bağlanır. Farklı google_sub kabul edilmez. Önceden doğrulanmış yerel şifre korunur. Başkası tarafından oluşturulmuş olabileceği için doğrulanmamış kaydın şifresi kaldırılır ve token_version artırılarak o hesaba ait tüm eski oturumlar kapatılır.
- Sadece Google ile açılan hesapta şifre yoktur. Şifreli giriş genel hata döndürür. Şifre sıfırlama ile yerel şifre oluşturulabilir. Gmail ve Workspace dışındaki adreslerin sahipliği zamanla değişebilir. Hassas canlı sistemlerde otomatik eşleştirme öncesinde mevcut hesap sahibinden ayrıca onay al.

## Test ve kalite

Son yerel çalıştırmada 36 backend testi geçti, bir uyarı alındı ve uygulama kapsamı %99 ölçüldü. Beş frontend testi, TypeScript kontrolü ve üretim derlemesi geçti.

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

## Yapay zekâ kullanımı

### Geliştirme aracı

Bu çalışmada OpenAI Codex gereksinimleri aşamalara ayırdı, kodu ve testleri yazdı, terminalde testleri çalıştırdı ve tarayıcıda kayıt ile görev akışını denedi. Claude Code kullanılmadı. Sunuma hazırlanırken bir isteği tarayıcıdan başlayarak router, servis ve repository boyunca izlemek faydalıdır.

### Ürün içi Gemini

Proje kökündeki `.env` dosyasında GEMINI_API_KEY ve hesabında erişebildiğin GEMINI_MODEL değerlerini ayarla, ardından API sürecini yeniden başlat. pydantic-settings başlangıçta bu değerleri okur. Anahtar olmadan manuel görev işlemleri çalışır.

1. Bir pano ve liste oluştur. Üst kutuya “Cuma’ya kadar sunumu hazırla, acil” yaz, hedef listeyi seç ve **Gemini ile ekle** düğmesine bas. `POST /api/ai/parse-task` Europe/Istanbul tarihini kullanarak başlık, tarih ve öncelik ister. Tarih belirtilmezse boş kalabilir.
2. **Gemini ile alt görev öner** düğmesi `POST /api/ai/tasks/{id}/subtasks` üzerinden başlık ve açıklamanın ilk 500 karakterini Google’a gönderir. Üç ila altı adım tek işlemde kaydedilir. Mevcut alt görevler varken yeniden bölme engellenir.

Gemini’ye göndereceğin metinde hassas bilgi kullanma. Model tarih veya önceliği yanlış yorumlarsa düzenleme simgesinden düzenle. Testler gerçek Gemini çağrısı yapmaz.

## Güvenlik ve sınırlamalar

- Parolalar 8 karakterden kısa veya UTF-8 olarak 72 bayttan uzun olamaz. Passlib bcrypt özeti saklanır. PyJWT ile imzalanan erişim belirteci sekmenin sessionStorage alanında tutulur ve varsayılan olarak sekiz saatte sona erer. Çıkış yerel belirteci temizler.
- Başka kullanıcının kaydı 404 döndürür. Pydantic girdi alanlarını doğrular. Hata yanıtı parola veya model çıktısını yansıtmaz. CORS yalnızca CORS_ORIGIN adresine açıktır.
- Prompt injection riskini azaltmak için sistem talimatı veriden ayrılır. En fazla 500 karakterlik girdi JSON olarak kodlanır, açı parantezleri kaçış dizilerine çevrilir ve veri etiketlerine alınır. google-genai için JSON şeması belirlenir. Pydantic doğrulaması başarısız olursa 502 döner ve kayıt yapılmaz. Çıktı kod olarak çalıştırılmaz.
- İki AI işlemi kullanıcı başına 60 saniyede 10 istek sınırını paylaşır. Sayaç sunucu belleğindedir, yeniden başlatınca sıfırlanır. Çoklu süreç için paylaşılan sayaç gerekir.
- `.env`, SQLite ve bağımlılık klasörlerini paylaşma. Kaynak teslimi için `git archive --format=zip HEAD -o ../TaskMind.zip` kullan.

## SonarCloud ve GitHub Actions

CI iş akışı Ruff, pytest-cov, pip-audit, frontend kontrolü ve derleme ile Docker imajlarının derlenmesini içerir. SonarCloud’a depoyu bağla. GitHub Settings → Secrets and variables → Actions altında SONAR_TOKEN değerini secret, SONAR_PROJECT_KEY ve SONAR_ORGANIZATION değerlerini repository variable olarak ekle. İki değişken tanımlanmadan analiz işi atlanır. CI tabanlı analiz için SonarCloud otomatik analizini kapat.

**Rapor durumu** — Bu teslimde doğrulanmış SonarCloud raporu bulunmuyor. Analiz tamamlandığında proje bağlantısı, kalite kapısı sonucu, dereceler ve ekran görüntüsü bu bölüme eklenecek.

## Karşılaşılan zorluklar

- ZIP arayüzü çerez tabanlı oturum ve farklı JSON alanları bekliyordu. API istemcisi girişten sonra JWT ile profili alıyor ve kayıtları ekran tiplerine dönüştürüyor.
- Geliştirme postası düz metin ve HTML içerdiği için konsol önizlemesi yalnızca düz metin bölümünü okur.

- Windows geçici klasör izinleri dosya tabanlı testi engelledi. Test bağlantısı StaticPool ile iş parçacıkları arasında paylaşılınca bellekteki SQLite tabloları TestClient içinden de erişilebilir oldu.
- Aynı adlı iki test modülü pytest toplamasında çakıştı. Şema testlerinin adı `test_validation.py` olarak değiştirildi.
- Bir görevin başka panoya taşınması sahiplik sınırını aşabilirdi. Servis kaynak ve hedef listelerin aynı panoya ait olduğunu doğrular.
- GitHub CLI oturumu ve uzak depo bulunmadığından aşamalar yerel dallarda birleştirildi. Uzak CI ve SonarCloud sonuçları henüz doğrulanmadı.
