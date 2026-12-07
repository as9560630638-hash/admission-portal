"use client";

import { useEffect, useState } from "react";
import StatusBadge from "@/components/ui/StatusBadge";

type Admission = {
  id: string;
  applicationNo: string;
  studentName: string;
  phone: string;
  status: string;
  rejectionReason: string | null;
  createdAt: string;
  course: { name: string };
};

export default function CoordinatorAdmissionsPage() {
  const [admissions, setAdmissions] = useState<Admission[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/coordinator/admissions", { credentials: "include", cache: "no-store" })
      .then((r) => r.json())
      .then((d) => setAdmissions(d.admissions || []))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <div className="flex items-center justify-center h-64"><div className="w-8 h-8 border-4 border-purple-600 border-t-transparent rounded-full animate-spin" /></div>;
  }

  return (
    <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
      <div className="px-5 py-4 border-b border-gray-100">
        <h2 className="font-semibold text-gray-900">Student Admissions</h2>
        <p className="text-xs text-gray-500 mt-0.5">View-only: admissions for your assigned centre</p>
      </div>
      {admissions.length === 0 ? (
        <div className="p-8 text-center text-gray-400 text-sm">No admissions found.</div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-gray-500 text-xs uppercase">
              <tr>
                {["App No", "Student", "Course", "Phone", "Status", "Rejection Reason", "Date"].map(h => (
                  <th key={h} className="text-left px-4 py-3">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {admissions.map((a) => (
                <tr key={a.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-mono text-xs text-blue-700">{a.applicationNo}</td>
                  <td className="px-4 py-3 font-medium">{a.studentName}</td>
                  <td className="px-4 py-3 text-gray-600">{a.course.name}</td>
                  <td className="px-4 py-3 text-gray-600">{a.phone}</td>
                  <td className="px-4 py-3"><StatusBadge status={a.status} /></td>
                  <td className="px-4 py-3 text-red-600 text-xs">{a.rejectionReason || "—"}</td>
                  <td className="px-4 py-3 text-gray-500">{new Date(a.createdAt).toLocaleDateString("en-IN")}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
