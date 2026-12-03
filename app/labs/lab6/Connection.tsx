"use client";
import { useState } from "react";
import { getStatus, HTTP_SERVER, type ConnectionStatus } from "./client";

export default function Connection() {
  const [status, setStatus] = useState<ConnectionStatus | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function check() {
    setBusy(true); setError("");
    try { setStatus(await getStatus()); }
    catch { setStatus(null); setError("Unable to reach the server. Check the server URL and CORS configuration."); }
    finally { setBusy(false); }
  }

  return <section id="wd-lab6-connection" className="wd-lab6-panel">
    <h3>MongoDB connection</h3>
    <p>Read the connection status directly from the Node server. The database URI stays on the server.</p>
    <div className="wd-lab6-actions">
      <button type="button" disabled={busy} onClick={() => void check()}>{busy ? "Checking..." : "Read connection status"}</button>
      <a href={`${HTTP_SERVER}/lab6/status`} target="_blank" rel="noreferrer">Open status API</a>
    </div>
    {status && <><p role="status" className={status.mongo ? "wd-lab6-ok" : "wd-lab6-error"}>{status.note}</p>
      <pre>{JSON.stringify(status, null, 2)}</pre></>}
    {!status && !error && <p>Click to read the connection status.</p>}
    {error && <p role="alert" className="wd-lab6-error">{error}</p>}
  </section>;
}
