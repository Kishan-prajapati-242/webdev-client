import { create } from "zustand";
export type Course = {
  _id: string; name: string; number: string; description: string; image: string;
  term: string; startDate: string; endDate: string; credits: number;
};
export const emptyCourse: Course = {
  _id: "", name: "", number: "", description: "", image: "/images/a3-rs101.svg",
  term: "Fall 2026", startDate: "2026-09-09", endDate: "2026-12-18", credits: 4,
};
type State = {
  courses: Course[];
  setCourses: (courses: Course[]) => void;
  addCourse: (course: Course) => void;
  updateCourse: (course: Course) => void;
  deleteCourse: (id: string) => void;
};
export const useCoursesStore = create<State>((set) => ({
  courses: [],
  setCourses: (courses) => set({ courses }),
  addCourse: (course) => set((state) => ({ courses: state.courses.some((c) => c._id === course._id) ? state.courses.map((c) => c._id === course._id ? course : c) : [...state.courses, course] })),
  updateCourse: (course) => set((state) => ({ courses: state.courses.map((item) => item._id === course._id ? course : item) })),
  deleteCourse: (id) => set((state) => ({ courses: state.courses.filter((course) => course._id !== id) })),
}));
