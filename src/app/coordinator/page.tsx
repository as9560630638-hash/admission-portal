"use client";

import { useEffect, useState } from "react";
import { Building2, Users, CheckCircle, Clock, IndianRupee, TrendingUp } from "lucide-react";
import KpiCard from "@/components/ui/KpiCard";
import StatusBadge from "@/components/ui/StatusBadge";
import { formatIndianCurrency } from "@/lib/auth";

type DashboardData = {
  center: { id: string; name: string; code: string; city: string; state: string; status: string } | null;
  stats: {
    totalAdmissions: number;
    pendingAdmissions: number;
    approvedAdmissions: number;
    totalCommission: number;
    pendingCommission: number;
  };
  recentAdmissions: Array<{
    id: string;
    applicationNo: string;
    studentName: string;
    status: string;
    createdAt: string;
    course: { name: string };
  }>;
};

export default function CoordinatorDashboard() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/coordinator/dashboard", { credentials: "include", cache: "no-store" })
      .then((r) => r.json())
      .then(setData)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-4 border-purple-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const { center, stats, recentAdmissions } = data || { center: null, stats: { totalAdmissions: 0, pendingAdmissions: 0, approvedAdmissions: 0, totalCommission: 0, pendingCommission: 0 }, recentAdmissions: [] };

  return (
    <div className="space-y-6">
      {/* Center Info Banner */}
      {center ? (
        <div className="bg-purple-50 border border-purple-200 rounded-xl p-4 flex items-center gap-4">
          <div className="bg-purple-900 p-3 rounded-lg">
            <Building2 className="text-white w-6 h-6" />
          </div>
          <div>
            <h2 className="font-bold text-purple-900 text-lg">{center.name}</h2>
            <p className="text-sm text-purple-600">Code: {center.code} · {center.city}, {center.state}</p>
          </div>
          <div className="ml-auto">
            <span className={`px-3 py-1 rounded-full text-xs font-medium ${center.status === "ACTIVE" ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>
              {center.status}
            </span>
          </div>
        </div>
      ) : (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-amber-800 text-sm">
          No center has been assigned to you yet. Please contact Admin.
        </div>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard title="Total Admissions" value={stats.totalAdmissions} icon={Users} iconBg="bg-blue-100" />
        <KpiCard title="Pending" value={stats.pendingAdmissions} icon={Clock} iconBg="bg-amber-100" />
        <KpiCard title="Approved" value={stats.approvedAdmissions} icon={CheckCircle} iconBg="bg-green-100" />
        <KpiCard title="Commission Earned" value={formatIndianCurrency(stats.totalCommission)} icon={IndianRupee} iconBg="bg-purple-100" />
      </div>

      {/* Commission Summary */}
      <div className="bg-white border border-gray-100 rounded-xl p-5 shadow-sm">
        <div className="flex items-center gap-2 mb-4">
          <TrendingUp className="w-5 h-5 text-purple-600" />
          <h3 className="font-semibold text-gray-900">Commission Summary</h3>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-green-50 rounded-lg p-4">
            <p className="text-xs text-green-600 font-medium uppercase tracking-wide mb-1">Total Earned</p>
            <p className="text-2xl font-bold text-green-700">{formatIndianCurrency(stats.totalCommission)}</p>
          </div>
          <div className="bg-amber-50 rounded-lg p-4">
            <p className="text-xs text-amber-600 font-medium uppercase tracking-wide mb-1">Pending Payout</p>
            <p className="text-2xl font-bold text-amber-700">{formatIndianCurrency(stats.pendingCommission)}</p>
          </div>
        </div>
      </div>

      {/* Recent Admissions */}
      <div className="bg-white border border-gray-100 rounded-xl shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-100">
          <h3 className="font-semibold text-gray-900">Recent Admissions</h3>
        </div>
        {recentAdmissions.length === 0 ? (
          <div className="p-8 text-center text-gray-400 text-sm">No admissions yet.</div>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-gray-500 text-xs uppercase">
              <tr>
                <th className="text-left px-5 py-3">App No</th>
                <th className="text-left px-5 py-3">Student</th>
                <th className="text-left px-5 py-3">Course</th>
                <th className="text-left px-5 py-3">Status</th>
                <th className="text-left px-5 py-3">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {recentAdmissions.map((a) => (
                <tr key={a.id} className="hover:bg-gray-50">
                  <td className="px-5 py-3 font-mono text-xs text-blue-700">{a.applicationNo}</td>
                  <td className="px-5 py-3 font-medium text-gray-900">{a.studentName}</td>
                  <td className="px-5 py-3 text-gray-600">{a.course.name}</td>
                  <td className="px-5 py-3"><StatusBadge status={a.status} /></td>
                  <td className="px-5 py-3 text-gray-500">{new Date(a.createdAt).toLocaleDateString("en-IN")}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
