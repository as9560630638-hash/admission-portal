"use client";

import { useEffect, useState } from "react";
import { GraduationCap, Users, AlertCircle, FileText } from "lucide-react";
import KpiCard from "@/components/ui/KpiCard";
import StatusBadge from "@/components/ui/StatusBadge";
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from "recharts";

export default function CenterDashboard() {
  const [data, setData] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    setError(null);
    try {
      const r = await fetch("/api/center/dashboard", { credentials: "include", cache: "no-store" });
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
      <button onClick={load} className="px-4 py-2 bg-amber-900 text-white rounded-lg text-sm font-medium hover:bg-amber-800">Retry</button>
    </div>
  );

  if (!data) return <div className="flex items-center justify-center h-64"><div className="w-8 h-8 border-4 border-amber-200 border-t-amber-700 rounded-full animate-spin" /></div>;

  const statusMap: Record<string, number> = {};
  data.statusBreakdown?.forEach((s: any) => { statusMap[s.status] = s._count.status; });

  const pieData = [
    { name: "Approved", value: statusMap.APPROVED || 0, color: "#10b981" },
    { name: "Pending", value: statusMap.PENDING || 0, color: "#f59e0b" },
    { name: "Rejected", value: statusMap.REJECTED || 0, color: "#ef4444" },
  ].filter(d => d.value > 0);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard title="Total Admissions" value={data.totalAdmissions} sub="All time" icon={GraduationCap} iconBg="bg-amber-100 text-amber-700" />
        <KpiCard title="Active Students" value={data.activeStudents} sub="Approved" icon={Users} iconBg="bg-green-100 text-green-700" trend={{ value: "Active", up: true }} />
        <KpiCard title="Open Issues" value={data.openIssues} sub="Unresolved" icon={AlertCircle} iconBg="bg-red-100 text-red-700" />
        <KpiCard title="Docs Pending" value={data.pendingDocs} sub="Need attention" icon={FileText} iconBg="bg-orange-100 text-orange-700" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Admission Overview Donut */}
        <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
          <h2 className="font-bold text-gray-900 mb-4">Admission Overview</h2>
          {pieData.length > 0 ? (
            <div className="flex items-center gap-4">
              <ResponsiveContainer width={180} height={180}>
                <PieChart>
                  <Pie data={pieData} cx="50%" cy="50%" innerRadius={55} outerRadius={80} paddingAngle={3} dataKey="value">
                    {pieData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
              <div className="space-y-3">
                {pieData.map(d => (
                  <div key={d.name} className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full" style={{ background: d.color }} />
                    <span className="text-sm text-gray-600">{d.name}</span>
                    <span className="font-bold text-gray-900 ml-auto">{d.value}</span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="h-40 flex items-center justify-center text-gray-400">No admissions yet</div>
          )}
        </div>

        {/* Recent Issues */}
        <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-gray-900">Recent Issues</h2>
            <a href="/center/issues" className="text-xs text-amber-700 hover:underline">View all →</a>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-xs text-gray-500 border-b border-gray-100">
                  <th className="pb-2 text-left">ID</th>
                  <th className="pb-2 text-left">Description</th>
                  <th className="pb-2 text-left">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {data.issues?.map((issue: any) => (
                  <tr key={issue.id} className="hover:bg-gray-50/50">
                    <td className="py-2.5 font-mono text-xs text-amber-700 font-bold">{issue.ticketNo}</td>
                    <td className="py-2.5 text-gray-700 max-w-36 truncate">{issue.title}</td>
                    <td className="py-2.5"><StatusBadge status={issue.status} /></td>
                  </tr>
                ))}
                {data.issues?.length === 0 && <tr><td colSpan={3} className="text-center py-6 text-gray-400">No issues raised yet.</td></tr>}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
