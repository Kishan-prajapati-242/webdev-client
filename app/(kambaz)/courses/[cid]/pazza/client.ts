import { api } from "../../client";

export type Folder = { _id: string; name: string; course: string; position?: number };
export type Post = { _id: string; author: string; authorName: string; authorRole: string; type: "QUESTION" | "NOTE";
  summary: string; details: string; folders: string[]; visibleTo: string[]; viewedBy: string[];
  resolved: boolean; answered: boolean; createdAt: string };
export type Answer = { _id: string; author: string; authorName: string; authorRole: string; text: string; createdAt: string };
export type Discussion = { _id: string; parent: string | null; author: string; authorName: string;
  text: string; resolved: boolean; createdAt: string };
export type Detail = Post & { answers: Answer[]; discussions: Discussion[] };
export type Stats = { unread: number; unanswered: number; posts: number;
  instructorResponses: number; studentResponses: number; students: number };
const base = (cid: string) => `/api/courses/${encodeURIComponent(cid)}/pazza`;
const item = (cid: string, post: string) => `${base(cid)}/posts/${encodeURIComponent(post)}`;
export const folders = async (cid: string) => (await api.get<Folder[]>(`${base(cid)}/folders`)).data;
export const addFolder = async (cid: string, name: string) => (await api.post(`${base(cid)}/folders`, { name })).data;
export const renameFolder = async (cid: string, id: string, name: string) => (await api.put(`${base(cid)}/folders/${encodeURIComponent(id)}`, { name })).data;
export const removeFolder = async (cid: string, id: string) => (await api.delete(`${base(cid)}/folders/${encodeURIComponent(id)}`)).data;
export const reorderFolders = async (cid: string, ids: string[]) =>
  (await api.put<Folder[]>(`${base(cid)}/folders/order`, { ids })).data;
export const posts = async (cid: string) => (await api.get<Post[]>(`${base(cid)}/posts`)).data;
export const detail = async (cid: string, id: string) => (await api.get<Detail>(item(cid, id))).data;
export const addPost = async (cid: string, body: object) => (await api.post<Post>(`${base(cid)}/posts`, body)).data;
export const editPost = async (cid: string, id: string, body: object) => (await api.put<Post>(item(cid, id), body)).data;
export const setResolved = async (cid: string, id: string, resolved: boolean) =>
  (await api.put<Post>(`${item(cid, id)}/resolution`, { resolved })).data;
export const deletePost = async (cid: string, id: string) => (await api.delete(item(cid, id))).data;
export const addAnswer = async (cid: string, id: string, text: string) => (await api.post(`${item(cid, id)}/answers`, { text })).data;
export const editAnswer = async (cid: string, id: string, aid: string, text: string) =>
  (await api.put(`${item(cid, id)}/answers/${encodeURIComponent(aid)}`, { text })).data;
export const deleteAnswer = async (cid: string, id: string, aid: string) =>
  (await api.delete(`${item(cid, id)}/answers/${encodeURIComponent(aid)}`)).data;
export const addDiscussion = async (cid: string, id: string, text: string, parent?: string) =>
  (await api.post(`${item(cid, id)}/discussions`, { text, parent })).data;
export const editDiscussion = async (cid: string, id: string, did: string, body: object) =>
  (await api.put(`${item(cid, id)}/discussions/${encodeURIComponent(did)}`, body)).data;
export const deleteDiscussion = async (cid: string, id: string, did: string) =>
  (await api.delete(`${item(cid, id)}/discussions/${encodeURIComponent(did)}`)).data;
export const stats = async (cid: string) => (await api.get<Stats>(`${base(cid)}/stats`)).data;
