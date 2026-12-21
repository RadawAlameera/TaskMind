export type Board = { id: number; name: string };
export type Column = Board & { position: number; tasks: Task[] };
export type Task = {
  id: number;
  title: string;
  description: string;
  status: string;
  priority: string;
  due_date: string | null;
  list_id: number;
  parent_task_id: number | null;
};
export async function api<T>(
  path: string,
  method = "GET",
  body?: unknown,
): Promise<T> {
  const token = sessionStorage.getItem("token");
  const response = await fetch(
    (import.meta.env.VITE_API_URL || "http://localhost:8000") + path,
    {
      method,
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: "Bearer " + token } : {}),
      },
      body: JSON.stringify(body),
    },
  );
  if (response.status === 401 && token) {
    sessionStorage.clear();
    location.reload();
  }
  if (!response.ok)
    throw new Error(
      (await response.json().catch(() => null))?.detail || "İşlem başarısız.",
    );
  return response.status === 204 ? (undefined as T) : response.json();
}
