# ADR 0005 · Kapsam - ders dışı entegrasyonların çıkarılması

**Karar** · Kabul edildi

**Tarih** · 22 Aralık 2026

## Bağlam

Ofis arayüzü taslağında Gmail gelen kutusu vardı. TaskMind’e uyarlanan sürümde istemci kimliği ayarlanmadığı için gerçek posta kutusuyla bağlantı doğrulanamadı. Takvim de ayrı bir görünüm olarak eklenmişti. İki özellik de dersin temel görev akışının dışındaydı.

## Karar

[22 Aralık değişikliğinde](https://github.com/RadawAlameera/TaskMind/commit/f748c05) Gmail paneli, posta kutusu istemcisi, erişim kapsamı, ilgili testler ve takvim bileşeni kaynak koddan çıkarıldı. Görevlerin tarih ve saat alanları ile Pano ve Ayrıntılar görünümleri korundu. Google kimlik doğrulaması ve uygulamanın doğrulama e-postaları, posta kutusu okumadan bağımsızdır.

| Alternatif | Neden seçilmedi? |
|---|---|
| Yalnızca menü düğmelerini gizlemek | Kullanılmayan izin ve istemci kodu projede kalırdı. |
| Gmail bağlantısını yapılandırıp sürdürmek | Kullanıcı postalarına erişim ve ek izin yönetimi gerektirirdi. |
| Takvimi ayrı ekran olarak tutmak | Aynı teslim tarihleri için bir görünümü daha sınamak gerekirdi. |

## Sonuçlar

Sunumda e-postadan görev oluşturma veya takvim akışı bulunmuyor. Görevler formdan veya Gemini yapılandırıldığında doğal dilde eklenebilir.

[Çalışma alanı](../../frontend/src/components/WorkspaceView.tsx) · [Pano görünümleri](../../frontend/src/components/FocusBoard.tsx)
