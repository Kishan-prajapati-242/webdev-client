import axios from "axios";

export const HTTP_SERVER = (process.env.NEXT_PUBLIC_HTTP_SERVER || "http://localhost:4000").replace(/\/+$/, "");
const api = axios.create({ baseURL: HTTP_SERVER, timeout: 120000 });
export type ConnectionStatus = { mongo: boolean; configured: boolean; connected: boolean; note: string };
export type Todo = { _id: string; id: string; title: string; description: string; completed: boolean };
export type TodoDraft = Pick<Todo, "title" | "description" | "completed">;

export const getStatus = async () => (await api.get<ConnectionStatus>("/lab6/status")).data;
export const findTodos = async (completed?: boolean) => (await api.get<Todo[]>("/lab6/todos", {
  params: completed === undefined ? {} : { completed },
})).data;
export const findTodo = async (id: string) => (await api.get<Todo>(`/lab6/todos/${encodeURIComponent(id)}`)).data;
export const createTodo = async (todo: TodoDraft) => (await api.post<Todo>("/lab6/todos", todo)).data;
export const updateTodo = async (id: string, changes: Partial<TodoDraft>) =>
  (await api.put<Todo>(`/lab6/todos/${encodeURIComponent(id)}`, changes)).data;
export const deleteTodo = async (id: string) => (await api.delete<Todo>(`/lab6/todos/${encodeURIComponent(id)}`)).data;
