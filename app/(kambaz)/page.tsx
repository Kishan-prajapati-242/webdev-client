import Link from "next/link";
import "./project.css";

const server = process.env.NEXT_PUBLIC_HTTP_SERVER;

export default function Home() {
  return <main className="wd-project-home">
    <p className="wd-project-kicker">CS 5610-02 · Fall 2026</p>
    <h1>Kambaz Pazza</h1>
    <p className="wd-project-lead">Questions, notes, answers, and discussions for each course in Kambaz.</p>
    <div className="wd-project-actions">
      <Link className="wd-project-primary" href="/account/signin">Sign in</Link>
      <Link href="/dashboard">Open courses</Link>
    </div>
    <section aria-labelledby="wd-project-about">
      <h2 id="wd-project-about">Project</h2>
      <p>Built by Kishan Shaileshkumar Prajapati. Each course has its own posts and folders. Instructors manage folders; enrolled students can ask questions, answer, and follow up.</p>
    </section>
    <section aria-labelledby="wd-project-links">
      <h2 id="wd-project-links">Source and guide</h2>
      <ul>
        <li><a href="https://github.com/Kishan-prajapati-242/webdev-client/tree/pazza">Client repository</a></li>
        <li><a href="https://github.com/Kishan-prajapati-242/webdev-server/tree/pazza">Server repository</a></li>
        <li><a href="https://github.com/Kishan-prajapati-242/webdev-client/blob/pazza/PROJECT.md">Design and user guide</a></li>
        {server && <li><a href={server}>Deployed API</a></li>}
      </ul>
    </section>
  </main>;
}
