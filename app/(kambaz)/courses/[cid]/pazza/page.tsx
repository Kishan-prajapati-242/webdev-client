"use client";
import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import DOMPurify from "dompurify";
import { useAccount } from "../../../account/AccountContext";
import { useCoursesStore } from "../../../store/coursesStore";
import { findPeopleForCourse } from "../../client";
import type { User } from "../../../account/AccountContext";
import * as pazza from "./client";
import type { Post, Detail, Discussion } from "./client";
import "react-quill-new/dist/quill.snow.css";
import "./pazza.css";

const Editor = dynamic(() => import("react-quill-new"), { ssr: false });
const label = (date: string) => new Date(date).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });
const plain = (html: string) => html.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
type PostFilter = "ALL" | "UNREAD" | "UNANSWERED" | "UNRESOLVED" | "RESOLVED";
const errorText = (error: unknown) => {
  if (typeof error === "object" && error && "response" in error) {
    const response = (error as { response?: { data?: { message?: string } } }).response;
    if (response?.data?.message) return response.data.message;
  }
  return "Could not complete the request. Please try again.";
};
function groups(posts: Post[]) {
  const now = new Date(); const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const day = 86400000;
  const map = new Map<string, Post[]>();
  for (const post of posts) {
    const time = new Date(post.createdAt).getTime();
    let heading: string;
    if (time >= midnight) heading = "Today";
    else if (time >= midnight - day) heading = "Yesterday";
    else if (time >= midnight - 7 * day) heading = "Last Week";
    else {
      const start = new Date(time); start.setHours(0, 0, 0, 0);
      start.setDate(start.getDate() - (start.getDay() + 6) % 7);
      const end = new Date(start); end.setDate(start.getDate() + 6);
      heading = `${start.getMonth() + 1}/${start.getDate()} - ${end.getMonth() + 1}/${end.getDate()}`;
    }
    map.set(heading, [...(map.get(heading) || []), post]);
  }
  // Keep the three named accordions visible even when all demo posts are new.
  return new Map(["Today", "Yesterday", "Last Week"].map((heading) => [heading, map.get(heading) || []] as const)
    .concat([...map].filter(([heading]) => !["Today", "Yesterday", "Last Week"].includes(heading))));
}

