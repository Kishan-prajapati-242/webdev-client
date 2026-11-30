"use client";
import { useState } from "react";
import { HTTP_SERVER } from "./client";
export default function PathParameters() {
  const [a, setA] = useState("34"); const [b, setB] = useState("23");
  return <section className="wd-a5-panel"><h3>Path parameters</h3><div className="wd-a5-form-row">
    <label>A <input aria-label="Path number A" type="number" value={a} onChange={(e) => setA(e.target.value)} /></label>
    <label>B <input aria-label="Path number B" type="number" value={b} onChange={(e) => setB(e.target.value)} /></label>
  </div><div className="wd-a5-links">
    {([['add','+'],['subtract','−'],['multiply','×'],['divide','÷']] as const).map(([operation, sign]) =>
      <a key={operation} id={`wd-path-parameter-${operation}`} href={`${HTTP_SERVER}/lab5/${operation}/${encodeURIComponent(a)}/${encodeURIComponent(b)}`} target="_blank" rel="noreferrer">{operation}: {a} {sign} {b}</a>)}</div>
  </section>;
}
