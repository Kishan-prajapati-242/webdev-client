"use client";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useAccount } from "../../../../account/AccountContext";
import type { User } from "../../../../account/AccountContext";
import { useCoursesStore } from "../../../../store/coursesStore";
import { findPeopleForCourse } from "../../../client";
import * as pazza from "../client";
import "../pazza.css";

export default function Manage() {
  const { cid } = useParams<{ cid: string }>(); const router = useRouter();
  const { currentUser } = useAccount();
  const course = useCoursesStore((state) => state.courses.find((item) => item._id === cid));
  const teacher = currentUser?.role === "FACULTY" || currentUser?.role === "TA";
  const [tab, setTab] = useState<"class" | "folders">("folders");
  const preferencesKey = currentUser ? `pazza:prefs:v1:${currentUser._id}:${cid}` : null;
  const [folders, setFolders] = useState<pazza.Folder[]>([]);
  const [members, setMembers] = useState<User[]>([]);
  const [newName, setNewName] = useState(""); const [editing, setEditing] = useState<string | null>(null);
  const [draft, setDraft] = useState(""); const [selected, setSelected] = useState<string[]>([]);
  const [error, setError] = useState("");
  const refresh = useCallback(() => pazza.folders(cid).then(setFolders), [cid]);
  useEffect(() => { if (teacher) void refresh().catch(() => setError("Could not load folders.")); }, [teacher, refresh]);
  useEffect(() => { if (teacher) void findPeopleForCourse(cid).then(setMembers).catch(() => setError("Could not load the class roster.")); }, [teacher, cid]);
  useEffect(() => { if (currentUser && !teacher) router.replace(`/courses/${cid}/pazza`); }, [currentUser, teacher, cid, router]);
  useEffect(() => {
    if (!preferencesKey) return;
    try {
      const saved = JSON.parse(localStorage.getItem(preferencesKey) || "{}");
      if (saved.manageTab === "class" || saved.manageTab === "folders") queueMicrotask(() => setTab(saved.manageTab));
    } catch { /* Browser storage is optional. */ }
  }, [preferencesKey]);
  const chooseTab = (value: "class" | "folders") => {
    setTab(value);
    if (!preferencesKey) return;
    try {
      const saved = JSON.parse(localStorage.getItem(preferencesKey) || "{}");
      localStorage.setItem(preferencesKey, JSON.stringify({ ...saved, manageTab: value }));
    } catch { /* Browser storage is optional. */ }
  };
  const run = async (action: () => Promise<unknown>) => {
    setError("");
    try { await action(); await refresh(); } catch (e) {
      const response = (e as { response?: { data?: { message?: string } } }).response;
      setError(response?.data?.message || "Could not save. Please try again.");
    }
  };
  const moveFolder = (index: number, change: -1 | 1) => {
    const ids = folders.map((folder) => folder._id);
    [ids[index], ids[index + change]] = [ids[index + change], ids[index]];
    void run(() => pazza.reorderFolders(cid, ids));
  };
  if (!teacher) return <p>Manage Class is for instructors only.</p>;
  return <section className="pz pz-manage">
    <header className="pz-top"><strong>Pazza</strong><span>{course?.name || cid}</span>
      <Link href={`/courses/${cid}/pazza`}>Q&A</Link><Link className="pz-active" href={`/courses/${cid}/pazza/manage`}>Manage Class</Link>
      <span className="pz-user">{currentUser?.firstName} {currentUser?.lastName}</span></header>
    <h2>Manage Class</h2>
    <nav className="pz-tabs" aria-label="Manage Class tabs">
      <button type="button" className={tab === "class" ? "pz-selected" : ""} onClick={() => chooseTab("class")}>Class</button>
      <button type="button" className={tab === "folders" ? "pz-selected" : ""} onClick={() => chooseTab("folders")}>Manage Folders</button>
    </nav>
    {tab === "class" ? <div className="pz-roster"><h3>Class roster <small>({members.length})</small></h3>
      <p>People enrolled in {course?.name || cid}. Use Manage Folders to organize questions and notes.</p>
      <ul>{members.map((member) => <li key={member._id}><span>{member.firstName} {member.lastName}</span><small>{member.role}</small></li>)}</ul></div> : <><h3>Manage Folders</h3>
    {error && <p className="pz-error" role="alert">{error}</p>}
    <form onSubmit={(event) => { event.preventDefault(); void run(async () => { await pazza.addFolder(cid, newName); setNewName(""); }); }}>
      <label>New folder name<input value={newName} placeholder="e.g. hw4" required onChange={(e) => setNewName(e.target.value)} /></label>
      <button className="pz-primary" type="submit">Add Folder</button></form>
    <p>Use the arrows to reorder folders for everyone in this course.</p>
    <div className="pz-folders">{folders.map((folder, index) => <div key={folder._id}>
      <label><input type="checkbox" checked={selected.includes(folder._id)} onChange={() => setSelected(selected.includes(folder._id) ? selected.filter((id) => id !== folder._id) : [...selected, folder._id])} /> Select {folder.name}</label>
      <button type="button" aria-label={`Move ${folder.name} up`} disabled={index === 0} onClick={() => moveFolder(index, -1)}>↑</button>
      <button type="button" aria-label={`Move ${folder.name} down`} disabled={index === folders.length - 1} onClick={() => moveFolder(index, 1)}>↓</button>
      {editing === folder._id ? <><input aria-label={`New name for ${folder.name}`} placeholder="Folder name" value={draft} onChange={(e) => setDraft(e.target.value)} />
        <button onClick={() => void run(async () => { await pazza.renameFolder(cid, folder._id, draft); setEditing(null); })}>Save</button>
        <button onClick={() => setEditing(null)}>Cancel</button></> : <button onClick={() => { setEditing(folder._id); setDraft(folder.name); }}>Edit</button>}
    </div>)}</div>
    <button disabled={!selected.length} onClick={() => { if (window.confirm(`Delete ${selected.length} selected folders?`)) void run(async () => {
      for (const id of selected) await pazza.removeFolder(cid, id); setSelected([]);
    }); }}>Delete selected folders</button></>}
  </section>;
}
