"use client";

import { useEffect, useState } from "react";
import { Plus, Pencil, Building2, User } from "lucide-react";
import StatusBadge from "@/components/ui/StatusBadge";

function fmt(n: number) {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n);
}

type StaffUser = { id: string; name: string; email: string };
type Center = {
  id: string; name: string; code: string; address: string; city: string; state: string;
  phone: string; email: string; contactPerson?: string; walletBalance: number; status: string;
  managerId?: string | null; coordinatorId?: string | null;
  manager?: StaffUser | null; coordinator?: StaffUser | null;
  _count?: { admissions: number; courses: number; issues: number };
};

const INPUT = "w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500";
const LABEL = "block text-xs font-medium text-gray-600 mb-1";

export default function CentersPage() {
  const [centers, setCenters] = useState<Center[]>([]);
  const [managers, setManagers] = useState<StaffUser[]>([]);
  const [coordinators, setCoordinators] = useState<StaffUser[]>([]);
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState<Center | null>(null);
  const [form, setForm] = useState({
    name: "", code: "", address: "", city: "", state: "", phone: "", email: "",
    contactPerson: "", password: "", managerId: "", coordinatorId: "",
  });
  const [saving, setSaving] = useState(false);

  const load = async () => {
    const r = await fetch("/api/admin/centers", { credentials: "include" });
    if (r.ok) setCenters(await r.json());
  };

  const loadUsers = async () => {
    const r = await fetch("/api/admin/users", { credentials: "include" });
    if (r.ok) {
      const users: (StaffUser & { role: string })[] = await r.json();
      setManagers(users.filter(u => u.role === "MANAGER"));
      setCoordinators(users.filter(u => u.role === "COORDINATOR"));
    }
  };

  useEffect(() => { load(); loadUsers(); }, []);

  const openAdd = () => {
    setEditing(null);
    setForm({ name: "", code: "", address: "", city: "", state: "", phone: "", email: "", contactPerson: "", password: "", managerId: "", coordinatorId: "" });
    setModal(true);
  };

  const openEdit = (c: Center) => {
    setEditing(c);
    setForm({ name: c.name, code: c.code, address: c.address, city: c.city, state: c.state, phone: c.phone, email: c.email, contactPerson: c.contactPerson || "", password: "", managerId: c.managerId || "", coordinatorId: c.coordinatorId || "" });
    setModal(true);
  };

  const save = async () => {
    setSaving(true);
    const method = editing ? "PUT" : "POST";
    const body = editing
      ? { id: editing.id, name: form.name, code: form.code, address: form.address, city: form.city, state: form.state, phone: form.phone, email: form.email, contactPerson: form.contactPerson, managerId: form.managerId || null, coordinatorId: form.coordinatorId || null }
      : { ...form, managerId: form.managerId || null, coordinatorId: form.coordinatorId || null };
    const r = await fetch("/api/admin/centers", { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    if (r.ok) { setModal(false); load(); }
    setSaving(false);
  };

  const toggleStatus = async (c: Center) => {
    await fetch("/api/admin/centers", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: c.id, status: c.status === "ACTIVE" ? "SUSPENDED" : "ACTIVE" }) });
    load();
  };

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm(f => ({ ...f, [k]: e.target.value }));

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Computer Centre Management</h1>
          <p className="text-sm text-gray-500">{centers.length} centres registered</p>
        </div>
        <button onClick={openAdd} className="flex items-center gap-2 bg-blue-900 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-800">
          <Plus className="w-4 h-4" /> Create Centre
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {centers.map(c => (
          <div key={c.id} className="bg-white rounded-xl p-5 shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center gap-2">
                <div className="bg-orange-100 p-2 rounded-lg"><Building2 className="w-4 h-4 text-orange-700" /></div>
                <div>
                  <h3 className="font-bold text-gray-900 text-sm">{c.name}</h3>
                  <span className="text-xs font-mono text-gray-400">{c.code}</span>
                </div>
              </div>
              <StatusBadge status={c.status} />
            </div>
            <div className="space-y-1 text-xs text-gray-500 mb-3">
              <p>{c.address}, {c.city}, {c.state}</p>
              <p>{c.phone} · {c.email}</p>
              {c.contactPerson && <p>Contact: {c.contactPerson}</p>}
            </div>
            {/* Staff assignment */}
            <div className="flex gap-2 mb-3">
              <div className={`flex-1 flex items-center gap-1.5 px-2 py-1 rounded-lg text-xs ${c.manager ? "bg-purple-50 text-purple-700" : "bg-red-50 text-red-600"}`}>
                <User className="w-3 h-3 flex-shrink-0" />
                <span className="truncate">{c.manager ? c.manager.name : "No Manager"}</span>
              </div>
              <div className={`flex-1 flex items-center gap-1.5 px-2 py-1 rounded-lg text-xs ${c.coordinator ? "bg-pink-50 text-pink-700" : "bg-red-50 text-red-600"}`}>
                <User className="w-3 h-3 flex-shrink-0" />
                <span className="truncate">{c.coordinator ? c.coordinator.name : "No Coordinator"}</span>
              </div>
            </div>
            <div className="flex gap-3 text-xs">
              <span className="bg-blue-50 text-blue-700 px-2 py-1 rounded-full">{c._count?.courses || 0} courses</span>
              <span className="bg-green-50 text-green-700 px-2 py-1 rounded-full">{c._count?.admissions || 0} admissions</span>
              <span className="bg-purple-50 text-purple-700 px-2 py-1 rounded-full">{fmt(c.walletBalance)} wallet</span>
            </div>
            <div className="flex gap-2 mt-3 pt-3 border-t border-gray-50">
              <button onClick={() => openEdit(c)} className="flex-1 flex items-center justify-center gap-1 py-1.5 text-xs border border-gray-200 rounded-lg hover:bg-gray-50 font-medium text-gray-600">
                <Pencil className="w-3 h-3" /> Edit
              </button>
              <button onClick={() => toggleStatus(c)} className={`flex-1 py-1.5 text-xs rounded-lg font-medium transition-colors ${c.status === "ACTIVE" ? "bg-red-50 text-red-600 hover:bg-red-100" : "bg-green-50 text-green-600 hover:bg-green-100"}`}>
                {c.status === "ACTIVE" ? "Suspend" : "Activate"}
              </button>
            </div>
          </div>
        ))}
        {centers.length === 0 && (
          <div className="col-span-3 bg-white rounded-xl p-10 text-center text-gray-400 border border-gray-100">
            No computer centres registered yet.
          </div>
        )}
      </div>

      {modal && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4" onClick={e => { if (e.target === e.currentTarget) setModal(false); }}>
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6 max-h-[90vh] overflow-y-auto">
            <h3 className="font-bold text-lg text-gray-900 mb-5">{editing ? "Edit Centre" : "Create Computer Centre"}</h3>
            <div className="space-y-3">
              {([
                { key: "name", label: "Centre Name" }, { key: "code", label: "Centre Code (e.g. ABC001)" },
                { key: "address", label: "Address" }, { key: "city", label: "City" }, { key: "state", label: "State" },
                { key: "phone", label: "Phone" }, { key: "email", label: "Email" }, { key: "contactPerson", label: "Contact Person" },
                ...(!editing ? [{ key: "password", label: "Login Password" }] : []),
              ] as { key: keyof typeof form; label: string }[]).map(({ key, label }) => (
                <div key={key}>
                  <label className={LABEL}>{label}</label>
                  <input value={form[key]} type={key === "password" ? "password" : "text"} onChange={set(key)} className={INPUT} />
                </div>
              ))}
              {/* Staff assignment */}
              <div className="border-t border-gray-100 pt-3 space-y-3">
                <p className="text-xs font-semibold text-gray-700 uppercase tracking-wide">Staff Assignment</p>
                <div>
                  <label className={LABEL}>Assign Manager</label>
                  <select value={form.managerId} onChange={set("managerId")} className={INPUT}>
                    <option value="">No Manager</option>
                    {managers.map(m => <option key={m.id} value={m.id}>{m.name} ({m.email})</option>)}
                  </select>
                </div>
                <div>
                  <label className={LABEL}>Assign Coordinator</label>
                  <select value={form.coordinatorId} onChange={set("coordinatorId")} className={INPUT}>
                    <option value="">No Coordinator</option>
                    {coordinators.map(c => <option key={c.id} value={c.id}>{c.name} ({c.email})</option>)}
                  </select>
                </div>
              </div>
            </div>
            <div className="flex gap-3 mt-5">
              <button onClick={() => setModal(false)} className="flex-1 py-2 border border-gray-200 rounded-lg text-sm">Cancel</button>
              <button onClick={save} disabled={saving || !form.name} className="flex-1 py-2 bg-blue-900 text-white rounded-lg text-sm disabled:opacity-60">{saving ? "Saving…" : "Save"}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
