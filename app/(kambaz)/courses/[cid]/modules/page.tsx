"use client";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { FaPencilAlt, FaTrash, FaPlus } from "react-icons/fa";
import { useModulesStore } from "../../../store/modulesStore";
import * as client from "../../client";
export default function Modules() {
  const { cid } = useParams<{ cid: string }>();
  const { modules, setModulesForCourse, addModule, updateModule, deleteModule } = useModulesStore();
  const [error, setError] = useState("");
  useEffect(() => { void client.findModulesForCourse(cid).then((list) => setModulesForCourse(cid, list)).catch(() => setError("Could not load modules from server.")); }, [cid, setModulesForCourse]);
  const selected = modules.filter((module) => module.course === cid);
  async function add() {
    const name = window.prompt("Module name"); if (!name?.trim()) return;
    try {
      const created = await client.createModuleForCourse(cid, { _id: "", name: name.trim(), description: `${name.trim()} lessons`, course: cid, lessons: [] });
      addModule(created); setError("");
    } catch { setError("Unable to create module."); }
  }
  async function edit(module: typeof modules[number]) {
    const name = window.prompt("Edit module name", module.name); if (!name?.trim()) return;
    try { updateModule(await client.updateModule({ ...module, name: name.trim() })); setError(""); }
    catch { setError("Unable to update module."); }
  }
  async function remove(module: typeof modules[number]) {
    if (!window.confirm(`Delete module ${module.name}?`)) return;
    try { await client.deleteModule(module._id); deleteModule(module._id); setError(""); }
    catch { setError("Unable to delete module."); }
  }
  return <div id="wd-modules-container">
    <div className="wd-a3-toolbar"><h2>Modules</h2><div className="wd-a4-actions">
      <button className="wd-a3-btn secondary" type="button">Publish All</button>
      <button id="wd-add-module" className="wd-a3-btn" type="button" onClick={() => void add()}><FaPlus aria-hidden /> Module</button>
    </div></div>
    {error && <p role="alert" className="wd-a4-error">{error}</p>}
    <ul id="wd-modules" className="wd-a3-modules">{selected.map((module) =>
      <li key={module._id} className="wd-a3-module" data-module-id={module._id}>
        <div className="wd-a4-module-heading"><h3>{module.name}</h3><div className="wd-a4-module-actions">
          <button type="button" aria-label={`Edit ${module.name}`} title="Edit module" onClick={() => void edit(module)}><FaPencilAlt /></button>
          <button type="button" aria-label={`Delete ${module.name}`} title="Delete module" onClick={() => void remove(module)}><FaTrash /></button>
        </div></div>
        <ul>{module.lessons?.map((lesson) => <li key={lesson._id}>{lesson.name}</li>)}</ul>
      </li>)}</ul>
    {selected.length === 0 && !error && <p className="wd-a3-empty">No modules for this course.</p>}
  </div>;
}
