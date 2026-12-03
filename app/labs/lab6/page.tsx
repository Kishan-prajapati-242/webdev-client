import Connection from "./Connection";
import Todos from "./Todos";
import "./lab6.css";

const HTTP_SERVER = (process.env.NEXT_PUBLIC_HTTP_SERVER || "http://localhost:4000").replace(/\/+$/, "");

export default function Lab6() {
  return <main id="wd-lab6">
    <header className="wd-lab6-header">
      <p className="wd-lab6-eyebrow">CS5610 · Chapter 6</p>
      <h1>Lab 6 — MongoDB</h1>
      <p>Connect the Express server to MongoDB and work with persistent documents using Mongoose.</p>
      <a href={HTTP_SERVER} target="_blank" rel="noreferrer">Node server: {HTTP_SERVER}</a>
    </header>
    <Connection />
    <Todos />
    <section id="wd-lab6-users" className="wd-lab6-panel">
      <h3>Users and queries</h3>
      <p>The existing users API is available for reference. Its MongoDB migration and query examples are the next milestone.</p>
      <a href={`${HTTP_SERVER}/api/users`} target="_blank" rel="noreferrer">Open existing users API</a>
    </section>
  </main>;
}
