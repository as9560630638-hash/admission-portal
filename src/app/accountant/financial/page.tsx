"use client";

import { useEffect, useState } from "react";
import { BarChart2, Download } from "lucide-react";

function fmt(n: number) { return `₹${n.toLocaleString("en-IN")}`; }

export default function FinancialReports() {
  const [data, setData] = useState<any>(null);
  useEffect(() => { fetch("/api/accountant/dashboard").then(r => r.json()).then(setData); }, []);

  if (!data) return <div className="flex items-center justify-center h-64"><div className="w-8 h-8 border-4 border-indigo-200 border-t-indigo-700 rounded-full animate-spin" /></div>;

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <BarChart2 className="w-5 h-5 text-indigo-600" />
          <h1 className="text-xl font-bold text-gray-900">Financial Reports</h1>
        </div>
        <button className="flex items-center gap-2 bg-indigo-700 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-indigo-800"><Download className="w-4 h-4" /> Export</button>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-green-50 rounded-xl p-5"><p className="text-xs font-medium text-green-700">Total Revenue</p><p className="text-2xl font-bold text-green-900 mt-1">{fmt(data.paidFee)}</p></div>
        <div className="bg-orange-50 rounded-xl p-5"><p className="text-xs font-medium text-orange-700">Outstanding</p><p className="text-2xl font-bold text-orange-900 mt-1">{fmt(data.pendingFee)}</p></div>
        <div className="bg-indigo-50 rounded-xl p-5"><p className="text-xs font-medium text-indigo-700">Collection Rate</p><p className="text-2xl font-bold text-indigo-900 mt-1">{data.totalFee > 0 ? Math.round((data.paidFee / data.totalFee) * 100) : 0}%</p></div>
      </div>
      <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
        <h2 className="font-bold text-gray-900 mb-4">Centre-wise Revenue Breakdown</h2>
        <div className="space-y-3">
          {data.centers?.map((c: any) => (
            <div key={c.id} className="flex items-center justify-between py-2 border-b border-gray-50">
              <div>
                <p className="font-medium text-sm text-gray-900">{c.name}</p>
                <p className="text-xs text-gray-400">{c.students} students</p>
              </div>
              <div className="text-right">
                <p className="font-bold text-gray-900 text-sm">{c.paidPct}% collected</p>
                <div className="w-24 bg-gray-100 rounded-full h-1.5 mt-1 ml-auto"><div className="bg-indigo-500 h-1.5 rounded-full" style={{ width: `${c.paidPct}%` }} /></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
