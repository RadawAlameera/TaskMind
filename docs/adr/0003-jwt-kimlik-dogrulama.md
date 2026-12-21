# ADR 0003 · JWT ve bcrypt ile kimlik doğrulama

**Karar** · Kabul edildi  
**Tarih** · 20 Aralık 2026

## Bağlam

React arayüzünün FastAPI’ye yaptığı her korumalı istekte hesap ve pano sahipliği doğrulanmalı. Parola değişince eski oturumlar kapatılabilmeli.

## Karar

- Kayıt işlemi HTTP 201 döndürür ve e-posta doğrulama sürecini başlatır. Başarılı girişte sunucu HS256 ile imzalı JWT üretir. Parolalar bcrypt ile özetlenir.
- JWT, `sub`, `exp` ve `token_version` alanlarını taşır. `ACCESS_TOKEN_EXPIRE_MINUTES` varsayılan olarak 480 dakikadır. İmza anahtarı `JWT_SECRET` ile yapılandırılır.
- [current_user](../../backend/app/core/dependencies.py) her korumalı istekte imzayı, süreyi ve kullanıcı kaydındaki sürümü kontrol eder. Geçersiz oturum 401, doğrulanmamış hesabın pano isteği 403, başkasına ait kayıt 404 döndürür.
- [E-posta bağlantıları](../../backend/app/services/links.py) tek kullanımlıktır. Veritabanında yalnızca SHA-256 özetleri tutulur. Doğrulama süresi 24 saat, parola sıfırlama süresi 1 saattir. Parola sıfırlama, kullanıcının token sürümünü artırır.

| Alternatif | Neden seçilmedi? |
|---|---|
| Sunucu taraflı çerez oturumu | Oturum kaydı yönetimi ve çerez tabanlı isteklerde CSRF önlemleri gerektirir. |
| Yalnızca Google ile giriş | İstemci kimliği olmadan yerel hesapla giriş yapılamazdı. |

## Sonuçlar

Sürüm denetimi her istekte kullanıcı sorgusu gerektirir. [Tarayıcı istemcisi](../../frontend/src/api/client.ts) JWT’yi `sessionStorage` içinde tutar. Çıkış, yerel kopyayı siler. Kopyalanmış bir token süresi dolana veya sürüm değişene kadar kullanılabilir. Bu nedenle XSS riski önemlidir.

[JWT kodu](../../backend/app/core/security.py) · [Bağlantı testleri](../../backend/tests/integration/test_links.py)
