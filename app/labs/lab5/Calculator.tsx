"use client";
import { useState } from "react";
export default function Calculator() {
  const [a, setA] = useState("3"); const [b, setB] = useState("5");
  const [operation, setOperation] = useState("add"); const [output, setOutput] = useState("");
  async function calculate() {
    try {
      const query = new URLSearchParams({ a, b, operation });
      const response = await fetch(`/api/lab5/calculator?${query}`);
      const data = await response.json();
      if (!response.ok) { setOutput(String(data.error || "Calculation failed")); return; }
      setOutput(`${data.a} ${operation} ${data.b} = ${data.result}`);
    } catch { setOutput("Unable to reach the Next.js route handler."); }
  }
  return <section className="wd-a5-panel"><h3>Next.js calculator route handler</h3>
    <div className="wd-a5-form-row"><label>A <input aria-label="Next calculator A" type="number" value={a} onChange={(e) => setA(e.target.value)} /></label>
      <label>B <input aria-label="Next calculator B" type="number" value={b} onChange={(e) => setB(e.target.value)} /></label>
      <label>Operation <select value={operation} onChange={(e) => setOperation(e.target.value)}>{['add','subtract','multiply','divide'].map((op) => <option key={op}>{op}</option>)}</select></label>
      <button type="button" onClick={() => void calculate()}>Calculate</button></div>
    <p aria-live="polite">{output || "Choose an operation and click Calculate."}</p>
  </section>;
}
