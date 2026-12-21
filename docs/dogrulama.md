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

## Ders sürümünün doğrulaması

- Python 3.12, pytest ve pytest-cov ile `36 passed, 1 warning in 28.06s` sonucu alındı. Uygulama kapsamı %99. Toplam 724 ifadeden 7 tanesi çalışmadı.
- Ruff, beş Node testi, TypeScript ve Vite üretim derlemesi geçti.
- Çalışan API üzerinde deneme kullanıcısı doğrulamadan önce giriş yaptı. Pano isteği 403 döndü. Yerel geliştirme postasındaki bağlantı için API ilk kullanımda 200, ikinci kullanımda 400 döndü.
- Şifre değişiminden sonra önceki JWT reddedildi. Yeni şifreyle açılan oturumda görev tekrar okundu. SQLite dosyasında oluşturulan kayıt bulundu. Bütünlük ve yabancı anahtar denetimlerinde hata çıkmadı.
- Önizlemede 18 kartlı bir sütunla Pano ve Ayrıntılar ekranları denendi. Giriş ekranında istemci kimliği olmadığı için Google düğmesi görünmedi.
- Google kimlik doğrulama testlerinde doğrulayıcı taklit edildi. Canlı Google, SMTP ve Gemini çağrılarının başarısı doğrulanmadı. GitHub PR sayısı, depo görünürlüğü ve SonarCloud derecesi için dış servis kayıtları gerekli.
