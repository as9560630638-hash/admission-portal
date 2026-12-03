"use client";

import { useEffect, useState } from "react";
import { Search, Download } from "lucide-react";
import StatusBadge from "@/components/ui/StatusBadge";

function fmt(n: number) { return `₹${n.toLocaleString("en-IN")}`; }

export default function AllFormsPage() {
  const [admissions, setAdmissions] = useState<any[]>([]);
  const [status, setStatus] = useState("ALL");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (status !== "ALL") params.set("status", status);
    if (search) params.set("search", search);
    const r = await fetch(`/api/manager/admissions?${params}`);
    if (r.ok) setAdmissions(await r.json());
    setLoading(false);
  };

  useEffect(() => { load(); }, [status]);

  const exportCSV = () => {
    const rows = [["Application No", "Student Name", "Phone", "Course", "Centre", "Status", "Total Fee", "Paid Fee", "Date"]];
    admissions.forEach(a => rows.push([a.applicationNo, a.studentName, a.phone, a.course?.name, a.center?.name || "—", a.status, a.totalFee, a.paidFee, new Date(a.createdAt).toLocaleDateString("en-IN")]));
    const csv = rows.map(r => r.map(v => `"${v}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url; a.download = "admissions.csv"; a.click();
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">All Admission Forms</h1>
          <p className="text-sm text-gray-500">{admissions.length} records</p>
        </div>
        <button onClick={exportCSV} className="flex items-center gap-2 bg-teal-700 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-teal-800"><Download className="w-4 h-4" /> Export CSV</button>
      </div>

      <div className="flex gap-3 flex-wrap">
        <div className="relative flex-1 min-w-48">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input value={search} onChange={e => setSearch(e.target.value)} onKeyDown={e => e.key === "Enter" && load()} placeholder="Search by name, app no, phone..." className="w-full pl-9 pr-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-500" />
        </div>
        {["ALL", "PENDING", "APPROVED", "REJECTED"].map(s => (
          <button key={s} onClick={() => setStatus(s)} className={`px-4 py-2 rounded-lg text-xs font-medium transition-colors ${status === s ? "bg-teal-700 text-white" : "bg-white border border-gray-200 text-gray-600 hover:bg-gray-50"}`}>{s}</button>
        ))}
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-100">
              {["App No", "Student", "Course", "Institution", "Status", "Docs", "Fee", "Paid", "Date"].map(h => (
                <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide whitespace-nowrap">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {loading ? (
              <tr><td colSpan={9} className="text-center py-10"><div className="w-6 h-6 border-2 border-teal-200 border-t-teal-700 rounded-full animate-spin mx-auto" /></td></tr>
            ) : admissions.map(a => (
              <tr key={a.id} className="hover:bg-gray-50/50">
                <td className="px-4 py-3 font-mono text-xs font-bold text-teal-700">{a.applicationNo}</td>
                <td className="px-4 py-3">
                  <p className="font-medium text-gray-900">{a.studentName}</p>
                  <p className="text-xs text-gray-400">{a.phone}</p>
                </td>
                <td className="px-4 py-3 text-gray-600">{a.course?.name}</td>
                <td className="px-4 py-3 text-gray-500 text-xs">{a.center?.name || a.college?.name || a.university?.name || "—"}</td>
                <td className="px-4 py-3"><StatusBadge status={a.status} /></td>
                <td className="px-4 py-3"><StatusBadge status={a.docsStatus} /></td>
                <td className="px-4 py-3 font-medium text-gray-900">{fmt(a.totalFee)}</td>
                <td className={`px-4 py-3 font-medium ${a.paidFee >= a.totalFee ? "text-green-600" : "text-orange-600"}`}>{fmt(a.paidFee)}</td>
                <td className="px-4 py-3 text-xs text-gray-400">{new Date(a.createdAt).toLocaleDateString("en-IN")}</td>
              </tr>
            ))}
            {!loading && admissions.length === 0 && <tr><td colSpan={9} className="text-center py-10 text-gray-400">No records found.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
