# ADR 0001 · Katmanlı mimari (router, service, repository)

**Karar** · Kabul edildi  
**Tarih** · 20 Aralık 2026

## Bağlam

Bir görev başka bir kullanıcının listesinde olabilir. Aynı sahiplik kontrolünü her HTTP işleminde yeniden yazmak, bir uç noktada kontrolün unutulmasına yol açabilir.

## Karar

**Router → service → repository** sırasını kullandık. Örneğin bir görev okunurken FastAPI, `Depends` ile servis ve oturum bağımlılıklarını sağlar. [Workspace.task](../../backend/app/services/workspace.py) görevden listeye, listeden panoya gider. Pano sahibinin kimliğini oturumdaki kullanıcıyla karşılaştırır. [Store](../../backend/app/repositories/store.py) veriyi SQLAlchemy ile okur.

| Alternatif | Neden seçilmedi? |
|---|---|
| Bütün işlemleri router içinde yazmak | Sahiplik kuralı farklı HTTP işlemleri arasında tekrarlanır. |
| Her kullanım için ayrı arayüz ve adaptör tanımlamak | Tek veritabanı ve az sayıda servis için fazladan bakım gerektirir. |

## Sonuçlar

Sahiplik kuralını görev, liste ve yapay zekâ işlemleri paylaşır. Bir alan değiştiğinde şema, servis ve modelin birlikte güncellenmesi gerekebilir.

[Bağımlılıklar](../../backend/app/core/dependencies.py) · [Görev API’si](../../backend/app/api/tasks.py)
