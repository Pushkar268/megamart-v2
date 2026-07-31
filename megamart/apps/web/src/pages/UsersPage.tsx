import { FormEvent, useState } from "react";
import { modules, users as seedUsers, type AppUser } from "../data/mock";

type Access = "None" | "Read" | "Full";

export function UsersPage() {
  const [users, setUsers] = useState<AppUser[]>(seedUsers);
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "STAFF" as AppUser["role"],
  });
  const [access, setAccess] = useState<Record<string, Access>>(
    Object.fromEntries(modules.map((m) => [m, m === "Sales" || m === "Products" ? "Full" : "Read"])),
  );

  function onCreate(event: FormEvent) {
    event.preventDefault();
    setUsers((prev) => [
      {
        id: `u${Date.now()}`,
        name: form.name.trim(),
        email: form.email.trim(),
        role: form.role,
      },
      ...prev,
    ]);
    setForm({ name: "", email: "", password: "", role: "STAFF" });
  }

  return (
    <div className="grid-2">
      <section className="panel panel-pad">
        <h2 className="section-title">Team</h2>
        <div className="table-wrap">
          <table className="data">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id}>
                  <td>{u.name}</td>
                  <td>{u.email}</td>
                  <td>
                    <span className="badge badge-info">{u.role}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <div style={{ display: "grid", gap: "1rem" }}>
        <section className="panel panel-pad">
          <h2 className="section-title">Create user</h2>
          <form className="grid-form" onSubmit={onCreate}>
            <div className="field">
              <label htmlFor="uname">Full name</label>
              <input
                id="uname"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            </div>
            <div className="field">
              <label htmlFor="uemail">Email</label>
              <input
                id="uemail"
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </div>
            <div className="field">
              <label htmlFor="upass">Password</label>
              <input
                id="upass"
                type="password"
                required
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
              />
            </div>
            <div className="field">
              <label htmlFor="urole">Role</label>
              <select
                id="urole"
                value={form.role}
                onChange={(e) => setForm({ ...form, role: e.target.value as AppUser["role"] })}
              >
                <option value="ADMIN">ADMIN</option>
                <option value="MANAGER">MANAGER</option>
                <option value="STAFF">STAFF</option>
              </select>
            </div>
            <div style={{ gridColumn: "1 / -1" }}>
              <button className="btn btn-primary" type="submit">
                Create user
              </button>
            </div>
          </form>
        </section>

        <section className="panel panel-pad">
          <h2 className="section-title">Module access</h2>
          <div className="access-grid">
            {modules.map((module) => (
              <div className="access-row" key={module}>
                <strong>{module}</strong>
                <select
                  value={access[module]}
                  onChange={(e) => setAccess({ ...access, [module]: e.target.value as Access })}
                >
                  <option>None</option>
                  <option>Read</option>
                  <option>Full</option>
                </select>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
