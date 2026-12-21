from collections import defaultdict, deque
from threading import Lock
from time import monotonic

from fastapi import Depends, HTTPException

from app.ai import gemini
from app.models.entities import Task
from app.schemas.ai import Steps
from app.schemas.items import Draft
from app.services.workspace import Workspace

calls = defaultdict(deque)
lock = Lock()


def limit(owner):
    with lock:
        now = monotonic()
        queue = calls[owner]
        while queue and queue[0] <= now - 60:
            queue.popleft()
        if len(queue) >= 10:
            raise HTTPException(
                429,
                "Bir dakika içinde en fazla 10 yapay zekâ isteği gönderebilirsiniz.",
            )
        queue.append(now)


class Assistant:
    def __init__(self, ws: Workspace = Depends()):
        self.ws = ws

    def create(self, key, data):
        self.ws.column(key)
        limit(self.ws.owner)
        draft = gemini.generate(
            data.text,
            "Başlık, öncelik ve son tarihi çıkar. Varsayılan öncelik medium, tarih yoksa null.",
            Draft,
        )
        return self.ws.add_task(key, draft)

    def split(self, key):
        task = self.ws.task(key)
        if task.parent_task_id or self.ws.store.children(key):
            raise HTTPException(
                409, "Yalnızca alt görevi olmayan ana görevler bölünebilir."
            )
        limit(self.ws.owner)
        text = (task.title + "\n" + task.description)[:500]
        result = gemini.generate(
            text, "Görev için 3-6 somut alt görev başlığı yaz.", Steps
        )
        rows = [
            Task(title=title, list_id=task.list_id, parent_task_id=key)
            for title in result.titles
        ]
        self.ws.store.save(*rows)
        return rows
