# 25 dakikalık savunma planı

| Süre | Gösterim | Açıklanacak karar |
|---|---|---|
| 0–3 dk | Yeni hesap aç, yerel .eml bağlantısını doğrula, giriş yap ve pano ve iki liste oluştur. | Kullanıcının verileri pano üzerinden ayrılır. |
| 3–7 dk | Görev ekle, düzenleme simgesine tıkla, tarih ve hedef listeyi değiştir. | Tarayıcı PATCH gönderir, servis hedef panoyu doğrular, SQLAlchemy kaydeder. |
| 7–11 dk | README diyagramı ve workspace.py içindeki task metodunu aç. | Görevden listeye ve panoya gitmenin sahiplik kontrolünü nasıl sağladığını göster. |
| 11–15 dk | test_auth.py içindeki iki hesaplı testi çalıştır. | JWT kimliği belirler. Bir kayda erişim hakkını servis kontrol eder. |
| 15–20 dk | Gemini ile görev ekle ve alt görevlere böl. | Sistem talimatı, veri sınırı, JSON şeması ve kayıt sırasını göster. Anahtar yoksa test_ai.py içindeki mock akışını açıkça belirt. |
| 20–23 dk | pytest kapsamını ve CI dosyasını göster. | Satır kapsamının hangi hataları yakalayamayacağını anlat. |
| 23–25 dk | Sınırlamaları ve soruları ele al. | SQLite, bellek içi kota, JWT süresi ve canlı Gemini doğrulamasını tartış. |

## Prova soruları

**Neden 404?** Başkasının kaydının varlığını açıklamamak için eksik ve erişilemeyen kayıt aynı yanıtı verir.

**Alt görevler neden ayrı tabloda değil?** Başlık, tarih, durum ve öncelik alanları ortaktır. parent_task_id boş olduğunda görev ana görevdir.

**JSON şeması doğru tarih garantisi verir mi?** Şema biçimi kontrol eder. Model yanlış cumayı seçebilir. Kullanıcı tarihi düzenleyebilir.

**Mock neyi kanıtlar?** Örnek yanıt karşısında uygulamanın doğrulama ve kayıt davranışını gösterir. API anahtarının veya model erişiminin çalıştığını göstermez.

**Bir testi nasıl izole ederim?** backend dizininde `python -m pytest tests/integration/test_auth.py::test_private -v` ile yalnızca sahiplik testini çalıştır.

**Bağlantı neden tek kullanımlık?** Servis özeti ve süreyi kontrol ederek used_at alanını tek bir koşullu güncellemeyle işaretler. Kullanıcı güncellemesiyle aynı işlemde kaydedildiği için ikinci istek aynı kaydı tüketemez.

**Google kimliği ve TaskMind oturumu nasıl ayrılır?** Google ID token yalnızca Google girişinde kabul edilir. Sunucu doğrulamayı bitirdikten sonra uygulamanın kendi JWT belirtecini verir.

**Şifre değişince eski oturum neden kapanır?** JWT içindeki sürüm kullanıcının güncel token_version alanıyla karşılaştırılır. Şifre değişikliği bu alanı artırır.
