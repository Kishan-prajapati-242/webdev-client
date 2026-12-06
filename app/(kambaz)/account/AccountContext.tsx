"use client";
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import * as client from "../courses/client";
export type User = { _id: string; username: string; firstName: string; lastName: string;
  role: string; email: string; password?: string; dob?: string };
export const emptyUser: User = { _id: "", username: "", firstName: "", lastName: "", role: "STUDENT", email: "" };
type AccountValue = { currentUser: User | null; users: User[];
  signin: (username: string, password: string) => Promise<boolean>;
  signup: (user: User) => Promise<User>; updateProfile: (user: User) => Promise<User>;
  signout: () => Promise<void>; refreshUsers: () => Promise<void> };
const Context = createContext<AccountValue | null>(null);
export function AccountProvider({ children }: { children: ReactNode }) {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const authSequence = useRef(0);
  const refreshUsers = useCallback(async () => {
    setUsers(await client.findAllUsers());
  }, []);
  useEffect(() => {
    // Ignore slow profile responses if someone signed in while the request was pending.
    const sequence = authSequence.current;
    void client.profile().then((user) => { if (authSequence.current === sequence) setCurrentUser(user); })
      .catch(() => { if (authSequence.current === sequence) setCurrentUser(null); });
    void client.findAllUsers().then(setUsers).catch(() => setUsers([]));
  }, []);
  async function signin(username: string, password: string) {
    try { const user = await client.signin(username, password); authSequence.current++; setCurrentUser(user); return true; }
    catch { return false; }
  }
  async function signup(user: User) {
    const created = await client.signup(user);
    authSequence.current++;
    setCurrentUser(created);
    // The account is already created; a failed list refresh must not report signup as failed.
    void refreshUsers().catch(() => {});
    return created;
  }
  async function updateProfile(user: User) {
    const saved = await client.updateProfile(user);
    authSequence.current++; setCurrentUser(saved); await refreshUsers(); return saved;
  }
  async function signout() { await client.signout(); authSequence.current++; setCurrentUser(null); }
  return <Context.Provider value={{ currentUser, users, signin, signup, updateProfile, signout, refreshUsers }}>{children}</Context.Provider>;
}
export function useAccount() { const context = useContext(Context); if (!context) throw new Error("AccountProvider is missing"); return context; }
