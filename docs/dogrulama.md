# Yerel doğrulama

## Gerçek sunucular

Uvicorn ile SQLite ve Vite birlikte çalıştırıldı. Tarayıcıda ZIP’ten alınan React formuyla kayıt, yerel doğrulama bağlantısı, giriş, pano, liste, görev ve şifre sıfırlama denendi. Sayfa yenilendiğinde görev tekrar yüklendi. İstemci kimliği boşken Google düğmesi görünmedi.

| curl akışı | Gözlenen HTTP sonucu |
|---|---|
| Kayıt → doğrulama → giriş → profil | 201 → 200 → 200 → 200 |
| Pano → liste → görev | 201 → 201 → 201 |
| Gemini metinden görev → alt görev | 503 → 503, anahtar yok |
| Sıfırlama isteği → şifre değişimi | 200 → 200 |
| Önceki JWT ile profil → yeni şifreyle giriş → pano | 401 → 200 → 200 |

Güncellemeden önceki SQLite yedeğindeki kullanıcı, pano, liste ve görev kayıtlarının yeni dosyada korunduğu kontrol edildi. Deneme hesapları ve yerel posta dosyaları kaynak arşivine dahil edilmedi.

## Otomatik denetimler

Entegrasyon dalında pytest 34 testin geçtiğini, bir uyarı bulunduğunu ve uygulama kapsamının %99 olduğunu bildirdi. Node ile beş yardımcı işlev testi geçti. Ruff, TypeScript ve üretim derlemesi başarılıydı. pip-audit kurulu paketlerde bilinen açık bildirmedi.

Gemini başarı yanıtları ve Google kimlik doğrulaması testlerde taklit edildi. SMTP sunucusuna gerçek ileti gönderilmedi. Docker Compose ve GitHub iş akışı dosyalarının YAML sözdizimi kontrol edildi. Yerel Docker, uzak GitHub Actions ve SonarCloud çalıştırması yapılmadı.

## Ofis panosu güncellemesi

Python 3.12 ile pytest sonucu `36 passed, 1 warning in 18.35s`. Kapsam %99 (728 ifadeden 7 tanesi çalışmadı). Ruff, yedi frontend testi, TypeScript ve Vite üretim derlemesi geçti. Tarayıcıda ayrı bir test hesabıyla kayıt, doğrulama ve giriş tamamlandı. Şablonda dört liste ve 11 görev görüntülendi. Görev formu ve Gmail bağlantı ekranı açıldı. Gmail sıralama testleri örnek verilerle yapıldı. Canlı Google ve Gemini çağrıları denenmedi.
