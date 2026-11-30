"use client";
import { useEffect, useState, type FormEvent } from "react";
import CourseCard from "./CourseCard";
import * as client from "../courses/client";
import { useCoursesStore, emptyCourse, type Course } from "../store/coursesStore";
import { useEnrollmentsStore } from "../store/enrollmentsStore";
import { useAccount } from "../account/AccountContext";

export default function Dashboard() {
  const { courses, setCourses, addCourse, updateCourse, deleteCourse } = useCoursesStore();
  const { enrollments, setEnrollmentsForUser, addEnrollment, unenroll } = useEnrollmentsStore();
  const { currentUser } = useAccount();
  const [course, setCourse] = useState<Course>({ ...emptyCourse });
  const [showAllCourses, setShowAllCourses] = useState(false);
  const [loading, setLoading] = useState(true); const [error, setError] = useState("");
  useEffect(() => {
    void client.findAllCourses().then(setCourses).catch(() => setError("Server unavailable. Verify the Render URL and try again.")).finally(() => setLoading(false));
  }, [setCourses]);
  useEffect(() => {
    if (currentUser) void client.findUserEnrollments(currentUser._id).then((rows) => setEnrollmentsForUser(currentUser._id, rows)).catch(() => setError("Could not load enrollments."));
  }, [currentUser, setEnrollmentsForUser]);
  const visibleCourses = courses.filter((item) => !currentUser || showAllCourses ||
    enrollments.some((e) => e.user === currentUser._id && e.course === item._id));
  const setField = (key: keyof Course, value: string) => setCourse((old) => ({ ...old, [key]: value }));
  async function save(update: boolean) {
    if (!course.name.trim() || !course.number.trim()) { setError("Course name and number are required."); return; }
    try {
      const saved = update && course._id ? await client.updateCourse(course) : await client.createCourse(course);
      if (update && course._id) updateCourse(saved); else addCourse(saved);
      setCourse({ ...emptyCourse }); setError("");
    } catch { setError("Could not save course to the server."); }
  }
  async function remove(id: string, name: string) {
    if (!window.confirm(`Delete ${name}?`)) return;
    try { await client.deleteCourse(id); deleteCourse(id); setError(""); }
    catch { setError("Could not delete course."); }
  }
  async function changeEnrollment(uid: string, cid: string, enrolled: boolean) {
    try {
      if (enrolled) { await client.unenrollFromCourse(uid, cid); unenroll(uid, cid); }
      else { addEnrollment(await client.enrollIntoCourse(uid, cid)); }
    } catch { setError("Could not update course enrollment."); }
  }
  return <main className="wd-a3-page" id="wd-dashboard">
    <div className="wd-a4-header"><h1 id="wd-dashboard-title">Dashboard</h1>
      {currentUser && <button className="wd-a3-btn secondary" id="wd-enrollments-toggle" type="button"
        onClick={() => setShowAllCourses((v) => !v)}>Enrollments: {showAllCourses ? "All courses" : "My courses"}</button>}</div>
    <hr className="wd-a3-rule" />
    <form className="wd-a4-course-form" id="wd-course-form" onSubmit={(e: FormEvent<HTMLFormElement>) => { e.preventDefault(); void save(false); }}>
      <h2>Course</h2><div className="wd-a4-form-grid">
        <label>Course name<input id="wd-course-name" aria-label="Course name" value={course.name} onChange={(e) => setField("name", e.target.value)} placeholder="Course name" /></label>
        <label>Course number<input id="wd-course-number" aria-label="Course number" value={course.number} onChange={(e) => setField("number", e.target.value)} placeholder="RS105" /></label>
        <label>Start date<input id="wd-course-start-date" aria-label="Course start date" type="date" value={course.startDate} onChange={(e) => setField("startDate", e.target.value)} /></label>
        <label>Description<textarea id="wd-course-description" aria-label="Course description" rows={2} value={course.description} onChange={(e) => setField("description", e.target.value)} placeholder="What is the course about?" /></label>
      </div>
      {error && <p role="alert" className="wd-a4-error">{error} <button type="button" onClick={() => { setError(""); void client.findAllCourses().then(setCourses).catch(() => setError("Still unable to connect.")); }}>Retry</button></p>}
      <div className="wd-a4-actions"><button id="wd-add-course" className="wd-a3-btn" type="submit">Add</button>
        <button id="wd-update-course" className="wd-a3-btn secondary" type="button" onClick={() => void save(true)} disabled={!course._id}>Update</button>
        <button className="wd-a3-btn secondary" type="button" onClick={() => { setCourse({ ...emptyCourse }); setError(""); }}>Clear</button></div>
    </form>
    <h2 id="wd-dashboard-published">Published Courses ({visibleCourses.length})</h2>
    {loading && <p role="status">Loading courses from server...</p>}
    <div id="wd-dashboard-courses" className="wd-a3-grid">{visibleCourses.map((item) => {
      const enrolled = !!currentUser && enrollments.some((e) => e.user === currentUser._id && e.course === item._id);
      return <CourseCard key={item._id} course={item}
        onEdit={() => { setCourse({ ...item }); window.scrollTo({ top: 0, behavior: "smooth" }); }}
        onDelete={() => void remove(item._id, item.name)}
        enrollmentButton={currentUser && <button type="button" className={`wd-a3-btn ${enrolled ? "danger" : "success"}`}
          onClick={() => void changeEnrollment(currentUser._id, item._id, enrolled)}>{enrolled ? "Unenroll" : "Enroll"}</button>} />;
    })}</div>
  </main>;
}
