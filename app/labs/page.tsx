import Link from "next/link";
const HTTP_SERVER = process.env.NEXT_PUBLIC_HTTP_SERVER || "http://localhost:4000";
export default function Labs() {
  return <main id="wd-labs" style={{ padding: "24px", maxWidth: 940, fontFamily: "Arial,system-ui,sans-serif" }}>
    <h1>Labs</h1>
    <p id="wd-labs-student-name">Kishan Shaileshkumar Prajapati</p>
    <p>Client GitHub: <a id="wd-github" href="https://github.com/Kishan-prajapati-242/webdev-client" target="_blank" rel="noreferrer">Kishan-prajapati-242/webdev-client</a></p>
    <p>Server GitHub: <a id="wd-server-github" href="https://github.com/Kishan-prajapati-242/webdev-server" target="_blank" rel="noreferrer">Kishan-prajapati-242/webdev-server</a></p>
    <p>Deployed Node server: <a id="wd-server-url" href={HTTP_SERVER} target="_blank" rel="noreferrer">{HTTP_SERVER}</a></p>
    <h2>Course Labs</h2><ul>
      <li><Link href="/labs/lab1">Lab 1 — HTML</Link></li>
      <li><Link href="/labs/lab2">Lab 2 — CSS and Tailwind</Link></li>
      <li><Link href="/labs/lab3">Lab 3 — JavaScript</Link></li>
      <li><Link href="/labs/lab4">Lab 4 — Client state</Link></li>
      <li><Link href="/labs/lab5">Lab 5 — RESTful Web APIs</Link></li>
      <li><Link href="/labs/lab6">Lab 6 — MongoDB</Link></li>
      <li><Link href="/dashboard">Kambaz</Link></li>
    </ul>
  </main>;
}
