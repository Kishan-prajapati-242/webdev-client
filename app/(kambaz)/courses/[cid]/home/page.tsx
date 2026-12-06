"use client";
import { useEffect } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useCoursesStore } from "../../../store/coursesStore";
import { useModulesStore } from "../../../store/modulesStore";
import * as client from "../../client";
export default function CourseHome() {
  const { cid } = useParams<{ cid: string }>();
  const course = useCoursesStore((state) => state.courses.find((entry) => entry._id === cid));
  const allModules = useModulesStore((state) => state.modules);
  const modules = allModules.filter((entry) => entry.course === cid);
  const setModulesForCourse = useModulesStore((state) => state.setModulesForCourse);
  useEffect(() => { void client.findModulesForCourse(cid).then((list) => setModulesForCourse(cid, list)).catch(() => {}); }, [cid, setModulesForCourse]);
  return <main id="wd-home"><div className="wd-course-welcome">
    <span className="wd-auth-kicker">{course?.number || cid} · {course?.term || "Course"}</span>
    <h2>Welcome to {course?.name || "your course"}</h2><p>{course?.description}</p>
    <div className="wd-course-actions"><Link className="wd-a3-btn" href={`/courses/${cid}/pazza`}>Open Pazza</Link>
      <Link className="wd-a3-btn secondary" href={`/courses/${cid}/modules`}>View modules</Link></div></div>
    <section className="wd-course-modules"><h3>Course modules</h3>
      {modules.length ? <ul>{modules.map((module) => <li key={module._id}>{module.name}</li>)}</ul>
        : <p>Modules will appear here when they are available.</p>}
    </section></main>;
}
