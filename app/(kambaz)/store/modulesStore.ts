import { create } from "zustand";
export type Lesson = { _id: string; name: string; description: string; module: string };
export type Module = { _id: string; name: string; description: string; course: string; lessons: Lesson[] };
type State = { modules: Module[]; setModulesForCourse: (cid: string, modules: Module[]) => void;
  addModule: (module: Module) => void; updateModule: (module: Module) => void; deleteModule: (id: string) => void };
export const useModulesStore = create<State>((set) => ({
  modules: [],
  setModulesForCourse: (cid, modules) => set((state) => ({ modules: [...state.modules.filter((item) => item.course !== cid), ...modules] })),
  addModule: (module) => set((state) => ({ modules: [...state.modules, module] })),
  updateModule: (module) => set((state) => ({ modules: state.modules.map((item) => item._id === module._id ? module : item) })),
  deleteModule: (id) => set((state) => ({ modules: state.modules.filter((item) => item._id !== id) })),
}));
