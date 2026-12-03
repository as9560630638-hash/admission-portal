"use client";

import { useEffect, useState } from "react";
import { Users, Plus } from "lucide-react";
import StatusBadge from "@/components/ui/StatusBadge";

function fmt(n: number) { return `₹${n.toLocaleString("en-IN")}`; }

export default function CentreStudentData() {
  const [admissions, setAdmissions] = useState<any[]>([]);
  const [centers, setCenters] = useState<any[]>([]);
  const [centerId, setCenterId] = useState("");
  const [payModal, setPayModal] = useState<any | null>(null);
  const [form, setForm] = useState({ amount: "", paymentMode: "Cash", referenceNo: "", semester: "1" });
  const [saving, setSaving] = useState(false);

  const load = async () => {
    const r = await fetch(`/api/accountant/fees${centerId ? `?centerId=${centerId}` : ""}`);
    if (r.ok) setAdmissions(await r.json());
  };

  useEffect(() => {
    fetch("/api/admin/centers").then(r => r.json()).then(setCenters);
    load();
  }, []);

  useEffect(() => { load(); }, [centerId]);

  const recordPayment = async () => {
    if (!payModal) return;
    setSaving(true);
    await fetch("/api/accountant/fees", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ admissionId: payModal.id, amount: parseFloat(form.amount), paymentMode: form.paymentMode, referenceNo: form.referenceNo, semester: parseInt(form.semester) }) });
    setPayModal(null); setSaving(false); load();
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Centre Student Data</h1>
          <p className="text-sm text-gray-500">{admissions.length} students</p>
        </div>
        <select value={centerId} onChange={e => setCenterId(e.target.value)} className="px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500">
          <option value="">All Centres</option>
          {centers.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-100">
              {["App No", "Student", "Course", "Centre", "Total Fee", "Paid", "Balance", "Sem", ""].map(h => (
                <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide whitespace-nowrap">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {admissions.map(a => {
              const balance = a.totalFee - a.paidFee;
              return (
                <tr key={a.id} className="hover:bg-gray-50/50">
                  <td className="px-4 py-3 font-mono text-xs text-indigo-700 font-bold">{a.applicationNo}</td>
                  <td className="px-4 py-3 font-medium text-gray-900">{a.studentName}</td>
                  <td className="px-4 py-3 text-gray-600">{a.course?.name}</td>
                  <td className="px-4 py-3 text-gray-500 text-xs">{a.center?.name || "—"}</td>
                  <td className="px-4 py-3 font-medium">{fmt(a.totalFee)}</td>
                  <td className="px-4 py-3 text-green-600 font-medium">{fmt(a.paidFee)}</td>
                  <td className={`px-4 py-3 font-medium ${balance > 0 ? "text-red-600" : "text-green-600"}`}>{fmt(balance)}</td>
                  <td className="px-4 py-3 text-gray-500">Sem {a.currentSemester}</td>
                  <td className="px-4 py-3">
                    {balance > 0 && (
                      <button onClick={() => { setPayModal(a); setForm({ amount: String(balance), paymentMode: "Cash", referenceNo: "", semester: String(a.currentSemester) }); }} className="flex items-center gap-1 px-3 py-1.5 bg-indigo-50 text-indigo-700 rounded-lg text-xs font-medium hover:bg-indigo-100">
                        <Plus className="w-3 h-3" /> Record
                      </button>
                    )}
                  </td>
                </tr>
              );
            })}
            {admissions.length === 0 && <tr><td colSpan={9} className="text-center py-10 text-gray-400">No students found.</td></tr>}
          </tbody>
        </table>
      </div>

      {payModal && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4" onClick={e => { if (e.target === e.currentTarget) setPayModal(null); }}>
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm p-6">
            <h3 className="font-bold text-lg text-gray-900 mb-1">Record Fee Payment</h3>
            <p className="text-sm text-gray-500 mb-4">{payModal.studentName} — {payModal.applicationNo}</p>
            <div className="space-y-3">
              <div><label className="block text-xs font-medium text-gray-600 mb-1">Amount (₹)</label><input type="number" value={form.amount} onChange={e => setForm({ ...form, amount: e.target.value })} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" /></div>
              <div><label className="block text-xs font-medium text-gray-600 mb-1">Payment Mode</label>
                <select value={form.paymentMode} onChange={e => setForm({ ...form, paymentMode: e.target.value })} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500">
                  {["Cash", "UPI", "NEFT", "Cheque", "DD"].map(m => <option key={m}>{m}</option>)}
                </select>
              </div>
              <div><label className="block text-xs font-medium text-gray-600 mb-1">Reference No</label><input value={form.referenceNo} onChange={e => setForm({ ...form, referenceNo: e.target.value })} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" /></div>
              <div><label className="block text-xs font-medium text-gray-600 mb-1">Semester</label><input type="number" min="1" max="8" value={form.semester} onChange={e => setForm({ ...form, semester: e.target.value })} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" /></div>
            </div>
            <div className="flex gap-3 mt-5">
              <button onClick={() => setPayModal(null)} className="flex-1 py-2 border border-gray-200 rounded-lg text-sm">Cancel</button>
              <button onClick={recordPayment} disabled={saving || !form.amount} className="flex-1 py-2 bg-indigo-700 text-white rounded-lg text-sm font-medium disabled:opacity-60">{saving ? "Saving..." : "Record"}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
