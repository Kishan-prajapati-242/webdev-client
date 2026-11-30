import { create } from "zustand";
export type Enrollment = { _id: string; user: string; course: string };
type State = { enrollments: Enrollment[];
  setEnrollmentsForCourse: (cid: string, enrollments: Enrollment[]) => void;
  setEnrollmentsForUser: (uid: string, enrollments: Enrollment[]) => void;
  addEnrollment: (enrollment: Enrollment) => void;
  unenroll: (uid: string, cid: string) => void;
};
export const useEnrollmentsStore = create<State>((set) => ({
  enrollments: [],
  setEnrollmentsForCourse: (cid, enrollments) => set((state) => ({ enrollments: [...state.enrollments.filter((e) => e.course !== cid), ...enrollments] })),
  setEnrollmentsForUser: (uid, enrollments) => set((state) => ({ enrollments: [...state.enrollments.filter((e) => e.user !== uid), ...enrollments] })),
  addEnrollment: (enrollment) => set((state) => ({ enrollments: [...state.enrollments.filter((e) => !(e.user === enrollment.user && e.course === enrollment.course)), enrollment] })),
  unenroll: (uid, cid) => set((state) => ({ enrollments: state.enrollments.filter((e) => e.user !== uid || e.course !== cid) })),
}));
