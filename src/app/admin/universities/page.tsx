"use client";

import { useEffect, useState } from "react";
import { Plus, Pencil, GraduationCap, X, Check } from "lucide-react";
import StatusBadge from "@/components/ui/StatusBadge";

type University = { id: string; name: string; code: string; location: string; city: string; state: string; phone?: string; email?: string; isActive: boolean; _count?: { courses: number; admissions: number } };

const EMPTY: Omit<University, "id" | "isActive" | "_count"> = { name: "", code: "", location: "", city: "", state: "", phone: "", email: "" };

export default function UniversitiesPage() {
  const [universities, setUniversities] = useState<University[]>([]);
  const [modal, setModal] = useState<{ open: boolean; editing?: University }>({ open: false });
  const [form, setForm] = useState<typeof EMPTY>(EMPTY);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    const res = await fetch("/api/admin/universities");
    if (res.ok) setUniversities(await res.json());
  };

  useEffect(() => { load(); }, []);

  const openAdd = () => { setForm(EMPTY); setModal({ open: true }); };
  const openEdit = (u: University) => { setForm({ name: u.name, code: u.code, location: u.location, city: u.city, state: u.state, phone: u.phone || "", email: u.email || "" }); setModal({ open: true, editing: u }); };

  const save = async () => {
    setSaving(true);
    const method = modal.editing ? "PUT" : "POST";
    const body = modal.editing ? { id: modal.editing.id, ...form } : form;
    const res = await fetch("/api/admin/universities", { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    if (res.ok) { setModal({ open: false }); load(); }
    setSaving(false);
  };

  const toggleActive = async (u: University) => {
    await fetch("/api/admin/universities", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: u.id, isActive: !u.isActive }) });
    load();
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">University Data</h1>
          <p className="text-sm text-gray-500">{universities.length} universities registered</p>
        </div>
        <button onClick={openAdd} className="flex items-center gap-2 bg-blue-900 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-800">
          <Plus className="w-4 h-4" /> Add University
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-100">
              {["University", "Code", "Location", "Courses", "Admissions", "Status", ""].map(h => (
                <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {universities.map(u => (
              <tr key={u.id} className="hover:bg-gray-50/50 transition-colors">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <div className="bg-purple-100 p-1.5 rounded-lg"><GraduationCap className="w-3.5 h-3.5 text-purple-700" /></div>
                    <span className="font-medium text-gray-900">{u.name}</span>
                  </div>
                </td>
                <td className="px-4 py-3 text-gray-500 font-mono text-xs">{u.code}</td>
                <td className="px-4 py-3 text-gray-600">{u.city}, {u.state}</td>
                <td className="px-4 py-3"><span className="bg-blue-50 text-blue-700 px-2 py-0.5 rounded-full text-xs font-medium">{u._count?.courses || 0} courses</span></td>
                <td className="px-4 py-3 text-gray-600">{u._count?.admissions || 0}</td>
                <td className="px-4 py-3"><StatusBadge status={u.isActive ? "ACTIVE" : "SUSPENDED"} /></td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-1">
                    <button onClick={() => openEdit(u)} className="p-1.5 hover:bg-gray-100 rounded-lg text-gray-500"><Pencil className="w-3.5 h-3.5" /></button>
                    <button onClick={() => toggleActive(u)} className={`p-1.5 rounded-lg text-xs ${u.isActive ? "hover:bg-red-50 text-red-500" : "hover:bg-green-50 text-green-500"}`}>
                      {u.isActive ? <X className="w-3.5 h-3.5" /> : <Check className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {universities.length === 0 && (
              <tr><td colSpan={7} className="text-center py-10 text-gray-400">No universities found. Add one to get started.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {modal.open && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4" onClick={e => { if (e.target === e.currentTarget) setModal({ open: false }); }}>
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6">
            <h3 className="font-bold text-lg text-gray-900 mb-5">{modal.editing ? "Edit University" : "Add University"}</h3>
            <div className="space-y-3">
              {(["name", "code", "location", "city", "state", "phone", "email"] as const).map(field => (
                <div key={field}>
                  <label className="block text-xs font-medium text-gray-600 mb-1 capitalize">{field}</label>
                  <input
                    value={form[field]}
                    onChange={e => setForm({ ...form, [field]: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder={field === "code" ? "e.g. RMLAU" : `Enter ${field}`}
                  />
                </div>
              ))}
            </div>
            <div className="flex gap-3 mt-5">
              <button onClick={() => setModal({ open: false })} className="flex-1 py-2 border border-gray-200 rounded-lg text-sm font-medium hover:bg-gray-50">Cancel</button>
              <button onClick={save} disabled={saving || !form.name || !form.code} className="flex-1 py-2 bg-blue-900 text-white rounded-lg text-sm font-medium hover:bg-blue-800 disabled:opacity-60">
                {saving ? "Saving..." : "Save"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
