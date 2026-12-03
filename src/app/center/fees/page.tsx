"use client";

import { useEffect, useState } from "react";
import { IndianRupee } from "lucide-react";
import StatusBadge from "@/components/ui/StatusBadge";

function fmt(n: number) { return `₹${n.toLocaleString("en-IN")}`; }

export default function CenterFees() {
  const [data, setData] = useState<any[]>([]);

  useEffect(() => {
    fetch("/api/center/admissions").then(r => r.json()).then(setData);
  }, []);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold text-gray-900">Fee Information</h1>
        <p className="text-sm text-gray-500">Fee structure and payment status for your centre</p>
      </div>
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-100">
              {["App No", "Student", "Course", "Total Fee", "Paid", "Balance", "Status"].map(h => (
                <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {data.map(a => {
              const bal = a.totalFee - a.paidFee;
              return (
                <tr key={a.id} className="hover:bg-gray-50/50">
                  <td className="px-4 py-3 font-mono text-xs text-amber-700 font-bold">{a.applicationNo}</td>
                  <td className="px-4 py-3 font-medium text-gray-900">{a.studentName}</td>
                  <td className="px-4 py-3 text-gray-600">{a.course?.name}</td>
                  <td className="px-4 py-3">{fmt(a.totalFee)}</td>
                  <td className="px-4 py-3 text-green-600 font-medium">{fmt(a.paidFee)}</td>
                  <td className={`px-4 py-3 font-medium ${bal > 0 ? "text-red-600" : "text-green-600"}`}>{fmt(bal)}</td>
                  <td className="px-4 py-3"><StatusBadge status={bal === 0 ? "VERIFIED" : "PENDING"} /></td>
                </tr>
              );
            })}
            {data.length === 0 && <tr><td colSpan={7} className="text-center py-10 text-gray-400">No fee data yet.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
