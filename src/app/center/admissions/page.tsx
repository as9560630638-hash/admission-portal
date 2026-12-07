"use client";

import { useEffect, useState } from "react";
import { GraduationCap } from "lucide-react";
import StatusBadge from "@/components/ui/StatusBadge";

function fmt(n: number) { return `₹${n.toLocaleString("en-IN")}`; }

export default function CenterAdmissions() {
  const [admissions, setAdmissions] = useState<any[]>([]);
  const [status, setStatus] = useState("ALL");

  const load = async () => {
    const r = await fetch(`/api/center/admissions${status !== "ALL" ? `?status=${status}` : ""}`);
    if (!r.ok) return;
    setAdmissions(await r.json());
  };

  useEffect(() => { load(); }, [status]);

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Admission Data</h1>
          <p className="text-sm text-gray-500">Students admitted to your centre</p>
        </div>
      </div>
      <div className="flex gap-2">
        {["ALL", "PENDING", "APPROVED", "REJECTED"].map(s => (
          <button key={s} onClick={() => setStatus(s)} className={`px-4 py-1.5 rounded-full text-xs font-medium transition-colors ${status === s ? "bg-amber-700 text-white" : "bg-white border border-gray-200 text-gray-600 hover:bg-gray-50"}`}>{s}</button>
        ))}
      </div>
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-100">
              {["App No", "Student", "Course", "Status", "Docs", "Fee", "Rejection Reason", "Date"].map(h => (
                <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase whitespace-nowrap">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {admissions.map(a => (
              <tr key={a.id} className="hover:bg-gray-50/50">
                <td className="px-4 py-3 font-mono text-xs text-amber-700 font-bold">{a.applicationNo}</td>
                <td className="px-4 py-3"><p className="font-medium text-gray-900">{a.studentName}</p><p className="text-xs text-gray-400">{a.phone}</p></td>
                <td className="px-4 py-3 text-gray-600">{a.course?.name}</td>
                <td className="px-4 py-3"><StatusBadge status={a.status} /></td>
                <td className="px-4 py-3"><StatusBadge status={a.docsStatus} /></td>
                <td className="px-4 py-3 text-sm">{fmt(a.paidFee)}<span className="text-gray-400">/{fmt(a.totalFee)}</span></td>
                <td className="px-4 py-3 text-xs">{a.rejectionReason ? <span className="text-red-600">{a.rejectionReason}</span> : <span className="text-gray-400">—</span>}</td>
                <td className="px-4 py-3 text-xs text-gray-400">{new Date(a.createdAt).toLocaleDateString("en-IN")}</td>
              </tr>
            ))}
            {admissions.length === 0 && <tr><td colSpan={7} className="text-center py-10 text-gray-400">No admissions found.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
