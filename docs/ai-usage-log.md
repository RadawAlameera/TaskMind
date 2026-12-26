# Yapay Zekâ Kullanım Günlüğü

Bu günlük, TaskMind için hangi önerilerin uygulandığını, hangilerinin reddedildiğini ve kararların nasıl kontrol edildiğini gösterir. İlk planlama kayıtları proje sahibinin notlarına dayanır. Uygulama değişiklikleri için Git geçmişine ve testlere bağlantılar verildi.

| Araç | Kullanım |
|---|---|
| Claude | Proje seçenekleri, ders ölçütleri, geliştirme talimatları ve belge taslakları |
| OpenAI Codex | FastAPI ve React entegrasyonu, arayüz düzenlemeleri, testler, CI ve belge kontrolü |
| Google Gemini API | Uygulama içinde görev ayrıştırma ve alt görev oluşturma. Testlerde model yanıtları taklit edildi. |

## K1 · Proje seçimi

**20 Aralık 2026 · Claude · Kısmen kabul**

- **Amaç** — Kısa sürede geliştirilebilecek ve sınıfta gösterilebilecek bir proje seçmek.
- **Öneri** — Görev yöneticisi, belge asistanı, CV Bank benzeri bir uygulama ve MCP sunucusu değerlendirildi.
- **Karar** — RAG tabanlı belge asistanı yerine görev yöneticisi seçildi. Tek bir senaryoda hem veri ilişkilerini hem de yapay zekâ kullanımını göstermek mümkündü.
- **Kontrol** — İlk öneriden sonra ders ölçütleri tekrar incelendi ve gereksinimler bu ölçütlere göre daraltıldı.

## K2 · Kalite ve güvenlik kapsamı

**20 Aralık 2026 · Claude · Kabul**

