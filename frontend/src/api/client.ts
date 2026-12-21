import type {
  BoardDetail,
  BoardList,
  BoardSummary,
  Task,
  User,
  Priority,
} from "../types";

export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
    public code: string,
  ) {
    super(message);
  }
}
const base = (
  import.meta.env.VITE_API_URL || "http://localhost:8000/api"
).replace(/\/$/, "");
async function request<T>(
  path: string,
  method = "GET",
  data?: unknown,
): Promise<T> {
  const jwt = sessionStorage.getItem("token");
  const response = await fetch(base + path, {
    method,
    headers: {
      ...(jwt ? { Authorization: "Bearer " + jwt } : {}),
      ...(data ? { "Content-Type": "application/json" } : {}),
    },
    body: JSON.stringify(data),
  });
  const result =
    response.status === 204 ? null : await response.json().catch(() => null);
  if (!response.ok) {
    if (jwt && response.status === 401) {
      sessionStorage.removeItem("token");
      if (!path.startsWith("/auth/")) window.location.replace("/login");
    }
    const detail = result?.detail;
    throw new ApiError(
      detail === "email_not_verified"
        ? "Önce e-postanızı doğrulayın."
        : detail || "İşlem başarısız.",
      response.status,
      detail,
    );
  }
  return result;
}
type Credentials = { email: string; password: string };
type Message = { message: string };
async function me() {
  if (!sessionStorage.getItem("token"))
    throw new ApiError("Oturum yok", 401, "session");
  const account = await request<{
    id: number;
    email: string;
    is_verified: boolean;
  }>("/auth/me");
  const user: User = {
    id: String(account.id),
    email: account.email,
    name: account.email.split("@")[0],
    emailVerified: account.is_verified,
  };
  return { user };
}
async function signIn(path: string, data: unknown) {
  const result = await request<{ access_token: string }>(path, "POST", data);
  sessionStorage.setItem("token", result.access_token);
  return me();
}

type Info={description:string,due_date:string|null,due_time:string|null,cover_image:string|null,contact_email:string}
type Row = Info & {location:string;assignee:string;
  id: number;
  title: string;
  description: string;
  priority: Priority;
  due_date: string | null;
  status: "todo" | "done";
  list_id: number;
  parent_task_id: number | null;
};
type Column = Info & { id: number; name: string; position: number; tasks: Row[] };
type Board = Info & { id: number; name: string; lists: Column[] };
type Edit = Partial<
  Pick<
    Task,
    | "title"
    | "description"
    | "priority"
    | "completed"
    | "dueDate"
    | "listId"
    | "subtasks" | "contactEmail" | "coverImage" | "assignee" | "dueTime" | "location"
  >
