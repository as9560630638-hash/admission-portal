"use client";

import { useEffect, useState } from "react";
import { Plus, Pencil, FileText } from "lucide-react";
import StatusBadge from "@/components/ui/StatusBadge";

type Board = { id: string; name: string; code: string; location: string; state: string; isActive: boolean };

export default function BoardsPage() {
  const [boards, setBoards] = useState<Board[]>([]);
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState<Board | null>(null);
  const [form, setForm] = useState({ name: "", code: "", location: "", state: "" });
  const [saving, setSaving] = useState(false);

  const load = async () => { const r = await fetch("/api/admin/boards"); if (r.ok) setBoards(await r.json()); };
  useEffect(() => { load(); }, []);

  const openAdd = () => { setEditing(null); setForm({ name: "", code: "", location: "", state: "" }); setModal(true); };
  const openEdit = (b: Board) => { setEditing(b); setForm({ name: b.name, code: b.code, location: b.location, state: b.state }); setModal(true); };

  const save = async () => {
    setSaving(true);
    const method = editing ? "PUT" : "POST";
    const body = editing ? { id: editing.id, ...form } : form;
    const r = await fetch("/api/admin/boards", { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    if (r.ok) { setModal(false); load(); }
    setSaving(false);
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Board Data</h1>
          <p className="text-sm text-gray-500">{boards.length} educational boards</p>
        </div>
        <button onClick={openAdd} className="flex items-center gap-2 bg-blue-900 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-800"><Plus className="w-4 h-4" /> Add Board</button>
      </div>
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-100">
              {["Board", "Code", "Location", "State", "Status", ""].map(h => <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">{h}</th>)}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {boards.map(b => (
              <tr key={b.id} className="hover:bg-gray-50/50">
                <td className="px-4 py-3"><div className="flex items-center gap-2"><div className="bg-indigo-100 p-1.5 rounded-lg"><FileText className="w-3.5 h-3.5 text-indigo-700" /></div><span className="font-medium text-gray-900">{b.name}</span></div></td>
                <td className="px-4 py-3 font-mono text-xs text-gray-500">{b.code}</td>
                <td className="px-4 py-3 text-gray-600">{b.location}</td>
                <td className="px-4 py-3 text-gray-600">{b.state}</td>
                <td className="px-4 py-3"><StatusBadge status={b.isActive ? "ACTIVE" : "SUSPENDED"} /></td>
                <td className="px-4 py-3"><button onClick={() => openEdit(b)} className="p-1.5 hover:bg-gray-100 rounded-lg text-gray-500"><Pencil className="w-3.5 h-3.5" /></button></td>
              </tr>
            ))}
            {boards.length === 0 && <tr><td colSpan={6} className="text-center py-10 text-gray-400">No boards found.</td></tr>}
          </tbody>
        </table>
      </div>
      {modal && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4" onClick={e => { if (e.target === e.currentTarget) setModal(false); }}>
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm p-6">
            <h3 className="font-bold text-lg text-gray-900 mb-5">{editing ? "Edit Board" : "Add Board"}</h3>
            <div className="space-y-3">
              {(["name", "code", "location", "state"] as const).map(f => (
                <div key={f}><label className="block text-xs font-medium text-gray-600 mb-1 capitalize">{f}</label><input value={form[f]} onChange={e => setForm({ ...form, [f]: e.target.value })} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" /></div>
              ))}
            </div>
            <div className="flex gap-3 mt-5">
              <button onClick={() => setModal(false)} className="flex-1 py-2 border border-gray-200 rounded-lg text-sm">Cancel</button>
              <button onClick={save} disabled={saving || !form.name} className="flex-1 py-2 bg-blue-900 text-white rounded-lg text-sm disabled:opacity-60">{saving ? "Saving..." : "Save"}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
