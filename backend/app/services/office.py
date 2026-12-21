from datetime import datetime, timedelta
from zoneinfo import ZoneInfo

from app.models.entities import Board, Task, TaskList

ROOM = "/covers/office_meeting_room_1797874766968.jpg"
DESK = "/covers/office_analytics_desk_1797874766980.jpg"
TEAM = "/covers/office_team_workshop_1797874765910.jpg"
STUDIO = "/covers/office_marketing_studio_1797874772647.jpg"


def office_board(owner):
    today = datetime.now(ZoneInfo("Europe/Istanbul")).date()
    board = Board(
        name="Haftalık Ofis Operasyonu",
        owner_id=owner,
        cover_image=ROOM,
        description="Toplantı odaları, günlük koordinasyon, bütçe ve ekip içi işleyiş planı.",
        contact_email="operasyon@example.org",
        due_date=today + timedelta(days=5),
        due_time="18:00",
    )
    for i, name in enumerate(
        ["Bugün & Acil", "Planlanan İşler", "Devam Eden", "Tamamlandı"]
    ):
        board.lists.append(TaskList(name=name, position=i))
    urgent, planned, ongoing, done = board.lists
    urgent.description = "Gün içinde tamamlanması gereken öncelikli işler"
    urgent.due_date = today
    urgent.due_time = "17:30"
    urgent.contact_email = "acil@example.org"
    urgent.tasks = [
        Task(
            title="Yönetim kurulu haftalık brifingi",
            cover_image=ROOM,
            description="Geçen haftanın hedeflerini, geciken teslimleri ve bütçe sapmalarını özetle.",
            priority="high",
            due_date=today,
            due_time="10:00",
            location="Toplantı Odası A · 5. Kat",
            assignee="Deniz Kaya",
            contact_email="deniz@example.org",
        ),
        Task(
            title="Müşteri değerlendirme notlarını paylaş",
            due_date=today,
            due_time="15:00",
            priority="high",
        ),
        Task(title="Haftalık izinleri kontrol et", priority="low"),
        Task(title="Toplantı salonunu ayırt", due_date=today),
    ]
    planned.tasks = [
        Task(
            title="Aylık gelir-gider analizi toplantısı",
            cover_image=DESK,
            description="Ay kapanışından önce departman harcamalarını ve bütçeyi karşılaştır.",
            due_date=today + timedelta(days=2),
            due_time="14:30",
            location="Analiz Odası · 4. Kat",
            assignee="Kerem Öztürk",
            contact_email="kerem@example.org",
        ),
        Task(title="Ekip atölyesinin programını hazırla", cover_image=TEAM),
        Task(title="Yeni çalışanlar için karşılama planı", priority="low"),
    ]
    ongoing.tasks = [
        Task(
            title="Marka sunumunu güncelle",
            location="Tasarım Stüdyosu · 4. Kat",
            assignee="Deniz Kaya",
            cover_image=STUDIO,
            due_date=today + timedelta(days=1),
        ),
        Task(
            title="Yıllık siber güvenlik eğitimini tamamla",
            priority="high",
            location="Eğitim portalı",
            description="Eğitim videolarını izle ve kısa değerlendirmeyi yanıtla.",
            due_date=today + timedelta(days=2),
            due_time="16:00",
        ),
    ]
    done.tasks = [
        Task(
            title="Müşteri memnuniyeti anketini özetle",
            status="done",
            assignee="Selin Aydın",
            location="Merkez Ofis",
            description="Yanıtları sınıflandır ve sonuçları ekip liderleriyle paylaş.",
            due_date=today - timedelta(days=2),
            due_time="15:30",
        ),
        Task(
            title="Ofis kahve ve su siparişi",
            status="done",
            priority="low",
            description="Mutfak stoklarını kontrol et ve tedarik listesini tamamla.",
            due_date=today - timedelta(days=1),
        ),
    ]
    return board
