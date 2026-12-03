"use client";

import { useEffect, useState } from "react";
import { Plus, Pencil, BookOpen, ToggleLeft, ToggleRight } from "lucide-react";

function fmt(n: number) { return `₹${n.toLocaleString("en-IN")}`; }

type Course = { id: string; name: string; category: string; duration: string; baseFee: number; isActive: boolean };

const CATEGORIES = ["Computer Course", "Diploma", "Degree", "Certificate", "Other"];

export default function CenterCoursesPage() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState<Course | null>(null);
  const [form, setForm] = useState({ name: "", category: "Computer Course", duration: "", baseFee: "" });
  const [saving, setSaving] = useState(false);

  const load = async () => { const r = await fetch("/api/center/courses"); if (r.ok) setCourses(await r.json()); };
  useEffect(() => { load(); }, []);

  const openAdd = () => { setEditing(null); setForm({ name: "", category: "Computer Course", duration: "", baseFee: "" }); setModal(true); };
  const openEdit = (c: Course) => { setEditing(c); setForm({ name: c.name, category: c.category, duration: c.duration, baseFee: String(c.baseFee) }); setModal(true); };

  const save = async () => {
    setSaving(true);
    const method = editing ? "PUT" : "POST";
    const body = editing ? { id: editing.id, ...form, baseFee: parseFloat(form.baseFee) } : { ...form, baseFee: parseFloat(form.baseFee) };
    const r = await fetch("/api/center/courses", { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    if (r.ok) { setModal(false); load(); }
    setSaving(false);
  };

  const toggleActive = async (c: Course) => {
    await fetch("/api/center/courses", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: c.id, isActive: !c.isActive }) });
    load();
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Courses & Fees</h1>
          <p className="text-sm text-gray-500">{courses.filter(c => c.isActive).length} active courses · changes reflect in admission forms immediately</p>
        </div>
        <button onClick={openAdd} className="flex items-center gap-2 bg-amber-700 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-amber-800">
          <Plus className="w-4 h-4" /> Add Course
        </button>
      </div>

      <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-sm text-amber-800">
        <strong>Note:</strong> Courses added/updated here will immediately appear in the Manager&apos;s New Admission form and Admin&apos;s Centre Management view.
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {courses.map(c => (
          <div key={c.id} className={`bg-white rounded-xl p-4 shadow-sm border ${c.isActive ? "border-gray-100" : "border-gray-200 opacity-60"}`}>
            <div className="flex items-start justify-between mb-2">
              <div className="flex items-center gap-2">
                <div className="bg-amber-100 p-1.5 rounded-lg"><BookOpen className="w-3.5 h-3.5 text-amber-700" /></div>
                <span className="font-bold text-gray-900 text-sm">{c.name}</span>
              </div>
              <button onClick={() => toggleActive(c)} className={`text-xs px-2 py-0.5 rounded-full font-medium ${c.isActive ? "bg-green-100 text-green-700 hover:bg-red-100 hover:text-red-700" : "bg-gray-100 text-gray-500 hover:bg-green-100 hover:text-green-700"}`}>
                {c.isActive ? "Active" : "Inactive"}
              </button>
            </div>
            <p className="text-xs text-gray-500 mb-1">{c.category} · {c.duration}</p>
            <p className="text-lg font-bold text-amber-700">{fmt(c.baseFee)}</p>
            <button onClick={() => openEdit(c)} className="mt-3 flex items-center gap-1.5 text-xs text-gray-500 hover:text-amber-700 font-medium">
              <Pencil className="w-3 h-3" /> Edit Course
            </button>
          </div>
        ))}
        {courses.length === 0 && (
          <div className="col-span-3 bg-white rounded-xl p-10 text-center text-gray-400 border border-gray-100">
            No courses added yet. Click "Add Course" to get started.
          </div>
        )}
      </div>

      {modal && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4" onClick={e => { if (e.target === e.currentTarget) setModal(false); }}>
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm p-6">
            <h3 className="font-bold text-lg text-gray-900 mb-5">{editing ? "Edit Course" : "Add Course"}</h3>
            <div className="space-y-3">
              <div><label className="block text-xs font-medium text-gray-600 mb-1">Course Name</label><input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-amber-500" placeholder="e.g. Tally Prime" /></div>
              <div><label className="block text-xs font-medium text-gray-600 mb-1">Category</label>
                <select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-amber-500">
                  {CATEGORIES.map(c => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div><label className="block text-xs font-medium text-gray-600 mb-1">Duration</label><input value={form.duration} onChange={e => setForm({ ...form, duration: e.target.value })} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-amber-500" placeholder="e.g. 3 Months" /></div>
              <div><label className="block text-xs font-medium text-gray-600 mb-1">Fee (₹)</label><input type="number" value={form.baseFee} onChange={e => setForm({ ...form, baseFee: e.target.value })} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-amber-500" placeholder="e.g. 3500" /></div>
            </div>
            <div className="flex gap-3 mt-5">
              <button onClick={() => setModal(false)} className="flex-1 py-2 border border-gray-200 rounded-lg text-sm">Cancel</button>
              <button onClick={save} disabled={saving || !form.name || !form.baseFee} className="flex-1 py-2 bg-amber-700 text-white rounded-lg text-sm font-medium disabled:opacity-60">{saving ? "Saving..." : "Save"}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
