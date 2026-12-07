"use client";

import { useEffect, useState } from "react";
import { UserPlus, Mail, Shield, Building2, RefreshCw } from "lucide-react";

type User = {
  id: string;
  name: string;
  email: string;
  role: string;
  centerId: string | null;
  createdAt: string;
  center?: { name: string; code: string } | null;
};
type Center = { id: string; name: string; code: string };

const ROLES = ["ADMIN", "MANAGER", "ACCOUNTANT", "CENTER", "COORDINATOR"] as const;
const ROLE_COLOR: Record<string, string> = {
  ADMIN: "bg-blue-100 text-blue-700",
  MANAGER: "bg-purple-100 text-purple-700",
  ACCOUNTANT: "bg-green-100 text-green-700",
  CENTER: "bg-orange-100 text-orange-700",
  COORDINATOR: "bg-pink-100 text-pink-700",
};

const INPUT = "w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500";
const LABEL = "block text-xs font-medium text-gray-600 mb-1";

export default function UsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [centers, setCenters] = useState<Center[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [form, setForm] = useState({ name: "", email: "", password: "", role: "MANAGER" as typeof ROLES[number], centerId: "" });

  const load = async () => {
    setLoading(true);
    const [ur, cr] = await Promise.all([
      fetch("/api/admin/users", { credentials: "include" }),
      fetch("/api/admin/centers", { credentials: "include" }),
    ]);
    if (ur.ok) setUsers(await ur.json());
    if (cr.ok) setCenters(await cr.json());
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm(f => ({ ...f, [k]: e.target.value }));

  const submit = async () => {
    setErr(null);
    if (!form.name || !form.email || !form.password) { setErr("Name, email, and password are required."); return; }
    setSaving(true);
    const r = await fetch("/api/admin/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, centerId: form.centerId || undefined }),
    });
    if (r.ok) {
      setShowForm(false);
      setForm({ name: "", email: "", password: "", role: "MANAGER", centerId: "" });
      load();
    } else {
      const d = await r.json();
      setErr(d.error || "Failed to create user");
    }
    setSaving(false);
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">User Management</h1>
          <p className="text-sm text-gray-500">{users.length} accounts registered</p>
        </div>
        <button
          onClick={() => setShowForm(v => !v)}
          className="flex items-center gap-2 bg-blue-900 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-800"
        >
          <UserPlus className="w-4 h-4" /> Add User
        </button>
      </div>

      {/* Create user form */}
      {showForm && (
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
          <h2 className="font-semibold text-gray-900 mb-4">Create New User</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className={LABEL}>Full Name <span className="text-red-500">*</span></label>
              <input value={form.name} onChange={set("name")} className={INPUT} placeholder="e.g. Ramesh Gupta" />
            </div>
            <div>
              <label className={LABEL}>Email <span className="text-red-500">*</span></label>
              <input value={form.email} onChange={set("email")} type="email" className={INPUT} />
            </div>
            <div>
              <label className={LABEL}>Password <span className="text-red-500">*</span></label>
              <input value={form.password} onChange={set("password")} type="password" className={INPUT} />
            </div>
            <div>
              <label className={LABEL}>Role <span className="text-red-500">*</span></label>
              <select value={form.role} onChange={set("role")} className={INPUT}>
                {ROLES.map(r => <option key={r} value={r}>{r}</option>)}
              </select>
            </div>
            <div className="md:col-span-2">
              <label className={LABEL}>Assign to Centre (optional — for MANAGER / CENTER / COORDINATOR)</label>
              <select value={form.centerId} onChange={set("centerId")} className={INPUT}>
                <option value="">No centre</option>
                {centers.map(c => <option key={c.id} value={c.id}>{c.name} ({c.code})</option>)}
              </select>
            </div>
          </div>
          {err && <p className="text-sm text-red-600 bg-red-50 rounded-lg px-3 py-2 mt-3">{err}</p>}
          <div className="flex gap-3 mt-4">
            <button onClick={() => { setShowForm(false); setErr(null); }} className="flex-1 py-2 border border-gray-200 rounded-lg text-sm font-medium hover:bg-gray-50">Cancel</button>
            <button onClick={submit} disabled={saving} className="flex-1 py-2 bg-blue-900 text-white rounded-lg text-sm font-medium hover:bg-blue-800 disabled:opacity-60">
              {saving ? <span className="flex items-center justify-center gap-2"><RefreshCw className="w-3.5 h-3.5 animate-spin" /> Creating…</span> : "Create User"}
            </button>
          </div>
        </div>
      )}

      {/* Users table */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center h-40"><div className="w-8 h-8 border-4 border-blue-200 border-t-blue-700 rounded-full animate-spin" /></div>
        ) : users.length === 0 ? (
          <div className="p-8 text-center text-gray-400 text-sm">No users found.</div>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-gray-500 text-xs uppercase">
              <tr>
                <th className="text-left px-4 py-3">Name</th>
                <th className="text-left px-4 py-3">Email</th>
                <th className="text-left px-4 py-3">Role</th>
                <th className="text-left px-4 py-3">Assigned Centre</th>
                <th className="text-left px-4 py-3">Joined</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {users.map(u => (
                <tr key={u.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium text-gray-900 flex items-center gap-2">
                    <div className="w-7 h-7 rounded-full bg-blue-100 flex items-center justify-center text-xs font-bold text-blue-700 flex-shrink-0">
                      {u.name.charAt(0).toUpperCase()}
                    </div>
                    {u.name}
                  </td>
                  <td className="px-4 py-3 text-gray-500 flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5 text-gray-300 flex-shrink-0" />{u.email}
                  </td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${ROLE_COLOR[u.role] ?? "bg-gray-100 text-gray-700"}`}>
                      <Shield className="w-3 h-3 inline-block mr-0.5 -mt-0.5" />{u.role}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-gray-500">
                    {u.center ? (
                      <span className="flex items-center gap-1.5"><Building2 className="w-3.5 h-3.5 text-gray-300" />{u.center.name} <span className="text-gray-400">({u.center.code})</span></span>
                    ) : "—"}
                  </td>
                  <td className="px-4 py-3 text-gray-400">{new Date(u.createdAt).toLocaleDateString("en-IN")}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
