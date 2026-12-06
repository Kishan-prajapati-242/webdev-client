"use client";
import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { useAccount, type User } from "../AccountContext";
export default function Profile() {
  const { currentUser, updateProfile, signout } = useAccount(); const router = useRouter();
  if (!currentUser) return <div id="wd-profile-screen"><h1>Profile</h1><p>Sign in to view your profile.</p></div>;
  return <ProfileForm key={currentUser._id} currentUser={currentUser} updateProfile={updateProfile} signout={signout} onSignout={() => router.push("/account/signin")} />;
}

function ProfileForm({ currentUser, updateProfile, signout, onSignout }: {
  currentUser: User;
  updateProfile: ReturnType<typeof useAccount>["updateProfile"];
  signout: ReturnType<typeof useAccount>["signout"];
  onSignout: () => void;
}) {
  const [draft, setDraft] = useState<User>({ ...currentUser, password: "" });
  const [saved, setSaved] = useState(false); const [error, setError] = useState("");
  const setField = (key: keyof User, value: string) => { setDraft((old) => ({ ...old, [key]: value })); setSaved(false); };
  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    try {
      const updated = { ...draft };
      if (!updated.password) delete updated.password;
      await updateProfile(updated); setDraft((old) => ({ ...old, password: "" })); setSaved(true); setError("");
    } catch { setSaved(false); setError("Could not save profile."); }
  }
  return <form id="wd-profile-screen" className="wd-a4-account-form wide" onSubmit={save}>
    <header className="wd-profile-heading"><span className="wd-auth-kicker">Your account</span><h1>Profile</h1>
      <p>Update your details and password. Your course role is set by your instructor.</p></header>
    <div className="wd-a4-form-grid">
      <label>Username<input className="wd-username" value={draft.username} onChange={(e) => setField("username", e.target.value)} /></label>
      <label>Password<input className="wd-password" type="password" placeholder="Leave blank to keep current" value={draft.password ?? ""} onChange={(e) => setField("password", e.target.value)} /></label>
      <label>First name<input id="wd-firstname" value={draft.firstName} onChange={(e) => setField("firstName", e.target.value)} /></label>
      <label>Last name<input id="wd-lastname" value={draft.lastName} onChange={(e) => setField("lastName", e.target.value)} /></label>
      <label>Date of birth<input type="date" id="wd-dob" value={draft.dob ?? ""} onChange={(e) => setField("dob", e.target.value)} /></label>
      <label>Email<input type="email" id="wd-email" value={draft.email} onChange={(e) => setField("email", e.target.value)} /></label>
      <label>Role<input id="wd-role" value={draft.role} readOnly /></label>
    </div>
    {saved && <p role="status">Profile saved.</p>}{error && <p role="alert" className="wd-a4-error">{error}</p>}
    <div className="wd-a4-actions"><button className="wd-a3-btn" type="submit">Save</button>
      <button className="wd-a3-btn secondary" type="button" onClick={() => { void signout().then(onSignout).catch(() => setError("Could not sign out.")); }}>Sign out</button></div>
  </form>;
}
