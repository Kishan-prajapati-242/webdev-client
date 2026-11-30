"use client";
import "./lab5.css";
import { HTTP_SERVER } from "./client";
import PathParameters from "./PathParameters";
import QueryParameters from "./QueryParameters";
import WorkingWithRemoteObjects from "./WorkingWithRemoteObjects";
import WorkingWithRemoteArrays from "./WorkingWithRemoteArrays";
import HelloRoute from "./HelloRoute";
import Calculator from "./Calculator";
export default function Lab5() {
  return <main id="wd-lab5">
    <header className="wd-a5-header"><span>CS5610 · Chapter 5</span><h1>Lab 5 — RESTful Web APIs</h1>
      <p>Express server routes, HTTP parameters, objects, arrays, axios, and Next.js APIs.</p>
      <p>Kishan Shaileshkumar Prajapati · <a href="https://github.com/Kishan-prajapati-242/webdev-client" target="_blank" rel="noreferrer">Client GitHub</a> · <a id="wd-server-github" href="https://github.com/Kishan-prajapati-242/webdev-server" target="_blank" rel="noreferrer">Server GitHub</a> · <a href={HTTP_SERVER} target="_blank" rel="noreferrer">Server URL</a></p></header>
    <div className="wd-a5-grid">
      <section className="wd-a5-panel"><h3>HTTP server and environment variables</h3>
        <p>The server URL comes from NEXT_PUBLIC_HTTP_SERVER in Vercel.</p>
        <div className="wd-a5-links"><a id="wd-welcome-link" href={`${HTTP_SERVER}/lab5/welcome`} target="_blank" rel="noreferrer">Welcome to Lab 5</a>
          <a id="wd-server-link" href={HTTP_SERVER} target="_blank" rel="noreferrer">Open Express server</a></div>
      </section>
      <section className="wd-a5-panel"><h3>HTTP request basics</h3><p>These examples send GET requests to a separate Node.js server on HTTPS when deployed.</p>
        <a href={`${HTTP_SERVER}/health`} target="_blank" rel="noreferrer">Server health check</a></section>
      <PathParameters /><QueryParameters />
    </div>
    <h2>Remote objects</h2><WorkingWithRemoteObjects />
    <h2>Remote arrays and asynchronous operations</h2><WorkingWithRemoteArrays />
    <h2>Next.js route handlers</h2><div className="wd-a5-grid"><HelloRoute /><Calculator /></div>
    <section className="wd-a5-panel wd-a5-last"><h3>Client / server architecture</h3><p>Kambaz Dashboard and Modules use HTTP requests to Express. State is stored on the server until its process restarts.</p></section>
  </main>;
}
