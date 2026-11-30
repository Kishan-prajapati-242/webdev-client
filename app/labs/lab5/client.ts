import axios from "axios";
export const HTTP_SERVER = process.env.NEXT_PUBLIC_HTTP_SERVER || "http://localhost:4000";
export const server = axios.create({ baseURL: HTTP_SERVER, timeout: 120000 });
export type Todo = { id: number; title: string; description: string; completed: boolean; status: string };
export type LabAssignment = { id: number; title: string; description: string; due: string; completed: boolean; score: number };
export type LabModule = { id: string; name: string; description: string; course: string };
export const getAssignment = async () => (await server.get<LabAssignment>("/lab5/assignment")).data;
export const changeAssignmentTitle = async (title: string) => (await server.get<LabAssignment>(`/lab5/assignment/title/${encodeURIComponent(title)}`)).data;
export const getModule = async () => (await server.get<LabModule>("/lab5/module")).data;
export const getTodos = async () => (await server.get<Todo[]>("/lab5/todos")).data;
export const getCompletedTodos = async () => (await server.get<Todo[]>("/lab5/todos?completed=true")).data;
export const addTodo = async (todo: Pick<Todo, "title" | "description" | "completed">) => (await server.post<Todo>("/lab5/todos", todo)).data;
export const updateTodo = async (todo: Todo) => (await server.put<Todo>(`/lab5/todos/${todo.id}`, todo)).data;
export const deleteTodo = async (id: number) => (await server.delete(`/lab5/todos/${id}`)).data;
export const fetchHello = async () => {
  const response = await fetch("/api/lab5/hello");
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return (await response.json()) as { message: string };
};
