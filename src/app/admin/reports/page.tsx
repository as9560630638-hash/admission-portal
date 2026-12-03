"use client";

import { useEffect, useState } from "react";
import { BarChart2, Download, TrendingUp } from "lucide-react";

function fmt(n: number) {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n);
}

export default function AdminReports() {
  const [data, setData] = useState<any>(null);

  useEffect(() => {
    fetch("/api/admin/dashboard").then(r => r.json()).then(setData);
  }, []);

  const exportCSV = () => {
    if (!data) return;
    const rows = [["Metric", "Value"], ["Total Fees Collected", data.totalFees], ["Universities", data.totalUniversities], ["Colleges", data.totalColleges], ["Active Centres", data.totalCenters]];
    const csv = rows.map(r => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url; a.download = "admin-report.csv"; a.click();
  };

  if (!data) return <div className="flex items-center justify-center h-64"><div className="w-8 h-8 border-4 border-blue-200 border-t-blue-700 rounded-full animate-spin" /></div>;

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">System Reports</h1>
          <p className="text-sm text-gray-500">System-wide performance overview</p>
        </div>
        <button onClick={exportCSV} className="flex items-center gap-2 bg-blue-900 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-800">
          <Download className="w-4 h-4" /> Export CSV
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Total Fees Collected", value: fmt(data.totalFees), color: "text-green-700 bg-green-50" },
          { label: "Universities", value: data.totalUniversities, color: "text-purple-700 bg-purple-50" },
          { label: "Colleges", value: data.totalColleges, color: "text-blue-700 bg-blue-50" },
          { label: "Active Centres", value: data.totalCenters, color: "text-orange-700 bg-orange-50" },
        ].map(card => (
          <div key={card.label} className={`${card.color} rounded-xl p-5`}>
            <p className="text-sm font-medium opacity-70">{card.label}</p>
            <p className="text-2xl font-bold mt-1">{card.value}</p>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
        <h2 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
          <BarChart2 className="w-4 h-4 text-blue-700" /> Recent Activity Log
        </h2>
        <div className="space-y-3">
          {data.recentLogs?.map((log: any) => (
            <div key={log.id} className="flex items-start gap-3 py-2 border-b border-gray-50 last:border-0">
              <div className="bg-blue-100 p-1.5 rounded-lg flex-shrink-0"><TrendingUp className="w-3.5 h-3.5 text-blue-700" /></div>
              <div className="flex-1 min-w-0">
                <p className="text-sm text-gray-800">{log.details}</p>
                <p className="text-xs text-gray-400 mt-0.5">{log.actor?.name} · {new Date(log.createdAt).toLocaleString("en-IN")}</p>
              </div>
              <span className="text-xs bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full whitespace-nowrap">{log.role}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