function Pazza() {
  const { cid } = useParams<{ cid: string }>(); const router = useRouter(); const params = useSearchParams();
  const { currentUser } = useAccount();
  const course = useCoursesStore((s) => s.courses.find((c) => c._id === cid));
  const teacher = currentUser?.role === "FACULTY" || currentUser?.role === "TA";
  const selected = params.get("post"); const folder = params.get("folder"); const creating = params.get("new") === "1";
  const [folders, setFolders] = useState<pazza.Folder[]>([]);
  const [posts, setPosts] = useState<Post[]>([]); const [detail, setDetail] = useState<Detail | null>(null);
  const [stats, setStats] = useState<pazza.Stats | null>(null); const [members, setMembers] = useState<User[]>([]);
  const [search, setSearch] = useState(""); const [open, setOpen] = useState(true);
  const [postFilter, setPostFilter] = useState<PostFilter>("ALL");
  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>({});
  const preferencesKey = currentUser ? `pazza:prefs:v1:${currentUser._id}:${cid}` : null;
  const loadedPreferences = useRef<string | null>(null);
  const savePreferences = (changes: Record<string, unknown>) => {
    if (!preferencesKey) return;
    try {
      const old = JSON.parse(localStorage.getItem(preferencesKey) || "{}");
      localStorage.setItem(preferencesKey, JSON.stringify({ ...old, ...changes }));
    } catch { /* The forum still works when browser storage is disabled. */ }
  };
  useEffect(() => {
    if (!preferencesKey || loadedPreferences.current === preferencesKey) return;
    loadedPreferences.current = preferencesKey;
    try {
      const saved = JSON.parse(localStorage.getItem(preferencesKey) || "{}");
      queueMicrotask(() => {
        setSearch(typeof saved.search === "string" ? saved.search : "");
        setOpen(typeof saved.open === "boolean" ? saved.open : true);
        setPostFilter(["ALL", "UNREAD", "UNANSWERED", "UNRESOLVED", "RESOLVED"].includes(saved.postFilter)
          ? saved.postFilter : "ALL");
        setExpandedGroups(saved.expandedGroups && typeof saved.expandedGroups === "object" && !Array.isArray(saved.expandedGroups)
          ? Object.fromEntries(Object.entries(saved.expandedGroups)
            .filter((entry): entry is [string, boolean] => typeof entry[1] === "boolean")) : {});
      });
      if (!params.get("post") && !params.get("folder") && !params.get("new") && (saved.post || saved.folder)) {
        const query = new URLSearchParams();
        if (typeof saved.folder === "string" && saved.folder) query.set("folder", saved.folder);
        if (typeof saved.post === "string" && saved.post) query.set("post", saved.post);
        if (query.size) router.replace(`/courses/${cid}/pazza?${query}`);
      }
    } catch { /* Invalid or unavailable browser storage is harmless. */ }
  }, [preferencesKey, cid, params, router]);
  const [error, setError] = useState(""); const [busy, setBusy] = useState(false);
  const [type, setType] = useState<"QUESTION" | "NOTE">("QUESTION");
  const [audience, setAudience] = useState<"ALL" | "SELECTED">("ALL");
  const [recipients, setRecipients] = useState<string[]>([]);
  const [chosen, setChosen] = useState<string[]>([]);
  const [summary, setSummary] = useState(""); const [body, setBody] = useState("");
  const [editing, setEditing] = useState(false);
  const [answerByPost, setAnswerByPost] = useState<Record<string, string>>({});
  const [followupByPost, setFollowupByPost] = useState<Record<string, string>>({});
  const [repliesByPost, setRepliesByPost] = useState<Record<string, Record<string, string>>>({});
  const draftKey = selected || "";
  const answer = answerByPost[draftKey] || "";
  const followup = followupByPost[draftKey] || "";
  const replies = repliesByPost[draftKey] || {};
  const setAnswer = (value: string) => setAnswerByPost((all) => ({ ...all, [draftKey]: value }));
  const setFollowup = (value: string) => setFollowupByPost((all) => ({ ...all, [draftKey]: value }));
  const setReplies = (value: Record<string, string>) => setRepliesByPost((all) => ({ ...all, [draftKey]: value }));
  const url = (changes: { post?: string | null; folder?: string | null; fresh?: boolean }) => {
    const q = new URLSearchParams(); const f = changes.folder === undefined ? folder : changes.folder;
    if (f) q.set("folder", f); if (changes.post) q.set("post", changes.post);
    if (changes.fresh) q.set("new", "1");
    savePreferences({ folder: f || null, post: changes.post || null });
    router.push(`/courses/${cid}/pazza${q.size ? `?${q}` : ""}`);
  };
  const refresh = useCallback(async () => {
    const [fs, ps, ss, us] = await Promise.all([pazza.folders(cid), pazza.posts(cid), pazza.stats(cid), findPeopleForCourse(cid)]);
    setFolders(fs); setPosts(ps); setStats(ss); setMembers(us);
  }, [cid]);
  useEffect(() => {
    if (!currentUser) return;
    void Promise.all([pazza.folders(cid), pazza.posts(cid), pazza.stats(cid), findPeopleForCourse(cid)])
      .then(([fs, ps, ss, us]) => { setFolders(fs); setPosts(ps); setStats(ss); setMembers(us); })
      .catch((e) => setError(errorText(e)));
  }, [cid, currentUser]);
  useEffect(() => {
    if (!selected || !currentUser) return;
    let active = true;
    void pazza.detail(cid, selected).then((row) => { if (active) { setDetail(row); setEditing(false); void refresh(); } })
      .catch((e) => {
        if (!active) return;
        setDetail(null);
        const status = (e as { response?: { status?: number } }).response?.status;
        if (status === 404) {
          if (preferencesKey) {
            try {
              const saved = JSON.parse(localStorage.getItem(preferencesKey) || "{}");
              localStorage.setItem(preferencesKey, JSON.stringify({ ...saved, post: null }));
            } catch { /* Browser storage is optional. */ }
          }
          router.replace(`/courses/${cid}/pazza${folder ? `?folder=${encodeURIComponent(folder)}` : ""}`);
        } else setError(errorText(e));
      });
    return () => { active = false; };
  }, [cid, selected, currentUser, refresh, folder, router, preferencesKey]);
  const run = async (action: () => Promise<unknown>, updateDetail = false) => {
    setError(""); setBusy(true);
    try {
      await action(); await refresh();
      if (updateDetail && selected) setDetail(await pazza.detail(cid, selected));
    } catch (e) { setError(errorText(e)); }
    finally { setBusy(false); }
  };
  const newPost = () => {
    setSummary(""); setBody(""); setChosen([]); setRecipients([]); setType("QUESTION"); setAudience("ALL");
    url({ post: null, fresh: true });
  };
  const publish = () => {
    if (!summary.trim() || !plain(body) || !chosen.length || (audience === "SELECTED" && !recipients.length)) {
      setError("Add a summary, details, at least one folder, and a recipient for individual posts.");
      return;
    }
    void run(async () => {
    const post = await pazza.addPost(cid, { type, summary, details: body, folders: chosen, audience, visibleTo: recipients });
    setSearch("");
    setPostFilter("ALL");
    savePreferences({ search: "", postFilter: "ALL" });
    url({ post: post._id, folder: null });
    });
  };
  const filtered = posts.filter((post) => {
    const statusMatches = postFilter === "ALL" ||
      (postFilter === "UNREAD" && !post.viewedBy.includes(currentUser?._id || "")) ||
      (postFilter === "UNANSWERED" && post.type === "QUESTION" && !post.answered) ||
      (postFilter === "UNRESOLVED" && post.type === "QUESTION" && !post.resolved) ||
      (postFilter === "RESOLVED" && post.type === "QUESTION" && post.resolved);
    return statusMatches && (!folder || post.folders.includes(folder)) &&
      `${post.summary} ${plain(post.details)}`.toLowerCase().includes(search.toLowerCase());
  });
  const orderedMembers = [...members].sort((a, b) =>
    Number(b.role === "FACULTY" || b.role === "TA") - Number(a.role === "FACULTY" || a.role === "TA") ||
    `${a.firstName} ${a.lastName}`.localeCompare(`${b.firstName} ${b.lastName}`));
  const safe = (html: string) => ({ __html: DOMPurify.sanitize(html) });
  const discussion = (row: Discussion, depth = 0): React.ReactNode => <div key={row._id} className="pz-discussion" style={{ marginLeft: Math.min(depth, 4) * 22 }}>
    <div className="pz-meta">{row.authorName} · {label(row.createdAt)}</div>
    <p>{row.text}</p>
    {!row.parent && (row.author === currentUser?._id || teacher) && <button type="button" onClick={() => void run(() => pazza.editDiscussion(cid, selected!, row._id, { resolved: !row.resolved }), true)}>
      {row.resolved ? "Resolved · mark unresolved" : "Unresolved · mark resolved"}</button>}
    {(row.author === currentUser?._id || teacher) && <details className="pz-actions-menu"><summary>Actions</summary>
      <button type="button" onClick={() => { const value = window.prompt("Edit discussion", row.text); if (value !== null) void run(() => pazza.editDiscussion(cid, selected!, row._id, { text: value }), true); }}>Edit</button>
      <button type="button" onClick={() => { if (window.confirm("Delete this discussion and its replies?")) void run(() => pazza.deleteDiscussion(cid, selected!, row._id), true); }}>Delete</button>
    </details>}
    <div className="pz-reply"><input aria-label={`Reply to ${row.authorName}`} placeholder="Write a reply" value={replies[row._id] || ""}
      onChange={(e) => setReplies({ ...replies, [row._id]: e.target.value })} />
      <button type="button" onClick={() => void run(async () => { await pazza.addDiscussion(cid, selected!, replies[row._id], row._id); setReplies({ ...replies, [row._id]: "" }); }, true)}>Reply</button></div>
    {detail?.discussions.filter((child) => child.parent === row._id).map((child) => discussion(child, depth + 1))}
  </div>;

  if (!currentUser) return <div className="pz"><p>Sign in to use this course’s Pazza.</p><Link href="/account/signin">Sign in</Link></div>;
  return <div className="pz">
    <div className="pz-sticky"><header className="pz-top"><strong>Pazza</strong><span>{course?.name || cid}</span>
      <Link className="pz-active" href={`/courses/${cid}/pazza`}>Q&A</Link>
      {teacher && <Link href={`/courses/${cid}/pazza/manage`}>Manage Class</Link>}
      <span className="pz-user">{currentUser.firstName} {currentUser.lastName}</span></header>
    <nav className="pz-filters" aria-label="Folder filters"><button className={!folder ? "pz-selected" : ""} onClick={() => url({ folder: null, post: null })}>All folders</button>
      {folders.map((f) => <button key={f._id} className={folder === f._id ? "pz-selected" : ""} onClick={() => url({ folder: f._id, post: null })}>{f.name}</button>)}</nav></div>
    {error && <p role="alert" className="pz-error">{error} <button onClick={() => setError("")}>Dismiss</button></p>}
    <div className="pz-main"><aside className={open ? "pz-sidebar" : "pz-sidebar pz-closed"}>
      <button aria-label={open ? "Hide posts" : "Show posts"} onClick={() => { setOpen(!open); savePreferences({ open: !open }); }}>{open ? "◀" : "▶"}</button>
      {open && <><button className="pz-primary" onClick={newPost}>New Post</button>
        <label>Search Posts<input placeholder="Search posts" value={search} onChange={(e) => { setSearch(e.target.value); savePreferences({ search: e.target.value }); }} /></label>
        <div className="pz-list-filters" role="group" aria-label="Filter posts by status">
          {([ ["ALL", "All"], ["UNREAD", "Unread"], ["UNANSWERED", "Unanswered"],
            ["UNRESOLVED", "Unresolved"], ["RESOLVED", "Resolved"] ] as [PostFilter, string][]).map(([value, title]) =>
            <button key={value} type="button" className={postFilter === value ? "pz-selected" : ""}
              aria-pressed={postFilter === value} onClick={() => { setPostFilter(value); savePreferences({ postFilter: value }); url({ post: null }); }}>{title}</button>)}
        </div>
        {[...groups(filtered)].map(([group, items]) => <details key={group} open={expandedGroups[group] ?? true}>
          <summary onClick={(event) => {
            event.preventDefault();
            const next = { ...expandedGroups, [group]: !(expandedGroups[group] ?? true) };
            setExpandedGroups(next); savePreferences({ expandedGroups: next });
          }}>{group} ({items.length})</summary>
          {!items.length && <p className="pz-empty-group">No posts in this period.</p>}
          {items.map((p) => <button key={p._id} className={`pz-post-link ${selected === p._id ? "pz-selected" : ""} ${!p.viewedBy.includes(currentUser._id) ? "pz-unread" : ""}`}
            onClick={() => url({ post: p._id })}><strong>{!p.viewedBy.includes(currentUser._id) && <span className="pz-unread-dot" aria-label="Unread post" />} {p.summary}</strong>
            <small>{p.authorRole === "STUDENT" ? "Student" : "Instructor"} · {label(p.createdAt)}</small>
            <span className="pz-excerpt">{plain(p.details).slice(0, 140)}</span>
            <span className="pz-post-status">{p.type === "NOTE" ? <em>Note</em> : <>
              <em className={p.resolved ? "pz-done" : ""}>{p.resolved ? "Resolved" : "Unresolved"}</em>
              {!p.answered && <em className="pz-awaiting">Unanswered</em>}</>}</span></button>)}</details>)}
        {!filtered.length && <p>No posts match these filters.</p>}</>}
    </aside><section className="pz-content">
      {creating ? <><h2>New Post</h2><div className="pz-tabs"><button className={type === "QUESTION" ? "pz-selected" : ""} onClick={() => setType("QUESTION")}>Question</button>
        <button className={type === "NOTE" ? "pz-selected" : ""} onClick={() => setType("NOTE")}>Note</button></div>
        <fieldset><legend>Post To</legend><label><input type="radio" checked={audience === "ALL"} onChange={() => setAudience("ALL")} /> Entire Class</label>
          <label><input type="radio" checked={audience === "SELECTED"} onChange={() => setAudience("SELECTED")} /> Individual Students/Instructors</label></fieldset>
        {audience === "SELECTED" && <fieldset><legend>Select recipients</legend>{[({ _id: "INSTRUCTORS", firstName: "Instructors", lastName: "" } as User), ...orderedMembers].map((user) =>
          <label key={user._id}><input type="checkbox" checked={recipients.includes(user._id)} onChange={() => setRecipients(recipients.includes(user._id) ? recipients.filter((id) => id !== user._id) : [...recipients, user._id])} /> {user.firstName} {user.lastName}</label>)}</fieldset>}
        <fieldset><legend>Select Folders (at least one)</legend>{folders.map((f) => <label key={f._id}><input type="checkbox" checked={chosen.includes(f._id)} onChange={() => setChosen(chosen.includes(f._id) ? chosen.filter((id) => id !== f._id) : [...chosen, f._id])} /> {f.name}</label>)}
          {teacher && <Link href={`/courses/${cid}/pazza/manage`}>Manage and reorder folders</Link>}</fieldset>
        <label>Summary (100 characters maximum)<input maxLength={100} required placeholder="Short title" value={summary} onChange={(e) => setSummary(e.target.value)} /></label>
        <label>Details</label><Editor theme="snow" placeholder="Explain your question or note" value={body} onChange={setBody} />
        <div className="pz-actions"><button disabled={busy} className="pz-primary" onClick={publish}>Post My {type === "QUESTION" ? "Question" : "Note"}</button>
          <button onClick={() => url({ post: null })}>Cancel</button></div></>
      : selected && detail?._id === selected ? <><h2>{detail.summary}</h2><div className="pz-meta">{detail.authorName} · {label(detail.createdAt)} · {detail.viewedBy.length} views · {folders.filter((f) => detail.folders.includes(f._id)).map((f) => f.name).join(", ")}</div>
        {detail.type === "QUESTION" && <div className="pz-resolution"><span className={detail.resolved ? "pz-chip pz-done" : "pz-chip"}>
          {detail.resolved ? "Resolved" : "Unresolved"}</span>
          {(detail.author === currentUser._id || teacher) && <button type="button" disabled={busy}
            onClick={() => void run(() => pazza.setResolved(cid, selected, !detail.resolved), true)}>
            Mark {detail.resolved ? "unresolved" : "resolved"}</button>}</div>}
        {editing ? <><label>Summary<input maxLength={100} value={summary} onChange={(e) => setSummary(e.target.value)} /></label>
          <label>Details</label><Editor theme="snow" placeholder="Update the details" value={body} onChange={setBody} />
          <button onClick={() => void run(async () => { await pazza.editPost(cid, selected, { summary, details: body }); setEditing(false); }, true)}>Save</button><button onClick={() => setEditing(false)}>Cancel</button></>
        : <div className="pz-rich" dangerouslySetInnerHTML={safe(detail.details)} />}
        {(detail.author === currentUser._id || teacher) && !editing && <div className="pz-actions"><button onClick={() => { setSummary(detail.summary); setBody(detail.details); setEditing(true); }}>Edit</button>
          <details className="pz-actions-menu"><summary>Actions</summary><button onClick={() => { setSummary(detail.summary); setBody(detail.details); setEditing(true); }}>Edit</button>
          <button onClick={() => { if (window.confirm("Delete this post?")) void run(async () => { await pazza.deletePost(cid, selected); url({ post: null }); }); }}>Delete</button></details></div>}
        {detail.type === "QUESTION" && <><h3>Student’s Answers</h3><AnswerList role="STUDENT" {...{ cid, detail, currentUser, teacher, busy, run, selected }} />
          <h3>Instructor’s Answers</h3><AnswerList role="FACULTY" {...{ cid, detail, currentUser, teacher, busy, run, selected }} />
          {!(detail.answers.some((a) => a.authorRole === (teacher ? "FACULTY" : "STUDENT"))) && <><label>Your answer</label><Editor theme="snow" placeholder="Write your answer" value={answer} onChange={setAnswer} />
            <button className="pz-primary" disabled={busy} onClick={() => void run(async () => { await pazza.addAnswer(cid, selected, answer); setAnswer(""); }, true)}>Post answer</button></>}</>}
        <h3>Follow-up Discussion</h3><label>Start a new follow-up discussion<textarea placeholder="Write a follow-up" value={followup} onChange={(e) => setFollowup(e.target.value)} /></label>
        <button disabled={busy} onClick={() => void run(async () => { await pazza.addDiscussion(cid, selected, followup); setFollowup(""); }, true)}>Post follow-up</button>
        {detail.discussions.filter((d) => !d.parent).map((d) => discussion(d))}</>
      : selected ? <p>Loading post…</p> : <><h2>Class at a Glance</h2>{stats && <div className="pz-stats">
        <span>Unread posts <strong>{stats.unread}</strong></span><span>Unanswered posts <strong>{stats.unanswered}</strong></span>
        <span>Total posts <strong>{stats.posts}</strong></span><span>Instructor responses <strong>{stats.instructorResponses}</strong></span>
        <span>Student responses <strong>{stats.studentResponses}</strong></span><span>Students enrolled <strong>{stats.students}</strong></span></div>}</>}
    </section></div></div>;
}

