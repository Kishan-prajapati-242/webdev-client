"use client";
import { useEffect, useState, type ReactNode } from "react";
import { useParams } from "next/navigation";
import { useCoursesStore } from "../../store/coursesStore";
import CourseNavigation from "./Navigation";
import Breadcrumb from "./Breadcrumb";
import * as client from "../client";
export default function CourseLayout({ children }: { children: ReactNode }) {
  const { cid } = useParams<{ cid: string }>();
  const course = useCoursesStore((state) => state.courses.find((c) => c._id === cid));
  const addCourse = useCoursesStore((state) => state.addCourse);
  const [expanded, setExpanded] = useState(true); const [loading, setLoading] = useState(true);
  useEffect(() => {
    void client.findCourse(cid).then(addCourse).catch(() => {}).finally(() => setLoading(false));
  }, [cid, addCourse]);
  if (!course) return <main className="wd-a3-page"><h2>{loading ? "Loading course..." : "Course not found"}</h2></main>;
  return <div className="wd-a3-page">
    <button id="wd-course-nav-toggle" className="wd-a4-nav-toggle" type="button" aria-expanded={expanded}
      onClick={() => setExpanded(!expanded)}>☰ Course navigation</button>
    <div className={`wd-a3-course-shell ${expanded ? "" : "wd-a4-nav-collapsed"}`}>
      {expanded && <CourseNavigation cid={cid} />}
      <main><Breadcrumb cid={cid} />{children}</main>
    </div>
  </div>;
}
