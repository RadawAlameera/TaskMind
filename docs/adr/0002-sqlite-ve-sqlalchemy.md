# ADR 0002 · Veritabanı olarak SQLite ve SQLAlchemy

**Karar** · Kabul edildi  
**Tarih** · 20 Aralık 2026

## Bağlam

Kullanıcı, pano, liste, görev ve alt görevler arasındaki ilişkilerin yerel çalıştırmada ve testlerde korunması gerekiyor.

## Karar

SQLite ve SQLAlchemy 2.x kullanıyoruz. [Bağlantı kodu](../../backend/app/core/database.py) her SQLite bağlantısında yabancı anahtar denetimini etkinleştirir. Uygulama sorgularını ORM üzerinden yürütür. [Şema geçişi](../../backend/app/repositories/migrate.py) eski tabloları inceleyip gerektiğinde sütun ekler veya kullanıcı tablosunu yeniden oluşturur.

| Alternatif | Neden seçilmedi? |
|---|---|
| PostgreSQL | Yerel sunum ve geliştirme için ayrı bir veritabanı servisi gerektirir. |
| MongoDB | Pano sahipliği ve alt görev ilişkileri için mevcut yabancı anahtar düzeninden vazgeçmek gerekirdi. |

## Sonuçlar

Yerel veriler dosyada, Compose verileri `storage` biriminde, test verileri bellekte tutulur. SQLite aynı anda yazan istemci sayısı arttığında darboğaz oluşturabilir. PostgreSQL’e geçişte bağlantı ayarları, veri taşıma kodu ve testler yeniden değerlendirilmeli.

[Modeller](../../backend/app/models/entities.py) · [Test veritabanı](../../backend/tests/conftest.py)