function AnswerList({ role, cid, detail, currentUser, teacher, busy, run, selected }: {
  role: string; cid: string; detail: Detail; currentUser: User; teacher: boolean; busy: boolean;
  selected: string; run: (action: () => Promise<unknown>, updateDetail?: boolean) => Promise<void>;
}) {
  return <>{detail.answers.filter((a) => a.authorRole === role).map((a) => <article key={a._id} className="pz-answer">
    <div className="pz-meta">{a.authorName} · {label(a.createdAt)}</div>
    <div className="pz-rich" dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(a.text) }} />
    {(teacher || a.author === currentUser._id) && <><button disabled={busy} onClick={() => {
      const text = window.prompt("Edit answer (HTML allowed)", a.text);
      if (text !== null) void run(() => pazza.editAnswer(cid, selected, a._id, text), true);
    }}>Edit</button><details className="pz-actions-menu"><summary>Actions</summary><button disabled={busy} onClick={() => {
      const text = window.prompt("Edit answer (HTML allowed)", a.text);
      if (text !== null) void run(() => pazza.editAnswer(cid, selected, a._id, text), true);
    }}>Edit</button><button disabled={busy} onClick={() => { if (window.confirm("Delete answer?")) void run(() => pazza.deleteAnswer(cid, selected, a._id), true); }}>Delete</button></details></>}
  </article>)}</>;
}
export default function Page() { return <Suspense fallback={<p>Loading Pazza…</p>}><Pazza /></Suspense>; }
