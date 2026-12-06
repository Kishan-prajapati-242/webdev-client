"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAccount } from "../AccountContext";

export default function Signin() {
  const [username, setUsername] = useState("ada");
  const [password, setPassword] = useState("123");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const { signin } = useAccount();
  const router = useRouter();

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    const ok = await signin(username.trim(), password);
    setBusy(false);
    if (!ok) {
      setError("Could not sign in. Check your details or try again when the server is available.");
      return;
    }
    router.push("/dashboard");
  }

  return <main className="wd-auth-page">
    <div className="wd-auth-intro"><span className="wd-auth-kicker">Kambaz account</span>
      <h1>Welcome back</h1>
      <p>Sign in to see your courses and their Pazza discussions.</p>
    </div>
    <form id="wd-signin-screen" className="wd-auth-card" onSubmit={submit}>
      <label>Username<input className="wd-username" autoComplete="username" required value={username} onChange={(e) => setUsername(e.target.value)} placeholder="Username" /></label>
      <label>Password<input className="wd-password" type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password" /></label>
      {error && <p role="alert" className="wd-auth-error">{error}</p>}
      <button id="wd-signin-btn" className="wd-a3-btn wd-auth-submit" type="submit" disabled={busy}>{busy ? "Signing in…" : "Sign in"}</button>
      <p className="wd-auth-footer">New here? <Link id="wd-signup-link" href="/account/signup">Create an account</Link></p>
      <p className="wd-auth-demo">Demo student: <strong>ada</strong> / <strong>123</strong></p>
    </form>
  </main>;
}
