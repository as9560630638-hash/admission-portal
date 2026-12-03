"use client";

import { useEffect, useState } from "react";
import { Plus, Pencil, Building2, Eye } from "lucide-react";
import StatusBadge from "@/components/ui/StatusBadge";

function fmt(n: number) {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n);
}

type Center = { id: string; name: string; code: string; address: string; city: string; state: string; phone: string; email: string; contactPerson?: string; walletBalance: number; status: string; _count?: { admissions: number; courses: number; issues: number } };

export default function CentersPage() {
  const [centers, setCenters] = useState<Center[]>([]);
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState<Center | null>(null);
  const [form, setForm] = useState({ name: "", code: "", address: "", city: "", state: "", phone: "", email: "", contactPerson: "", password: "" });
  const [saving, setSaving] = useState(false);

  const load = async () => { const r = await fetch("/api/admin/centers"); if (r.ok) setCenters(await r.json()); };
  useEffect(() => { load(); }, []);

  const openAdd = () => { setEditing(null); setForm({ name: "", code: "", address: "", city: "", state: "", phone: "", email: "", contactPerson: "", password: "" }); setModal(true); };
  const openEdit = (c: Center) => { setEditing(c); setForm({ name: c.name, code: c.code, address: c.address, city: c.city, state: c.state, phone: c.phone, email: c.email, contactPerson: c.contactPerson || "", password: "" }); setModal(true); };

  const save = async () => {
    setSaving(true);
    const method = editing ? "PUT" : "POST";
    const body = editing ? { id: editing.id, name: form.name, code: form.code, address: form.address, city: form.city, state: form.state, phone: form.phone, email: form.email, contactPerson: form.contactPerson } : form;
    const r = await fetch("/api/admin/centers", { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    if (r.ok) { setModal(false); load(); }
    setSaving(false);
  };

  const toggleStatus = async (c: Center) => {
    await fetch("/api/admin/centers", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: c.id, status: c.status === "ACTIVE" ? "SUSPENDED" : "ACTIVE" }) });
    load();
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Computer Centre Management</h1>
          <p className="text-sm text-gray-500">{centers.length} centres registered</p>
        </div>
        <button onClick={openAdd} className="flex items-center gap-2 bg-blue-900 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-800"><Plus className="w-4 h-4" /> Create Centre</button>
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
                  <label className="block text-xs font-medium text-gray-600 mb-1">{label}</label>
                  <input
                    value={form[key]}
                    type={key === "password" ? "password" : "text"}
                    onChange={e => setForm({ ...form, [key]: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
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
