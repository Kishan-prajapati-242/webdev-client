"use client";
import { useState, type FormEvent } from "react";
import { createTodo, deleteTodo, findTodo, findTodos, HTTP_SERVER, updateTodo, type Todo } from "./client";

export default function Todos() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [filter, setFilter] = useState<"all" | "completed">("all");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [selected, setSelected] = useState<Todo | null>(null);

  async function load(next = filter) {
    const rows = await findTodos(next === "completed" ? true : undefined);
    setTodos(rows); setFilter(next); setLoaded(true);
  }

  async function run(action: () => Promise<void>) {
    setBusy(true); setError(""); setMessage("");
    try { await action(); }
    catch { setError("The request failed. Check the MongoDB connection and try again."); }
    finally { setBusy(false); }
  }

  function clearDraft() { setTitle(""); setDescription(""); setEditingId(null); }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!title.trim()) return;
    await run(async () => {
      if (editingId) {
        const updated = await updateTodo(editingId, { title: title.trim(), description });
        if (selected?._id === editingId) setSelected(updated);
      } else {
        await createTodo({ title: title.trim(), description, completed: false });
      }
      clearDraft(); await load("all"); setMessage(editingId ? "Todo updated." : "Todo saved to MongoDB.");
    });
  }

  return <section id="wd-lab6-todos" className="wd-lab6-panel">
    <h3>Lab 6 todos (Mongoose CRUD)</h3>
    <p>Find, create, edit, complete, and delete documents in the database. Reload the page and find all to check persistence.</p>
    <div className="wd-lab6-actions">
      <button type="button" disabled={busy} onClick={() => void run(() => load("all"))}>Find all</button>
      <button type="button" disabled={busy} onClick={() => void run(() => load("completed"))}>Find completed</button>
      <a href={`${HTTP_SERVER}/lab6/todos`} target="_blank" rel="noreferrer">Todos API</a>
      <a href={`${HTTP_SERVER}/lab6/todos?completed=true`} target="_blank" rel="noreferrer">Completed API</a>
    </div>
    <form className="wd-lab6-form" onSubmit={(event) => void save(event)}>
      <label htmlFor="wd-lab6-title">Title</label>
      <input id="wd-lab6-title" placeholder="New todo" value={title} required maxLength={300} onChange={(event) => setTitle(event.target.value)} />
      <label htmlFor="wd-lab6-description">Description</label>
      <textarea id="wd-lab6-description" value={description} maxLength={2000} rows={2} onChange={(event) => setDescription(event.target.value)} />
      <div className="wd-lab6-actions">
        <button type="submit" disabled={busy || !title.trim()}>{editingId ? "Update" : "Create"}</button>
        {editingId && <button type="button" className="secondary" onClick={clearDraft} disabled={busy}>Cancel</button>}
      </div>
    </form>
    {error && <p role="alert" className="wd-lab6-error">{error}</p>}
    {message && <p role="status" className="wd-lab6-ok">{message}</p>}
    {busy && <p role="status">Working...</p>}
    <h4>{filter === "completed" ? "Completed todos" : "All todos"}{loaded ? ` (${todos.length})` : ""}</h4>
    {!loaded && <p>Click Find all to load the database.</p>}
    {loaded && todos.length === 0 && <p>No todos in this view.</p>}
    <ul className="wd-lab6-list">{todos.map((todo) => <li key={todo._id}>
      <div className="wd-lab6-todo-info"><label><input type="checkbox" checked={todo.completed} disabled={busy}
        onChange={(event) => { const completed = event.target.checked; void run(async () => {
          const updated = await updateTodo(todo._id, { completed });
          if (selected?._id === todo._id) setSelected(updated);
          await load(); setMessage("Todo updated.");
        }); }} /> <span>{todo.title}</span></label>
        {todo.description && <p>{todo.description}</p>}
      </div>
      <div className="wd-lab6-actions">
        <button type="button" className="secondary" disabled={busy} onClick={() => void run(async () => setSelected(await findTodo(todo._id)))}>Find by ID</button>
        <button type="button" className="secondary" disabled={busy} onClick={() => { setEditingId(todo._id); setTitle(todo.title); setDescription(todo.description ?? ""); }}>Edit</button>
        <button type="button" disabled={busy} onClick={() => void run(async () => {
          await deleteTodo(todo._id); if (selected?._id === todo._id) setSelected(null);
          if (editingId === todo._id) clearDraft(); await load(); setMessage("Todo deleted.");
        })}>Delete</button>
      </div>
    </li>)}</ul>
    {selected && <><h4>Selected document</h4><pre>{JSON.stringify(selected, null, 2)}</pre></>}
  </section>;
}