>;
function info(row:Info){
 return {description:row.description,contactEmail:row.contact_email,coverImage:row.cover_image?.startsWith('data:image/jpeg;base64,') ? row.cover_image : null,dueDate:row.due_date,dueTime:row.due_time,createdAt:"",updatedAt:""}
}
type Group=Pick<BoardDetail,"title"|"description"|"contactEmail"|"coverImage"|"dueDate"|"dueTime">
function group(data:Group){
 return {name:data.title,description:data.description,contact_email:data.contactEmail,cover_image:data.coverImage,due_date:data.dueDate,due_time:data.dueTime}
}
function column(boardId: string, list: Column): BoardList {
  const tasks = list.tasks
    .filter((t) => !t.parent_task_id)
    .map((t, position) => ({
      ...info(t),
      id: String(t.id),
      listId: String(t.list_id),
      boardId,
      position,
      title: t.title,
      description: t.description,
      priority: t.priority,
      dueDate: t.due_date,
      completed: t.status === "done",
      location:t.location,
      assignee:t.assignee,
      subtasks: list.tasks
        .filter((s) => s.parent_task_id === t.id)
        .map((s) => ({
          id: String(s.id),
          title: s.title,
          completed: s.status === "done",
        })),
    }));
  return {
    ...info(list),
    id: String(list.id),
    title: list.name,
    position: list.position,
    boardId,
    tasks,
  };
}
function detail(b: Board): BoardDetail {
  return {
    ...info(b),
    id: String(b.id),
    title: b.name,
    lists: b.lists.map((l) => column(String(b.id), l)),
  };
}
function summary(board: BoardDetail): BoardSummary {
  const tasks = board.lists.flatMap((l) => l.tasks);
  return {
    ...board,
    listCount: board.lists.length,
    taskCount: tasks.length,
    completedCount: tasks.filter((t) => t.completed).length,
  };
}
async function getBoard(id: string) {
  return { board: detail(await request<Board>("/boards/" + id)) };
}
function fields(data: Edit) {
  return {
    title: data.title,
    description: data.description,
    priority: data.priority,
    due_date:data.dueDate,due_time:data.dueTime,location:data.location,assignee:data.assignee,contact_email:data.contactEmail,cover_image:data.coverImage,
    status:
      data.completed === undefined
        ? undefined
        : data.completed
          ? "done"
          : "todo",
    list_id: data.listId ? Number(data.listId) : undefined,
  };
}
async function updateTask(id: string, data: Edit) {
  const { subtasks } = data;
  let parent: Row;
  const changes = fields(data);
  if (Object.values(changes).some((v) => v !== undefined)) {
    parent = await request<Row>("/tasks/" + id, "PATCH", changes);
  } else parent = await request<Row>("/tasks/" + id);
  if (!subtasks) return;
  const url = "/lists/" + parent.list_id + "/tasks";
  const previous = (await request<Row[]>(url)).filter(
    (t) => t.parent_task_id === parent.id,
  );
  for (const child of previous) {
    const next = subtasks.find((s) => s.id === String(child.id));
    if (!next) await request("/tasks/" + child.id, "DELETE");
    else if (
      child.title !== next.title ||
      next.completed !== (child.status === "done")
    ) {
      await request("/tasks/" + child.id, "PATCH", fields(next));
    }
  }
  for (const item of subtasks.filter((s) => !/^\d+$/.test(s.id))) {
    await request(url, "POST", { ...fields(item), parent_task_id: parent.id });
  }
}
export const api = {
  me,
  login: (data: Credentials) => signIn("/auth/login", data),
  googleLogin: (id_token: string) => signIn("/auth/google", { id_token }),
  logout: async () => sessionStorage.removeItem("token"),
  register: async (data: Credentials) => {
    await request("/auth/register", "POST", data);
    return {
      message: "Kayıt tamamlandı. E-postanızdaki bağlantıyı açıp giriş yapın.",
    };
  },
  verifyEmail: (token: string) =>
    request<Message>("/auth/verify-email", "POST", { token }),
  resendVerification: (email: string) =>
    request<Message>("/auth/resend-verification", "POST", { email }),
  forgotPassword: (email: string) =>
    request<Message>("/auth/forgot-password", "POST", { email }),
  resetPassword: ({ token, password }: { token: string; password: string }) =>
    request<Message>("/auth/reset-password", "POST", {
      token,
      new_password: password,
    }),
  listBoards: async () => {
    const boards = await request<{ id: number }[]>("/boards");
    return {
      boards: await Promise.all(
        boards.map(async (b) => summary((await getBoard(String(b.id))).board)),
      ),
    };
  },
  getBoard,
  createOfficeTemplate:async()=>({boards:[summary(detail(await request<Board>('/boards/templates/office','POST')))]}),
  createBoard: async (data:Group) => ({
    board: summary(
      detail(await request<Board>("/boards", "POST", group(data))),
    ),
  }),
  updateBoard: async (id: string, data:Group) => ({
    board: summary(
      detail(await request<Board>("/boards/" + id, "PATCH", group(data))),
    ),
  }),
  deleteBoard: (id: string) => request("/boards/" + id, "DELETE"),
  createList: async (id: string, data:Group) => ({
    list: column(
      id,
      await request<Column>("/boards/" + id + "/lists", "POST", group(data)),
    ),
  }),
  updateList: (id: string, data:Group) =>
    request("/lists/" + id, "PATCH", group(data)),
  deleteList: (id: string) => request("/lists/" + id, "DELETE"),
  createTask: (id: string, data: Edit) =>
    request("/lists/" + id + "/tasks", "POST", fields(data)),
  updateTask,
  deleteTask: (id: string) => request("/tasks/" + id, "DELETE"),
  aiAddTask: async ({
    listId,
    prompt,
  }: {
    listId: string;
    prompt: string;
  }) => ({
    task: await request<Row>("/ai/parse-task", "POST", {
      list_id: Number(listId),
      text: prompt,
    }),
  }),
  aiGenerateSubtasks: async (id: string) => ({
    addedCount: (await request<Row[]>("/ai/tasks/" + id + "/subtasks", "POST"))
      .length,
  }),
};
