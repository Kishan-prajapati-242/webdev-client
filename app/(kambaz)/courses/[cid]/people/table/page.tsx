"use client";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { useAccount, type User } from "../../../../account/AccountContext";
import * as client from "../../../client";
export default function PeopleTable() {
  const { cid } = useParams<{ cid: string }>();
  const { users, refreshUsers } = useAccount();
  const [people, setPeople] = useState<User[]>([]); const [selectedUser, setSelectedUser] = useState(""); const [error, setError] = useState("");
  useEffect(() => {
    void client.findPeopleForCourse(cid).then(setPeople).catch(() => setError("Unable to load enrolled users."));
    void refreshUsers().catch(() => {});
  }, [cid, refreshUsers]);
  const enrolled = new Set(people.map((user) => user._id));
  async function addUser() {
    if (!selectedUser) return;
    try { await client.enrollIntoCourse(selectedUser, cid); setPeople(await client.findPeopleForCourse(cid)); setSelectedUser(""); setError(""); }
    catch { setError("Could not enroll user."); }
  }
  async function removeUser(uid: string) {
    try { await client.unenrollFromCourse(uid, cid); setPeople(await client.findPeopleForCourse(cid)); setError(""); }
    catch { setError("Could not unenroll user."); }
  }
  return <div id="wd-people-table"><h2>People ({people.length})</h2>
    <div className="wd-a4-actions" style={{ marginBottom: 16 }}>
      <select aria-label="Choose a user to enroll" value={selectedUser} onChange={(e) => setSelectedUser(e.target.value)}>
        <option value="">Choose a user</option>{users.filter((user) => !enrolled.has(user._id)).map((user) => <option key={user._id} value={user._id}>{user.firstName} {user.lastName}</option>)}
      </select>
      <button type="button" className="wd-a3-btn" disabled={!selectedUser} onClick={() => void addUser()}>Add person</button>
    </div>
    {error && <p role="alert" className="wd-a4-error">{error}</p>}
    <div className="wd-a3-table-wrap"><table className="wd-a3-table"><thead><tr><th>Name</th><th>Login ID</th><th>Role</th><th>Action</th></tr></thead>
      <tbody>{people.map((user) => <tr key={user._id}><td>{user.firstName} {user.lastName}</td><td>{user.username}</td><td>{user.role}</td><td>
        <button type="button" className="wd-a3-btn danger" onClick={() => void removeUser(user._id)}>Unenroll</button>
      </td></tr>)}</tbody></table></div>
  </div>;
}
