"use client";

import { useEffect, useState } from "react";
import { Plus, Pencil, BookOpen } from "lucide-react";
import StatusBadge from "@/components/ui/StatusBadge";

type College = { id: string; name: string; code: string; universityId?: string; location: string; city: string; state: string; phone?: string; email?: string; isActive: boolean; _count?: { courses: number; admissions: number } };

export default function CollegesPage() {
  const [colleges, setColleges] = useState<College[]>([]);
  const [universities, setUniversities] = useState<{ id: string; name: string }[]>([]);
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState<College | null>(null);
  const [form, setForm] = useState({ name: "", code: "", universityId: "", location: "", city: "", state: "", phone: "", email: "" });
  const [saving, setSaving] = useState(false);

  const load = async () => {
    const [cr, ur] = await Promise.all([fetch("/api/admin/colleges"), fetch("/api/admin/universities")]);
    if (cr.ok) setColleges(await cr.json());
    if (ur.ok) setUniversities(await ur.json());
  };

  useEffect(() => { load(); }, []);

  const openAdd = () => { setEditing(null); setForm({ name: "", code: "", universityId: "", location: "", city: "", state: "", phone: "", email: "" }); setModal(true); };
  const openEdit = (c: College) => { setEditing(c); setForm({ name: c.name, code: c.code, universityId: c.universityId || "", location: c.location, city: c.city, state: c.state, phone: c.phone || "", email: c.email || "" }); setModal(true); };

  const save = async () => {
    setSaving(true);
    const method = editing ? "PUT" : "POST";
    const body = editing ? { id: editing.id, ...form } : form;
    const res = await fetch("/api/admin/colleges", { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    if (res.ok) { setModal(false); load(); }
    setSaving(false);
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">College Data</h1>
          <p className="text-sm text-gray-500">{colleges.length} colleges registered</p>
        </div>
        <button onClick={openAdd} className="flex items-center gap-2 bg-blue-900 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-800">
          <Plus className="w-4 h-4" /> Add College
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-100">
              {["College", "Code", "Location", "Affiliated University", "Status", ""].map(h => (
                <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {colleges.map(c => (
              <tr key={c.id} className="hover:bg-gray-50/50">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <div className="bg-blue-100 p-1.5 rounded-lg"><BookOpen className="w-3.5 h-3.5 text-blue-700" /></div>
                    <span className="font-medium text-gray-900">{c.name}</span>
                  </div>
                </td>
                <td className="px-4 py-3 font-mono text-xs text-gray-500">{c.code}</td>
                <td className="px-4 py-3 text-gray-600">{c.city}, {c.state}</td>
                <td className="px-4 py-3 text-gray-500">{universities.find(u => u.id === c.universityId)?.name || "—"}</td>
                <td className="px-4 py-3"><StatusBadge status={c.isActive ? "ACTIVE" : "SUSPENDED"} /></td>
                <td className="px-4 py-3">
                  <button onClick={() => openEdit(c)} className="p-1.5 hover:bg-gray-100 rounded-lg text-gray-500"><Pencil className="w-3.5 h-3.5" /></button>
                </td>
              </tr>
            ))}
            {colleges.length === 0 && <tr><td colSpan={6} className="text-center py-10 text-gray-400">No colleges found.</td></tr>}
          </tbody>
        </table>
      </div>

      {modal && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4" onClick={e => { if (e.target === e.currentTarget) setModal(false); }}>
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6 max-h-[90vh] overflow-y-auto">
            <h3 className="font-bold text-lg text-gray-900 mb-5">{editing ? "Edit College" : "Add College"}</h3>
            <div className="space-y-3">
              {(["name", "code", "location", "city", "state", "phone", "email"] as const).map(field => (
                <div key={field}>
                  <label className="block text-xs font-medium text-gray-600 mb-1 capitalize">{field}</label>
                  <input value={form[field]} onChange={e => setForm({ ...form, [field]: e.target.value })} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder={`Enter ${field}`} />
                </div>
              ))}
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Affiliated University (Optional)</label>
                <select value={form.universityId} onChange={e => setForm({ ...form, universityId: e.target.value })} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                  <option value="">Select University</option>
                  {universities.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
                </select>
              </div>
            </div>
            <div className="flex gap-3 mt-5">
              <button onClick={() => setModal(false)} className="flex-1 py-2 border border-gray-200 rounded-lg text-sm font-medium">Cancel</button>
              <button onClick={save} disabled={saving || !form.name || !form.code} className="flex-1 py-2 bg-blue-900 text-white rounded-lg text-sm font-medium disabled:opacity-60">{saving ? "Saving..." : "Save"}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
