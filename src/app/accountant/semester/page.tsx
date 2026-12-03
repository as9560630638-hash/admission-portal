"use client";

import { useEffect, useState } from "react";
import { CalendarDays } from "lucide-react";

function fmt(n: number) { return `₹${n.toLocaleString("en-IN")}`; }

export default function SemesterTracking() {
  const [data, setData] = useState<any>(null);

  useEffect(() => {
    fetch("/api/accountant/dashboard").then(r => r.json()).then(setData);
  }, []);

  if (!data) return <div className="flex items-center justify-center h-64"><div className="w-8 h-8 border-4 border-indigo-200 border-t-indigo-700 rounded-full animate-spin" /></div>;

  const semData = data.semData || [];

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-2">
        <CalendarDays className="w-5 h-5 text-indigo-600" />
        <h1 className="text-xl font-bold text-gray-900">Semester Tracking</h1>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map(sem => {
          const s = semData.find((d: any) => d.semester === sem);
          return (
            <div key={sem} className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm font-bold text-gray-700">Semester {sem}</span>
                <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${s ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-500"}`}>{s ? "Active" : "Inactive"}</span>
              </div>
              <p className="text-2xl font-bold text-indigo-700">{s ? fmt(s._sum.amount || 0) : "₹0"}</p>
              <p className="text-xs text-gray-400 mt-1">Total collected</p>
            </div>
          );
        })}
      </div>
      <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
        <h2 className="font-bold text-gray-900 mb-4">Semester Overview</h2>
        <div className="space-y-3">
          {semData.length === 0 ? <p className="text-gray-400 text-sm">No semester data yet.</p> : semData.map((s: any) => (
            <div key={s.semester} className="flex items-center gap-4 py-2 border-b border-gray-50 last:border-0">
              <div className="bg-indigo-100 text-indigo-700 font-bold text-sm px-3 py-1 rounded-lg min-w-20 text-center">Sem {s.semester}</div>
              <div className="flex-1"><div className="bg-gray-100 rounded-full h-3"><div className="bg-indigo-500 h-3 rounded-full" style={{ width: `${Math.min(100, Math.round((s._sum.amount || 0) / (data.totalFee || 1) * 100 * 4))}%` }} /></div></div>
              <span className="font-bold text-gray-900">{fmt(s._sum.amount || 0)}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
