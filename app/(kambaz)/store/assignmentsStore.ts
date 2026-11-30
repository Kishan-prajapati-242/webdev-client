import { create } from "zustand";
export type Assignment = { _id: string; title: string; course: string; description: string;
  points: number; due: string; available: string; until?: string };
export const emptyAssignment: Assignment = { _id: "", title: "", course: "", description: "", points: 100, due: "", available: "", until: "" };
type State = { assignments: Assignment[]; setAssignmentsForCourse: (cid: string, assignments: Assignment[]) => void;
  addAssignment: (a: Assignment) => void; updateAssignment: (a: Assignment) => void; deleteAssignment: (id: string) => void };
export const useAssignmentsStore = create<State>((set) => ({
  assignments: [],
  setAssignmentsForCourse: (cid, assignments) => set((state) => ({ assignments: [...state.assignments.filter((a) => a.course !== cid), ...assignments] })),
  addAssignment: (a) => set((state) => ({ assignments: [...state.assignments, a] })),
  updateAssignment: (a) => set((state) => ({ assignments: state.assignments.map((item) => item._id === a._id ? a : item) })),
  deleteAssignment: (id) => set((state) => ({ assignments: state.assignments.filter((item) => item._id !== id) })),
}));
