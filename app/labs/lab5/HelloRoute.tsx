"use client";
import { useEffect, useState } from "react";
import { fetchHello } from "./client";
export default function HelloRoute() {
  const [message, setMessage] = useState("");
  useEffect(() => { void fetchHello().then((json) => setMessage(json.message)).catch(() => setMessage("Could not load hello route.")); }, []);
  return <section className="wd-a5-panel"><h3>Next.js hello route handler</h3>
    <p>{message || "Loading /api/lab5/hello..."}</p><a href="/api/lab5/hello" target="_blank" rel="noreferrer">View JSON</a></section>;
}
