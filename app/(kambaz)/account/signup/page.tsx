"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import axios from "axios";
import { useAccount, emptyUser } from "../AccountContext";

export default function Signup() {
  const { signup } = useAccount();
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [verify, setVerify] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!username.trim() || !password) {
      setError("Enter a username and password.");
      return;
    }
    if (password !== verify) {
      setError("The passwords do not match.");
      return;
    }

    setBusy(true);
    setError("");
    try {
      await signup({
        ...emptyUser,
        username: username.trim(),
        firstName: firstName.trim() || username.trim(),
        lastName: lastName.trim(),
        email: email.trim(),
        password,
      });
      router.push("/account/profile");
    } catch (cause) {
      const status = axios.isAxiosError(cause) ? cause.response?.status : undefined;
      setError(status === 409 ? "That username is taken. Choose another." :
        status === 503 || !status ? "The server is unavailable. Try again in a moment." :
        "Could not create the account. Check the fields and try again.");
    } finally {
      setBusy(false);
    }
  }

  return <main className="wd-auth-page">
    <div className="wd-auth-intro"><span className="wd-auth-kicker">Kambaz account</span>
      <h1>Create an account</h1>
      <p>Join your courses, then use Pazza to ask questions and follow the discussion.</p>
    </div>
    <form id="wd-signup-screen" className="wd-auth-card" onSubmit={submit}>
      <div className="wd-auth-grid">
        <label><span>First name <span className="wd-auth-optional">(optional)</span></span><input autoComplete="given-name" value={firstName} onChange={(e) => setFirstName(e.target.value)} placeholder="Ada" /></label>
        <label><span>Last name <span className="wd-auth-optional">(optional)</span></span><input autoComplete="family-name" value={lastName} onChange={(e) => setLastName(e.target.value)} placeholder="Lovelace" /></label>
      </div>
      <label>Username<input className="wd-username" autoComplete="username" required value={username} onChange={(e) => setUsername(e.target.value)} placeholder="Choose a username" /></label>
      <label><span>Email <span className="wd-auth-optional">(optional)</span></span><input type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" /></label>
      <div className="wd-auth-grid">
        <label>Password<input className="wd-password" type="password" autoComplete="new-password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Create a password" /></label>
        <label>Confirm password<input className="wd-password-verify" type="password" autoComplete="new-password" required value={verify} onChange={(e) => setVerify(e.target.value)} placeholder="Enter it again" /></label>
      </div>
      {error && <p role="alert" className="wd-auth-error">{error}</p>}
      <button className="wd-a3-btn wd-auth-submit" type="submit" disabled={busy}>{busy ? "Creating account…" : "Create account"}</button>
      <p className="wd-auth-footer">Already have an account? <Link href="/account/signin">Sign in</Link></p>
    </form>
  </main>;
}
