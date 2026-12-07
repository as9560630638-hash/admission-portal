"use client";

import { useEffect, useState } from "react";
import { CheckCircle, XCircle } from "lucide-react";
import StatusBadge from "@/components/ui/StatusBadge";

function fmt(n: number) { return `₹${n.toLocaleString("en-IN")}`; }

export default function ApprovalQueuePage() {
  const [admissions, setAdmissions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState<{ id: string; name: string; action: "APPROVED" | "REJECTED" } | null>(null);
  const [reason, setReason] = useState("");
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    const r = await fetch("/api/manager/admissions?status=PENDING");
    if (r.ok) setAdmissions(await r.json());
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const act = async () => {
    if (!modal) return;
    if (modal.action === "REJECTED" && !reason.trim()) return;
    setSaving(true);
    const payload = modal.action === "REJECTED"
      ? { id: modal.id, status: modal.action, rejectionReason: reason.trim() }
      : { id: modal.id, status: modal.action, remarks: reason.trim() };
    await fetch("/api/manager/admissions", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
    setModal(null); setReason(""); load();
    setSaving(false);
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Approval Queue</h1>
          <p className="text-sm text-gray-500">{admissions.length} pending admissions</p>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-40"><div className="w-8 h-8 border-4 border-teal-200 border-t-teal-700 rounded-full animate-spin" /></div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          {admissions.length === 0 ? (
            <div className="text-center py-16 text-gray-400">
              <CheckCircle className="w-10 h-10 mx-auto mb-3 text-green-300" />
              <p>No pending admissions — queue is clear!</p>
            </div>
          ) : (
            <div className="divide-y divide-gray-50">
              {admissions.map(a => (
                <div key={a.id} className="p-4 hover:bg-gray-50/50 transition-colors">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-mono text-xs font-bold text-teal-700">{a.applicationNo}</span>
                        <StatusBadge status={a.docsStatus} />
                      </div>
                      <p className="font-semibold text-gray-900">{a.studentName}</p>
                      <p className="text-sm text-gray-500">{a.course?.name} · {a.center?.name || a.college?.name || a.university?.name || "—"}</p>
                      <p className="text-sm text-gray-400">Guardian: {a.guardianName} · {a.phone}</p>
                      <p className="text-sm font-medium text-gray-700 mt-1">Fee: {fmt(a.totalFee)}</p>
                    </div>
                    <div className="flex gap-2 flex-shrink-0">
                      <button
                        onClick={() => { setModal({ id: a.id, name: a.studentName, action: "APPROVED" }); setReason(""); }}
                        className="flex items-center gap-1.5 px-3 py-1.5 bg-green-50 text-green-700 rounded-lg text-xs font-medium hover:bg-green-100"
                      >
                        <CheckCircle className="w-3.5 h-3.5" /> Approve
                      </button>
                      <button
                        onClick={() => { setModal({ id: a.id, name: a.studentName, action: "REJECTED" }); setReason(""); }}
                        className="flex items-center gap-1.5 px-3 py-1.5 bg-red-50 text-red-700 rounded-lg text-xs font-medium hover:bg-red-100"
                      >
                        <XCircle className="w-3.5 h-3.5" /> Reject
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {modal && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4" onClick={e => { if (e.target === e.currentTarget) setModal(null); }}>
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm p-6">
            <h3 className="font-bold text-lg text-gray-900 mb-1">
              {modal.action === "APPROVED" ? "Approve" : "Reject"} Admission
            </h3>
            <p className="text-sm text-gray-500 mb-4">Student: <strong>{modal.name}</strong></p>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">
                {modal.action === "REJECTED" ? "Rejection Reason" : "Remarks (optional)"}
                {modal.action === "REJECTED" && <span className="text-red-500 ml-0.5">*</span>}
              </label>
              <textarea value={reason} onChange={e => setReason(e.target.value)} rows={3} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-500" placeholder={modal.action === "REJECTED" ? "Required — explain why this admission is rejected" : "Add a note..."} />
              {modal.action === "REJECTED" && !reason.trim() && <p className="text-xs text-red-500 mt-1">A rejection reason is required.</p>}
            </div>
            <div className="flex gap-3 mt-4">
              <button onClick={() => setModal(null)} className="flex-1 py-2 border border-gray-200 rounded-lg text-sm">Cancel</button>
              <button onClick={act} disabled={saving || (modal.action === "REJECTED" && !reason.trim())} className={`flex-1 py-2 text-white rounded-lg text-sm font-medium disabled:opacity-60 ${modal.action === "APPROVED" ? "bg-green-600 hover:bg-green-700" : "bg-red-600 hover:bg-red-700"}`}>
                {saving ? "..." : modal.action === "APPROVED" ? "Approve" : "Reject"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
