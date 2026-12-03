"use client";

import { useEffect, useState } from "react";
import StatusBadge from "@/components/ui/StatusBadge";

function fmt(n: number) { return `₹${n.toLocaleString("en-IN")}`; }

export default function CenterStudents() {
  const [students, setStudents] = useState<any[]>([]);

  useEffect(() => {
    fetch("/api/center/admissions").then(r => r.json()).then(setStudents);
  }, []);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold text-gray-900">Student Records</h1>
        <p className="text-sm text-gray-500">Enrolled students at your centre</p>
      </div>
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-100">
              {["App No", "Student", "Course", "Sem", "Fee Status", "Paid/Total", "Docs"].map(h => (
                <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {students.map(s => (
              <tr key={s.id} className="hover:bg-gray-50/50">
                <td className="px-4 py-3 font-mono text-xs text-amber-700 font-bold">{s.applicationNo}</td>
                <td className="px-4 py-3 font-medium text-gray-900">{s.studentName}</td>
                <td className="px-4 py-3 text-gray-600">{s.course?.name}</td>
                <td className="px-4 py-3 text-gray-500">Sem {s.currentSemester}</td>
                <td className="px-4 py-3"><StatusBadge status={s.paidFee >= s.totalFee ? "VERIFIED" : "PENDING"} /></td>
                <td className="px-4 py-3">{fmt(s.paidFee)}<span className="text-gray-400">/{fmt(s.totalFee)}</span></td>
                <td className="px-4 py-3"><StatusBadge status={s.docsStatus} /></td>
              </tr>
            ))}
            {students.length === 0 && <tr><td colSpan={7} className="text-center py-10 text-gray-400">No students found.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
