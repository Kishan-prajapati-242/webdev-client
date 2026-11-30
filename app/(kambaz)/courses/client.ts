import axios from "axios";
import type { Course } from "../store/coursesStore";
import type { Module } from "../store/modulesStore";
import type { Assignment } from "../store/assignmentsStore";
import type { Enrollment } from "../store/enrollmentsStore";
import type { User } from "../account/AccountContext";

export const HTTP_SERVER = process.env.NEXT_PUBLIC_HTTP_SERVER || "http://localhost:4000";
export const api = axios.create({ baseURL: HTTP_SERVER, withCredentials: true, timeout: 120000 });

export const findAllCourses = async () => (await api.get<Course[]>("/api/courses")).data;
export const findCourse = async (id: string) => (await api.get<Course>(`/api/courses/${encodeURIComponent(id)}`)).data;
export const createCourse = async (course: Course) => (await api.post<Course>("/api/courses", course)).data;
export const updateCourse = async (course: Course) => (await api.put<Course>(`/api/courses/${encodeURIComponent(course._id)}`, course)).data;
export const deleteCourse = async (id: string) => (await api.delete(`/api/courses/${encodeURIComponent(id)}`)).data;

export const findModulesForCourse = async (cid: string) => (await api.get<Module[]>(`/api/courses/${encodeURIComponent(cid)}/modules`)).data;
export const createModuleForCourse = async (cid: string, module: Module) => (await api.post<Module>(`/api/courses/${encodeURIComponent(cid)}/modules`, module)).data;
export const updateModule = async (module: Module) => (await api.put<Module>(`/api/modules/${encodeURIComponent(module._id)}`, module)).data;
export const deleteModule = async (id: string) => (await api.delete(`/api/modules/${encodeURIComponent(id)}`)).data;

export const findAssignmentsForCourse = async (cid: string) => (await api.get<Assignment[]>(`/api/courses/${encodeURIComponent(cid)}/assignments`)).data;
export const findAssignment = async (aid: string) => (await api.get<Assignment>(`/api/assignments/${encodeURIComponent(aid)}`)).data;
export const createAssignmentForCourse = async (cid: string, assignment: Assignment) => (await api.post<Assignment>(`/api/courses/${encodeURIComponent(cid)}/assignments`, assignment)).data;
export const updateAssignment = async (assignment: Assignment) => (await api.put<Assignment>(`/api/assignments/${encodeURIComponent(assignment._id)}`, assignment)).data;
export const deleteAssignment = async (aid: string) => (await api.delete(`/api/assignments/${encodeURIComponent(aid)}`)).data;

export const findAllUsers = async () => (await api.get<User[]>("/api/users")).data;
export const findPeopleForCourse = async (cid: string) => (await api.get<User[]>(`/api/courses/${encodeURIComponent(cid)}/people`)).data;
export const findCourseEnrollments = async (cid: string) => (await api.get<Enrollment[]>(`/api/courses/${encodeURIComponent(cid)}/enrollments`)).data;
export const findUserEnrollments = async (uid: string) => (await api.get<Enrollment[]>(`/api/users/${encodeURIComponent(uid)}/enrollments`)).data;
export const enrollIntoCourse = async (uid: string, cid: string) => (await api.post<Enrollment>(`/api/users/${encodeURIComponent(uid)}/courses/${encodeURIComponent(cid)}`)).data;
export const unenrollFromCourse = async (uid: string, cid: string) => (await api.delete(`/api/users/${encodeURIComponent(uid)}/courses/${encodeURIComponent(cid)}`)).data;

export const signin = async (username: string, password: string) => (await api.post<User>("/api/users/signin", { username, password })).data;
export const signup = async (user: User) => (await api.post<User>("/api/users/signup", user)).data;
export const profile = async () => (await api.get<User>("/api/users/profile")).data;
export const updateProfile = async (user: User) => (await api.put<User>(`/api/users/${encodeURIComponent(user._id)}`, user)).data;
export const signout = async () => (await api.post("/api/users/signout")).data;
