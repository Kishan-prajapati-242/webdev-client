"use client";
import { useState } from "react";
import { HTTP_SERVER } from "./client";
export default function QueryParameters() {
  const [a, setA] = useState("34"); const [b, setB] = useState("23");
  return <section className="wd-a5-panel"><h3>Query parameters</h3><div className="wd-a5-form-row">
    <label>A <input type="number" aria-label="Query number A" value={a} onChange={(e) => setA(e.target.value)} /></label>
    <label>B <input type="number" aria-label="Query number B" value={b} onChange={(e) => setB(e.target.value)} /></label>
  </div><div className="wd-a5-links">
    {(['add','subtract','multiply','divide'] as const).map((operation) =>
      <a key={operation} id={`wd-query-parameter-${operation}`} href={`${HTTP_SERVER}/lab5/calculator?operation=${operation}&a=${encodeURIComponent(a)}&b=${encodeURIComponent(b)}`} target="_blank" rel="noreferrer">{operation} {a} and {b}</a>)}</div>
  </section>;
}