- **Amaç** — Uygulama özelliklerinin yanında güvenlik ve kalite kontrollerini planlamak.
- **Öneri** — JWT, girdi doğrulaması, CI, Docker, SonarCloud ve mimari karar kayıtları.
- **Karar** — Bu başlıklar plana alındı. Sürükle bırak ve bildirimler sonraya bırakıldı.
- **Kontrol** — [CI](../.github/workflows/ci.yml) ve [SonarCloud iş akışı](../.github/workflows/sonar.yml) ayrı değerlendirildi. CI çalıştı. GitHub’daki isteğe bağlı tarama işi atlandı. Daha sonra [SonarQube Cloud otomatik analizi](dogrulama.md#sonarqube-cloud) tamamlandı.

## K3 · Geliştirme talimatları

**20 Aralık 2026 · Claude · Kabul**

- **Amaç** — Veritabanı, backend ve arayüzün aynı sözleşmeyle geliştirilmesini sağlamak.
- **Öneri** — Teknolojileri, katmanları, API alanlarını, güvenlik kurallarını ve teslim adımlarını yazılı hale getirmek.
- **Karar** — Ortak sözleşme [PROJE.md](PROJE.md) içinde saklandı.
- **Kontrol** — [Sözleşme testleri](../backend/tests/integration/test_contract.py) ve istemcinin alan dönüşümleri incelendi.

## K4 · Doğrulanmamış sonuçları reddetme

**22 Aralık 2026 · Sonuçların doğrulandığı tarih · Ret**

- **Amaç** — Sunumda çalıştırılabilen bir uygulama ve kanıtlanabilir ölçümler göstermek.
- **Sorun** — İlk tanıtım sayfasında gösterilen “38 test”, “%94 kapsam” ve “MERGED” ifadelerinin çalıştırma kaydı yoktu. Bunlar proje sonucu olarak kullanılmadı.
- **Karar** — Tanıtım sayfası reddedildi. Test ve birleştirme durumu için araç çıktısı şartı getirildi.
- **Kontrol** — [Yerel ölçümde](dogrulama.md) 36 test geçti, 1 uyarı alındı ve kapsam %99 çıktı. Kaynak deponun PR kayıtları artık gizli. [Birleştirme commitleri](https://github.com/RadawAlameera/TaskMind/commits/f348e4b/) aktarılan geçmişte görülebilir.

## K5 · Arayüz ve kapsam düzeltmeleri

**21–22 Aralık 2026 · OpenAI Codex · Kısmen kabul**

- **Amaç** — Mevcut arayüzü görev yönetimi için uyarlamak.
- **Çıktı** — Ofis panosu, Gmail paneli, takvim ve sade kart görünümü denendi. Gmail için canlı bağlantı kurulamadı.
- **Karar** — Pano ve Ayrıntılar korundu. Ders dışı kapsam ve ek erişim ihtiyacı nedeniyle Gmail istemcisi ve takvim [kaynak koddan çıkarıldı](https://github.com/RadawAlameera/TaskMind/commit/f748c05). Alternatifler [ADR 0005](adr/0005-kapsam-karari.md) içinde karşılaştırıldı.
- **Kontrol** — [Başlık ve kaydırma düzeltmesinden](https://github.com/RadawAlameera/TaskMind/commit/34bd255) sonra 18 kartlı bir listede son göreve tarayıcıdan erişildi.

## K6 · Frontend taslağının kullanımı

**21 Aralık 2026 · React taslağı ve OpenAI Codex · Kısmen kabul**

- **Amaç** — Sağlanan React ve TypeScript arayüzünü mevcut FastAPI servisine bağlamak.
- **Karar** — `taskmind.zip` içindeki arayüz temel alındı. Taslağın sunucu kodu kullanılmadı. [API istemcisi](../frontend/src/api/client.ts) ekranlardaki `completed` değerini sunucudaki `status` alanına dönüştürecek şekilde uyarlandı.
- **Kontrol** — [Entegrasyon değişikliği](https://github.com/RadawAlameera/TaskMind/commit/0573943), tarayıcıdaki görev akışı, Node testleri, TypeScript kontrolü ve Vite derlemesi incelendi.

## K7 · README ve karar kayıtları

**22 Aralık 2026 · Claude ve OpenAI Codex · Kısmen kabul**

- **Amaç** — Ders için kurulum, test ve mimari kararları belgelemek.
- **Çıktı** — README, beş karar kaydı, kullanım günlüğü ve PR şablonu taslakları.
- **Karar** — Doğrulanmayan kalite notu çıkarıldı. JWT iptali, portlar ve doğrulama bağlantılarının süreleri uygulamayla eşleştirildi.
- **Kontrol** — [README değişikliği](https://github.com/RadawAlameera/TaskMind/commit/d047a05) ile [Compose dosyası](../docker-compose.yml), [güvenlik kodu](../backend/app/core/security.py) ve [e-posta bağlantıları](../backend/app/services/links.py) karşılaştırıldı.

## K8 · Ürün içinde Gemini kullanımı

**21 Aralık 2026 · Gemini entegrasyonu · Kabul**

- **Amaç** — Cümleden görev çıkarmak ve bir ana görevi alt görevlere bölmek.
- **Karar** — Kullanıcı metni sistem talimatından ayrıldı, 500 karakter sınırı kondu ve JSON çıktısı Pydantic ile doğrulandı. [ADR 0004](adr/0004-gemini-entegrasyonu-ve-guvenlik.md) alternatifleri ve kalan riskleri açıklar.
- **Kontrol** — [Entegrasyon testlerinde](../backend/tests/integration/test_ai.py) model yanıtları taklit edildi. Anahtar olmadan çalışan sunucuda iki istek de HTTP 503 döndürdü. Canlı model başarısı ölçülmedi.

## K9 · Pano ve Ayrıntılar görünümlerinde öncelik filtresi

OpenAI Codex, görev önceliğini arama ve tamamlanma durumuyla birlikte süzen kodu, testleri ve belge güncellemesini hazırladı. Seçim iki görünümde aynı React durumunu kullanır. Filtre görev kayıtlarını değiştirmez.

Codex mevcut filtre testine birleşik seçim, boş sonuç ve sıralamanın korunması kontrollerini ekledi. Beş frontend testi, TypeScript denetimi ve Vite derlemesi geçti. Görünümler arası geçiş tarayıcıda henüz sınanmadı.

## K10 · Test sonuçlarının incelenmesi

OpenAI Codex, GitHub Actions iş akışına elle başlatma seçeneği ve test özetleri ekledi. README üzerinden testlere, birleştirilen PR’lara ve commit geçmişine erişim sağladı. Yerel test sonuçları ile GitHub üzerinde çalıştırılan işlerin sonuçları ayrı gösterilir.

## Gizlilik ve doğrulama

Günlüğe parola, API anahtarı veya bağlantı belirteci yazılmadı. Yerel `.env` Git tarafından yok sayılır. [Test ve doğrulama notları](dogrulama.md) yerel sonuçları ve doğrulanamayan dış hizmetleri ayırır.

[Proje README](../README.md) · [Mimari kararlar](adr/README.md)
