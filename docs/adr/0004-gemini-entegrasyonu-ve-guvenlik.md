# ADR 0004 · Gemini entegrasyonu ve prompt injection savunması

**Karar** · Kabul edildi  
**Tarih** · 20 Aralık 2026

## Bağlam

“Cuma’ya kadar sunumu hazırla, acil” gibi serbest metinlerden görev oluştururken kullanıcı girdisi modele yanıltıcı talimatlar verebilir. Modelin çıktısı hatalı bir tarih veya geçersiz bir öncelik içerebilir.

## Karar

1. [Gemini istemcisi](../../backend/app/ai/gemini.py) yalnızca sunucuda çalışır. Model ve anahtar ayarlardan alınır. Göreli tarihler için İstanbul’un güncel tarihi sistem talimatına eklenir.
2. [İstek şeması](../../backend/app/schemas/ai.py) görev metnini 1–500 karakterle sınırlar. Alt görevler için mevcut başlık ve açıklamanın birleşiminden ilk 500 karakter alınır.
3. Kullanıcı verisi JSON olarak kodlanır. Açılı parantezler kaçırılır. Metin `<veri>` etiketleri arasında, sistem talimatından ayrı gönderilir.
4. Modelden JSON şemasına uygun yanıt istenir. Pydantic, yeni görevi veya 3–6 alt görev başlığını doğrular. Geçersiz model yanıtında API 502 döndürür ve kayıt oluşturmaz. Model çıktısı kod olarak çalıştırılmaz.
5. [Servis](../../backend/app/services/assistant.py) iki işlem için kullanıcı başına 60 saniyede 10 çağrılık ortak sınır uygular. Sayaç süreç belleğindedir.

| Alternatif | Neden seçilmedi? |
|---|---|
| Gemini’ye tarayıcıdan istek göndermek | API anahtarı istemciye ulaşır. |
| Serbest yanıtı düzenli ifadelerle ayrıştırmak | Farklı yanıt biçimlerinde alanlar kaybolabilir. |
| Yalnızca anahtar kelimelerle tarih ve öncelik belirlemek | Farklı Türkçe ifade biçimleri için sürekli yeni kural gerekir. |

## Sonuçlar

Şema denetimi veri biçimini sınırlar. Geçerli görünen yanlış bir tarih veya yanıltıcı bir başlık yine de üretilebilir. Kullanıcı görevi düzenleyebilir. [Testler](../../backend/tests/integration/test_ai.py) sağlayıcıyı taklit eder. Canlı modelin doğruluğunu ölçmez.
