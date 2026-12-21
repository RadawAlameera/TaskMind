import { CalendarDays, Clock3 } from "lucide-react";
export function Due({ date, done }: { date: string; done: boolean }) {
  const today = new Date();
  const end = new Date(date + "T00:00:00");
  const days = Math.round(
    (end.getTime() - today.setHours(0, 0, 0, 0)) / 86400000,
  );
  const alert = done || days > 2 ? "" : days < 0 ? "late" : "soon";
  const text = end.toLocaleDateString("tr-TR", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
  const label =
    alert === "late"
      ? "Gecikti · " + text
      : alert === "soon"
        ? ["Bugün", "Yarın", "2 gün kaldı"][days]
        : text;
  return (
    <time className={alert} dateTime={date} title={text}>
      {alert ? <Clock3 /> : <CalendarDays />}
      {label}
    </time>
  );
}
