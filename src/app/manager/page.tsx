"use client";

import { useEffect, useState } from "react";
import { UserPlus, Clock, XCircle, FileText, Eye } from "lucide-react";
import KpiCard from "@/components/ui/KpiCard";
import StatusBadge from "@/components/ui/StatusBadge";
import Link from "next/link";

export default function ManagerDashboard() {
  const [data, setData] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    setError(null);
    try {
      const r = await fetch("/api/manager/dashboard", { credentials: "include", cache: "no-store" });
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
      <button onClick={load} className="px-4 py-2 bg-teal-800 text-white rounded-lg text-sm font-medium hover:bg-teal-700">Retry</button>
    </div>
  );

  if (!data) return <div className="flex items-center justify-center h-64"><div className="w-8 h-8 border-4 border-teal-200 border-t-teal-700 rounded-full animate-spin" /></div>;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard title="Approved Admissions" value={data.newAdmissions} sub="Total approved" icon={UserPlus} iconBg="bg-green-100 text-green-700" trend={{ value: "Active", up: true }} />
        <KpiCard title="Pending Approval" value={data.pending} sub="Awaiting review" icon={Clock} iconBg="bg-yellow-100 text-yellow-700" />
        <KpiCard title="Rejected" value={data.rejected} sub="Total rejected" icon={XCircle} iconBg="bg-red-100 text-red-700" />
        <KpiCard title="Documents Pending" value={data.docsPending} sub="Incomplete docs" icon={FileText} iconBg="bg-orange-100 text-orange-700" />
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
        <h2 className="font-bold text-gray-900 mb-4">Quick Actions</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { href: "/manager/new-admission", label: "New Admission", color: "bg-teal-50 text-teal-700 hover:bg-teal-100" },
            { href: "/manager/approval-queue", label: "Approve Admissions", color: "bg-green-50 text-green-700 hover:bg-green-100" },
            { href: "/manager/documents", label: "Verify Documents", color: "bg-blue-50 text-blue-700 hover:bg-blue-100" },
            { href: "/manager/all-forms", label: "Fill All Forms", color: "bg-orange-50 text-orange-700 hover:bg-orange-100" },
          ].map(a => (
            <Link key={a.href} href={a.href} className={`flex items-center justify-center py-3 px-4 rounded-xl font-medium text-sm transition-colors ${a.color}`}>
              {a.label}
            </Link>
          ))}
        </div>
      </div>

      {/* Recent Admissions Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
          <h2 className="font-bold text-gray-900">Recent Admission Requests</h2>
          <Link href="/manager/all-forms" className="text-sm text-teal-700 hover:underline">View all →</Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100">
                {["Application ID", "Student Name", "Course", "Centre/Institution", "Status", "Date", ""].map(h => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {data.recent?.map((a: any) => (
                <tr key={a.id} className="hover:bg-gray-50/50">
                  <td className="px-4 py-3 font-mono text-xs font-medium text-teal-700">{a.applicationNo}</td>
                  <td className="px-4 py-3 font-medium text-gray-900">{a.studentName}</td>
                  <td className="px-4 py-3 text-gray-600">{a.course?.name}</td>
                  <td className="px-4 py-3 text-gray-500">{a.center?.name || a.college?.name || a.university?.name || "—"}</td>
                  <td className="px-4 py-3"><StatusBadge status={a.status} /></td>
                  <td className="px-4 py-3 text-xs text-gray-400">{new Date(a.createdAt).toLocaleDateString("en-IN")}</td>
                  <td className="px-4 py-3">
                    <Link href={`/manager/all-forms?id=${a.id}`} className="p-1.5 hover:bg-gray-100 rounded-lg text-gray-500 inline-block"><Eye className="w-4 h-4" /></Link>
                  </td>
                </tr>
              ))}
              {data.recent?.length === 0 && <tr><td colSpan={7} className="text-center py-10 text-gray-400">No admissions yet.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
