"use client";
import { useEffect, useState } from "react";
import { HTTP_SERVER, getTodos, getCompletedTodos, addTodo, updateTodo, deleteTodo, type Todo } from "./client";
export default function WorkingWithRemoteArrays() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [title, setTitle] = useState(""); const [errorMessage, setErrorMessage] = useState("");
  const [completedOnly, setCompletedOnly] = useState(false);
  async function load(onlyCompleted = false) {
    try { setTodos(onlyCompleted ? await getCompletedTodos() : await getTodos()); setErrorMessage(""); }
    catch { setErrorMessage("Could not load todos from Express."); }
  }
  useEffect(() => { void getTodos().then(setTodos).catch(() => setErrorMessage("Could not load todos from Express.")); }, []);
  async function add() {
    if (!title.trim()) return;
    try { await addTodo({ title: title.trim(), description: "Created through HTTP POST", completed: false }); setTitle(""); await load(completedOnly); }
    catch { setErrorMessage("Could not create todo."); }
  }
  async function toggle(todo: Todo) {
    try { await updateTodo({ ...todo, completed: !todo.completed, status: !todo.completed ? "COMPLETED" : "NOT COMPLETED" }); await load(completedOnly); }
    catch { setErrorMessage("Could not update todo."); }
  }
  async function edit(todo: Todo) {
    const updated = window.prompt("Edit todo title", todo.title); if (!updated?.trim()) return;
    try { await updateTodo({ ...todo, title: updated.trim() }); await load(completedOnly); }
    catch { setErrorMessage("Could not edit todo."); }
  }
  async function remove(todo: Todo) {
    try { await deleteTodo(todo.id); await load(completedOnly); }
    catch { setErrorMessage(`Could not delete Todo ${todo.id}. The server may have already removed it (404).`); }
  }
  return <div className="wd-a5-stack">
    <section className="wd-a5-panel"><h3>Remote todos array</h3>
      <div className="wd-a5-links"><a href={`${HTTP_SERVER}/lab5/todos`} target="_blank" rel="noreferrer">Get Todos</a>
        <a href={`${HTTP_SERVER}/lab5/todos?completed=true`} target="_blank" rel="noreferrer">Get completed todos</a>
        <button type="button" onClick={() => void load(completedOnly)}>Refresh from server</button></div>
      <label><input type="checkbox" checked={completedOnly} onChange={(e) => { setCompletedOnly(e.target.checked); void load(e.target.checked); }} /> Completed only</label>
    </section>
    <section className="wd-a5-panel"><h3>Retrieve a todo by ID</h3><div className="wd-a5-links">
      <a href={`${HTTP_SERVER}/lab5/todos/1`} target="_blank" rel="noreferrer">Get Todo 1</a>
      <a href={`${HTTP_SERVER}/lab5/todos/2`} target="_blank" rel="noreferrer">Get Todo 2</a></div></section>
    <section className="wd-a5-panel"><h3>Modify todo properties via URL</h3><div className="wd-a5-links">
      <a href={`${HTTP_SERVER}/lab5/todos/2/completed/true`} target="_blank" rel="noreferrer">Mark Todo 2 complete</a>
      <a href={`${HTTP_SERVER}/lab5/todos/2/description/${encodeURIComponent("Edited remotely")}`} target="_blank" rel="noreferrer">Update Todo 2 description</a>
    </div></section>
    <section className="wd-a5-panel"><h3>Asynchronous axios todos</h3>
      <p>Loads on mount. Add, Edit, Delete and checkbox changes are HTTP requests.</p>
      <div className="wd-a5-form-row"><input aria-label="New remote todo" placeholder="New todo title" value={title} onChange={(e) => setTitle(e.target.value)} />
        <button type="button" id="wd-create-todo" onClick={() => void add()}>Add Todo (POST)</button></div>
      <ul className="wd-a5-todos">{todos.map((todo) => <li key={todo.id}>
        <label><input type="checkbox" checked={todo.completed} onChange={() => void toggle(todo)} /> {todo.title}</label>
        <div className="wd-a5-form-row"><button type="button" onClick={() => void edit(todo)}>Edit (PUT)</button>
          <button type="button" onClick={() => void remove(todo)}>Delete (DELETE)</button>
          <a href={`${HTTP_SERVER}/lab5/todos/${todo.id}/delete`} target="_blank" rel="noreferrer">Delete (GET)</a></div>
      </li>)}</ul>
      {errorMessage && <p id="wd-todo-error-message" role="alert" className="wd-a5-error">{errorMessage}</p>}
    </section>
    <section className="wd-a5-panel"><h3>JSON bodies, POST / PUT / DELETE</h3>
      <p>New todo titles are sent as JSON. Edit uses HTTP PUT, and Delete uses HTTP DELETE. The API reports 404 for an item that no longer exists.</p>
      <button type="button" onClick={() => void load()}>Reload and verify persistence</button>
    </section>
  </div>;
}
