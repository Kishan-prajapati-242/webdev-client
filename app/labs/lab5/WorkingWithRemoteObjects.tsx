"use client";
import { useEffect, useState } from "react";
import { HTTP_SERVER, getAssignment, getModule, changeAssignmentTitle, type LabAssignment, type LabModule } from "./client";
export default function WorkingWithRemoteObjects() {
  const [assignment, setAssignment] = useState<LabAssignment>({ id: 1, title: "NodeJS Assignment", description: "", due: "2026-11-29", completed: false, score: 0 });
  const [module, setModule] = useState<LabModule>({ id: "M101", name: "Introduction to Rocket Propulsion", description: "A chapter on propulsion", course: "RS101" });
  const [error, setError] = useState("");
  useEffect(() => { void getAssignment().then(setAssignment).catch(() => setError("Could not fetch assignment.")); void getModule().then(setModule).catch(() => {}); }, []);
  const assignmentBase = `${HTTP_SERVER}/lab5/assignment`;
  const moduleBase = `${HTTP_SERVER}/lab5/module`;
  return <div className="wd-a5-stack">
    <section className="wd-a5-panel"><h3>Remote assignment object</h3><div className="wd-a5-links">
      <a id="wd-retrieve-assignments" href={assignmentBase} target="_blank" rel="noreferrer">Get Assignment</a>
      <a id="wd-retrieve-assignment-title" href={`${assignmentBase}/title`} target="_blank" rel="noreferrer">Get Title</a></div></section>
    <section className="wd-a5-panel"><h3>Modify assignment title</h3><div className="wd-a5-form-row">
      <label>Title <input id="wd-assignment-title" value={assignment.title} onChange={(e) => setAssignment({ ...assignment, title: e.target.value })} /></label>
      <a id="wd-update-assignment-title" href={`${assignmentBase}/title/${encodeURIComponent(assignment.title)}`} target="_blank" rel="noreferrer">Update Title (GET)</a>
      <button type="button" onClick={() => void changeAssignmentTitle(assignment.title).then(setAssignment).catch(() => setError("Could not update title."))}>Update Title (axios)</button>
    </div>{error && <p role="alert">{error}</p>}</section>
    <section className="wd-a5-panel"><h3>Assignment score and completed</h3><div className="wd-a5-form-row">
      <label>Score <input type="number" value={assignment.score} onChange={(e) => setAssignment({ ...assignment, score: Number(e.target.value) })} /></label>
      <a href={`${assignmentBase}/score/${assignment.score}`} target="_blank" rel="noreferrer">Update Score</a>
      <label><input type="checkbox" checked={assignment.completed} onChange={(e) => setAssignment({ ...assignment, completed: e.target.checked })} /> Completed</label>
      <a href={`${assignmentBase}/completed/${assignment.completed}`} target="_blank" rel="noreferrer">Update Completed</a>
    </div></section>
    <section className="wd-a5-panel"><h3>Remote module object</h3><div className="wd-a5-links">
      <a id="wd-retrieve-module" href={moduleBase} target="_blank" rel="noreferrer">Get Module</a>
      <a id="wd-retrieve-module-name" href={`${moduleBase}/name`} target="_blank" rel="noreferrer">Get Module Name</a>
    </div></section>
    <section className="wd-a5-panel"><h3>Change module name</h3><div className="wd-a5-form-row">
      <label>Name <input value={module.name} onChange={(e) => setModule({ ...module, name: e.target.value })} /></label>
      <a href={`${moduleBase}/name/${encodeURIComponent(module.name)}`} target="_blank" rel="noreferrer">Update Module Name</a>
    </div></section>
    <section className="wd-a5-panel"><h3>Change module description</h3><div className="wd-a5-form-row">
      <label>Description <input value={module.description} onChange={(e) => setModule({ ...module, description: e.target.value })} /></label>
      <a href={`${moduleBase}/description/${encodeURIComponent(module.description)}`} target="_blank" rel="noreferrer">Update Module Description</a>
    </div></section>
  </div>;
}
