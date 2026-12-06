import Link from "next/link";

export default function Unavailable({ title, description }: { title: string; description: string }) {
  return <main className="wd-unavailable">
    <section className="wd-unavailable-card" aria-labelledby="wd-unavailable-title">
      <span className="wd-auth-kicker">Kambaz</span>
      <h1 id="wd-unavailable-title">{title}</h1>
      <p>{description}</p>
      <Link className="wd-a3-btn" href="/dashboard">Back to Dashboard</Link>
    </section>
  </main>;
}
