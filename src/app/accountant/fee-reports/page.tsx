"use client";

import { useEffect, useState } from "react";
import { Download } from "lucide-react";
import StatusBadge from "@/components/ui/StatusBadge";

function fmt(n: number) { return `₹${n.toLocaleString("en-IN")}`; }

export default function FeeReports() {
  const [data, setData] = useState<any>(null);
  const [admissions, setAdmissions] = useState<any[]>([]);
  const [filter, setFilter] = useState("ALL");

  useEffect(() => {
    fetch("/api/accountant/dashboard").then(r => r.json()).then(setData);
    fetch("/api/accountant/fees").then(r => r.json()).then(setAdmissions);
  }, []);

  const filtered = filter === "ALL" ? admissions : filter === "PAID" ? admissions.filter(a => a.paidFee >= a.totalFee) : admissions.filter(a => a.paidFee < a.totalFee);

  const exportCSV = () => {
    const rows = [["App No", "Student", "Course", "Total Fee", "Paid", "Balance"]];
    filtered.forEach(a => rows.push([a.applicationNo, a.studentName, a.course?.name, a.totalFee, a.paidFee, a.totalFee - a.paidFee]));
    const csv = rows.map(r => r.map(v => `"${v}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob); const a2 = document.createElement("a"); a2.href = url; a2.download = "fee-report.csv"; a2.click();
  };

  if (!data) return <div className="flex items-center justify-center h-64"><div className="w-8 h-8 border-4 border-indigo-200 border-t-indigo-700 rounded-full animate-spin" /></div>;

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-gray-900">Fee Reports</h1>
        <button onClick={exportCSV} className="flex items-center gap-2 bg-indigo-700 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-indigo-800"><Download className="w-4 h-4" /> Export</button>
      </div>
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: "Total Fees", value: fmt(data.totalFee), color: "bg-gray-50 text-gray-900" },
          { label: "Collected", value: fmt(data.paidFee), color: "bg-green-50 text-green-800" },
          { label: "Outstanding", value: fmt(data.pendingFee), color: "bg-red-50 text-red-800" },
        ].map(c => <div key={c.label} className={`${c.color} rounded-xl p-4`}><p className="text-xs font-medium opacity-70">{c.label}</p><p className="text-xl font-bold mt-1">{c.value}</p></div>)}
      </div>
      <div className="flex gap-2">
        {["ALL", "PAID", "PENDING"].map(f => <button key={f} onClick={() => setFilter(f)} className={`px-4 py-1.5 rounded-full text-xs font-medium ${filter === f ? "bg-indigo-700 text-white" : "bg-white border border-gray-200 text-gray-600"}`}>{f}</button>)}
      </div>
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-x-auto">
        <table className="w-full text-sm">
          <thead><tr className="bg-gray-50 border-b border-gray-100">{["App No", "Student", "Course", "Total", "Paid", "Balance", "Transactions"].map(h => <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">{h}</th>)}</tr></thead>
          <tbody className="divide-y divide-gray-50">
            {filtered.map(a => {
              const bal = a.totalFee - a.paidFee;
              return (
                <tr key={a.id} className="hover:bg-gray-50/50">
                  <td className="px-4 py-3 font-mono text-xs text-indigo-700 font-bold">{a.applicationNo}</td>
                  <td className="px-4 py-3 font-medium text-gray-900">{a.studentName}</td>
                  <td className="px-4 py-3 text-gray-600">{a.course?.name}</td>
                  <td className="px-4 py-3">{fmt(a.totalFee)}</td>
                  <td className="px-4 py-3 text-green-600 font-medium">{fmt(a.paidFee)}</td>
                  <td className={`px-4 py-3 font-medium ${bal > 0 ? "text-red-600" : "text-green-600"}`}>{fmt(bal)}</td>
                  <td className="px-4 py-3 text-gray-500">{a.feeTransactions?.length || 0}</td>
                </tr>
              );
            })}
            {filtered.length === 0 && <tr><td colSpan={7} className="text-center py-10 text-gray-400">No records.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
