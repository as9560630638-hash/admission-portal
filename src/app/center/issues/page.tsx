"use client";

import { useEffect, useState } from "react";
import { Plus, AlertCircle } from "lucide-react";
import StatusBadge from "@/components/ui/StatusBadge";

const CATEGORIES = ["Fee Issue", "Technical Issue", "Document Issue", "Login Issue", "Other"];

export default function CenterIssues() {
  const [issues, setIssues] = useState<any[]>([]);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState({ title: "", description: "", category: "Technical Issue" });
  const [saving, setSaving] = useState(false);

  const load = async () => { const r = await fetch("/api/center/issues"); if (r.ok) setIssues(await r.json()); };
  useEffect(() => { load(); }, []);

  const submit = async () => {
    setSaving(true);
    const r = await fetch("/api/center/issues", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
    if (r.ok) { setModal(false); setForm({ title: "", description: "", category: "Technical Issue" }); load(); }
    setSaving(false);
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Issues / Support</h1>
          <p className="text-sm text-gray-500">{issues.filter(i => i.status !== "RESOLVED").length} open tickets</p>
        </div>
        <button onClick={() => setModal(true)} className="flex items-center gap-2 bg-amber-700 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-amber-800">
          <Plus className="w-4 h-4" /> Raise Issue
        </button>
      </div>

      <div className="space-y-3">
        {issues.map(issue => (
          <div key={issue.id} className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <div className="bg-amber-100 p-2 rounded-lg flex-shrink-0"><AlertCircle className="w-4 h-4 text-amber-700" /></div>
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-mono text-xs font-bold text-amber-700">{issue.ticketNo}</span>
                    <span className="text-xs bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full">{issue.category}</span>
                  </div>
                  <p className="font-semibold text-gray-900 text-sm">{issue.title}</p>
                  <p className="text-sm text-gray-500 mt-0.5">{issue.description}</p>
                  {issue.resolution && (
                    <p className="text-sm text-green-600 mt-1 bg-green-50 px-3 py-1.5 rounded-lg">
                      Resolution: {issue.resolution}
                    </p>
                  )}
                </div>
              </div>
              <div className="flex flex-col items-end gap-1 flex-shrink-0">
                <StatusBadge status={issue.status} />
                <span className="text-xs text-gray-400">{new Date(issue.createdAt).toLocaleDateString("en-IN")}</span>
              </div>
            </div>
          </div>
        ))}
        {issues.length === 0 && (
          <div className="bg-white rounded-xl p-10 text-center text-gray-400 border border-gray-100">
            <AlertCircle className="w-8 h-8 mx-auto mb-2 text-gray-300" />
            No issues raised yet.
          </div>
        )}
      </div>

      {modal && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4" onClick={e => { if (e.target === e.currentTarget) setModal(false); }}>
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6">
            <h3 className="font-bold text-lg text-gray-900 mb-5">Raise Support Issue</h3>
            <div className="space-y-3">
              <div><label className="block text-xs font-medium text-gray-600 mb-1">Category</label>
                <select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-amber-500">
                  {CATEGORIES.map(c => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div><label className="block text-xs font-medium text-gray-600 mb-1">Issue Title</label><input value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-amber-500" placeholder="Brief title of the issue" /></div>
              <div><label className="block text-xs font-medium text-gray-600 mb-1">Description</label><textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} rows={4} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-amber-500" placeholder="Describe the issue in detail..." /></div>
            </div>
            <div className="flex gap-3 mt-5">
              <button onClick={() => setModal(false)} className="flex-1 py-2 border border-gray-200 rounded-lg text-sm">Cancel</button>
              <button onClick={submit} disabled={saving || !form.title || !form.description} className="flex-1 py-2 bg-amber-700 text-white rounded-lg text-sm font-medium disabled:opacity-60">{saving ? "Submitting..." : "Submit"}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
