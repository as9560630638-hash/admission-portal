"use client";

import { useEffect, useState } from "react";
import { FileSearch, CheckCircle, AlertCircle, Clock } from "lucide-react";
import StatusBadge from "@/components/ui/StatusBadge";

export default function DocumentsPage() {
  const [admissions, setAdmissions] = useState<any[]>([]);
  const [filter, setFilter] = useState("ALL");

  const load = async () => {
    const r = await fetch("/api/manager/admissions");
    if (r.ok) setAdmissions(await r.json());
  };

  useEffect(() => { load(); }, []);

  const updateDocStatus = async (admissionId: string, docsStatus: string) => {
    await fetch("/api/manager/admissions", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: admissionId, status: undefined, docsStatus }) });
    load();
  };

  const filtered = filter === "ALL" ? admissions : admissions.filter(a => a.docsStatus === filter);

  const docIcon = (s: string) => {
    if (s === "VERIFIED") return <CheckCircle className="w-4 h-4 text-green-500" />;
    if (s === "INCOMPLETE") return <AlertCircle className="w-4 h-4 text-orange-500" />;
    return <Clock className="w-4 h-4 text-yellow-500" />;
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold text-gray-900">Document Submission</h1>
        <p className="text-sm text-gray-500">Track and verify student documents</p>
      </div>

      <div className="flex gap-2 flex-wrap">
        {["ALL", "PENDING", "VERIFIED", "INCOMPLETE"].map(s => (
          <button key={s} onClick={() => setFilter(s)} className={`px-4 py-1.5 rounded-full text-xs font-medium transition-colors ${filter === s ? "bg-teal-700 text-white" : "bg-white border border-gray-200 text-gray-600 hover:bg-gray-50"}`}>
            {s} ({s === "ALL" ? admissions.length : admissions.filter(a => a.docsStatus === s).length})
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {filtered.map(a => (
          <div key={a.id} className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
            <div className="flex items-start justify-between gap-3 mb-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-bold text-teal-700">{a.applicationNo}</span>
                  <StatusBadge status={a.status} />
                </div>
                <p className="font-semibold text-gray-900 mt-0.5">{a.studentName}</p>
                <p className="text-sm text-gray-500">{a.course?.name} · {a.center?.name || a.college?.name || "—"}</p>
              </div>
              <div className="flex items-center gap-1.5 flex-shrink-0">
                {docIcon(a.docsStatus)}
                <StatusBadge status={a.docsStatus} />
              </div>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mb-3">
              {a.documents?.map((d: any) => (
                <div key={d.id} className="bg-gray-50 rounded-lg px-3 py-2 flex items-center gap-1.5">
                  {docIcon(d.status)}
                  <span className="text-xs text-gray-600">{d.docType}</span>
                </div>
              ))}
            </div>
            <div className="flex gap-2">
              <button onClick={() => updateDocStatus(a.id, "VERIFIED")} className="px-3 py-1.5 bg-green-50 text-green-700 rounded-lg text-xs font-medium hover:bg-green-100">Mark Verified</button>
              <button onClick={() => updateDocStatus(a.id, "INCOMPLETE")} className="px-3 py-1.5 bg-orange-50 text-orange-700 rounded-lg text-xs font-medium hover:bg-orange-100">Mark Incomplete</button>
              <button onClick={() => updateDocStatus(a.id, "PENDING")} className="px-3 py-1.5 bg-yellow-50 text-yellow-700 rounded-lg text-xs font-medium hover:bg-yellow-100">Mark Pending</button>
            </div>
          </div>
        ))}
        {filtered.length === 0 && (
          <div className="bg-white rounded-xl p-10 text-center text-gray-400 border border-gray-100">
            <FileSearch className="w-8 h-8 mx-auto mb-2 text-gray-300" />
            No documents found.
          </div>
        )}
      </div>
    </div>
  );
}
