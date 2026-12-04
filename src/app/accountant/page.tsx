"use client";

import { useEffect, useState } from "react";
import { Users, IndianRupee, Clock, CheckCircle2, RefreshCw } from "lucide-react";
import KpiCard from "@/components/ui/KpiCard";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from "recharts";

function fmt(n: number) {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n);
}

export default function AccountantDashboard() {
  const [data, setData] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    setError(null);
    try {
      const r = await fetch("/api/accountant/dashboard", { credentials: "include", cache: "no-store" });
      if (r.status === 401) { window.location.replace("/?login=1"); return; }
      if (!r.ok) { setError(`Failed to load dashboard (${r.status})`); return; }
      setData(await r.json());
    } catch {
      setError("Network error while loading dashboard.");
    }
  };

  useEffect(() => { load(); }, []);

  if (error) return (
    <div className="bg-red-50 border border-red-200 rounded-xl p-6 text-center space-y-3">
      <p className="text-red-700 font-medium">{error}</p>
      <button onClick={load} className="px-4 py-2 bg-indigo-900 text-white rounded-lg text-sm font-medium hover:bg-indigo-800">Retry</button>
    </div>
  );

  if (!data) return <div className="flex items-center justify-center h-64"><div className="w-8 h-8 border-4 border-indigo-200 border-t-indigo-700 rounded-full animate-spin" /></div>;

  const paidPct = data.totalFee > 0 ? Math.round((data.paidFee / data.totalFee) * 100) : 0;
  const pendingPct = 100 - paidPct;

  const chartData = data.semData.map((s: any) => ({
    name: `Sem ${s.semester}`,
    paid: s._sum.amount || 0,
  }));

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard title="Total Students" value={data.totalStudents} sub="Approved admissions" icon={Users} iconBg="bg-indigo-100 text-indigo-700" />
        <KpiCard title="Paid Fees" value={fmt(data.paidFee)} sub={`${paidPct}% collected`} icon={IndianRupee} iconBg="bg-green-100 text-green-700" trend={{ value: `${paidPct}%`, up: true }} />
        <KpiCard title="Pending Fees" value={fmt(data.pendingFee)} sub={`${pendingPct}% outstanding`} icon={Clock} iconBg="bg-orange-100 text-orange-700" />
        <KpiCard title="Next Year Fees" value="Auto Updated" sub="System sync active" icon={CheckCircle2} iconBg="bg-teal-100 text-teal-700" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Semester Fees Chart */}
        <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
          <h2 className="font-bold text-gray-900 mb-4">Semester Fee Collections</h2>
          {chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} tickFormatter={v => `₹${(v / 1000).toFixed(0)}k`} />
                <Tooltip formatter={(v) => fmt(Number(v))} />
                <Bar dataKey="paid" fill="#6366f1" radius={[4, 4, 0, 0]} name="Collected" />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-56 flex items-center justify-center text-gray-400">No fee transactions yet</div>
          )}
        </div>

        {/* Centre-wise Student Count */}
        <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
          <h2 className="font-bold text-gray-900 mb-4">Centre-wise Student Count</h2>
          <div className="overflow-y-auto max-h-56">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-xs text-gray-500 border-b border-gray-100">
                  <th className="pb-2 text-left">Centre</th>
                  <th className="pb-2 text-right">Students</th>
                  <th className="pb-2 text-right">Paid %</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {data.centers?.map((c: any) => (
                  <tr key={c.id} className="hover:bg-gray-50/50">
                    <td className="py-2.5 font-medium text-gray-900">{c.name}</td>
                    <td className="py-2.5 text-right text-gray-600">{c.students}</td>
                    <td className="py-2.5 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <div className="w-16 bg-gray-100 rounded-full h-1.5">
                          <div className="bg-indigo-500 h-1.5 rounded-full" style={{ width: `${c.paidPct}%` }} />
                        </div>
                        <span className="text-xs text-gray-500 w-8">{c.paidPct}%</span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Auto-Update Status */}
      <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
        <h2 className="font-bold text-gray-900 mb-4 flex items-center gap-2"><RefreshCw className="w-4 h-4 text-indigo-600" /> Automatic Update Status</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            { label: "Next Year Fees Updated", status: "Active", color: "text-green-600 bg-green-50" },
            { label: "Semester Status Updated", status: "Active", color: "text-green-600 bg-green-50" },
            { label: "Student Records Synced", status: "Active", color: "text-green-600 bg-green-50" },
          ].map(item => (
            <div key={item.label} className={`${item.color} rounded-xl p-4`}>
              <div className="flex items-center gap-2 mb-1">
                <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                <span className="text-xs font-semibold">{item.status}</span>
              </div>
              <p className="font-medium text-sm">{item.label}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
