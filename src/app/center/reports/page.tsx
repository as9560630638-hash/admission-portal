"use client";

import { useEffect, useState } from "react";
import { Download } from "lucide-react";
import StatusBadge from "@/components/ui/StatusBadge";

function fmt(n: number) { return `₹${n.toLocaleString("en-IN")}`; }

export default function CenterReports() {
  const [data, setData] = useState<any>(null);

  useEffect(() => {
    fetch("/api/center/dashboard").then(r => r.json()).then(setData);
  }, []);

  if (!data) return <div className="flex items-center justify-center h-64"><div className="w-8 h-8 border-4 border-amber-200 border-t-amber-700 rounded-full animate-spin" /></div>;

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-gray-900">Centre Reports</h1>
        <button className="flex items-center gap-2 bg-amber-700 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-amber-800"><Download className="w-4 h-4" /> Export</button>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: "Total Admissions", value: data.totalAdmissions, color: "bg-amber-50 text-amber-900" },
          { label: "Active Students", value: data.activeStudents, color: "bg-green-50 text-green-900" },
          { label: "Open Issues", value: data.openIssues, color: "bg-red-50 text-red-900" },
          { label: "Docs Pending", value: data.pendingDocs, color: "bg-orange-50 text-orange-900" },
        ].map(c => <div key={c.label} className={`${c.color} rounded-xl p-4`}><p className="text-xs font-medium opacity-70">{c.label}</p><p className="text-2xl font-bold mt-1">{c.value}</p></div>)}
      </div>
      <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
        <h2 className="font-bold text-gray-900 mb-3">Admission Status Breakdown</h2>
        <div className="flex gap-4 flex-wrap">
          {data.statusBreakdown?.map((s: any) => (
            <div key={s.status} className="flex items-center gap-2">
              <StatusBadge status={s.status} />
              <span className="font-bold text-gray-900">{s._count.status}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
