"use client";

import { useEffect, useState } from "react";
import { BarChart2, Download } from "lucide-react";
import StatusBadge from "@/components/ui/StatusBadge";

export default function ManagerReports() {
  const [data, setData] = useState<any>(null);
  useEffect(() => { fetch("/api/manager/dashboard").then(r => r.json()).then(setData); }, []);

  if (!data) return <div className="flex items-center justify-center h-64"><div className="w-8 h-8 border-4 border-teal-200 border-t-teal-700 rounded-full animate-spin" /></div>;

  const total = data.newAdmissions + data.pending + data.rejected;
  const pct = (n: number) => total > 0 ? Math.round((n / total) * 100) : 0;

  return (
    <div className="space-y-5">
      <h1 className="text-xl font-bold text-gray-900">Admission Reports</h1>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          { label: "Approved", value: data.newAdmissions, pct: pct(data.newAdmissions), color: "bg-green-500" },
          { label: "Pending", value: data.pending, pct: pct(data.pending), color: "bg-yellow-500" },
          { label: "Rejected", value: data.rejected, pct: pct(data.rejected), color: "bg-red-500" },
        ].map(r => (
          <div key={r.label} className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
            <div className="flex justify-between items-start mb-3">
              <p className="font-medium text-gray-700">{r.label}</p>
              <span className="text-2xl font-bold text-gray-900">{r.value}</span>
            </div>
            <div className="w-full bg-gray-100 rounded-full h-2">
              <div className={`${r.color} h-2 rounded-full transition-all`} style={{ width: `${r.pct}%` }} />
            </div>
            <p className="text-xs text-gray-400 mt-1">{r.pct}% of total</p>
          </div>
        ))}
      </div>
      <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
        <h2 className="font-bold text-gray-900 mb-1">Documents Pending</h2>
        <p className="text-3xl font-bold text-orange-600">{data.docsPending}</p>
        <p className="text-sm text-gray-500 mt-1">Admissions with incomplete document submissions</p>
      </div>
    </div>
  );
}
