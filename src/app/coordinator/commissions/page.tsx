"use client";

import { useEffect, useState } from "react";
import { formatIndianCurrency } from "@/lib/auth";

type Commission = {
  id: string;
  amount: number;
  status: string;
  note: string | null;
  createdAt: string;
  paidAt: string | null;
  center: { name: string; code: string };
  admission: { applicationNo: string; studentName: string } | null;
};

export default function CommissionsPage() {
  const [commissions, setCommissions] = useState<Commission[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/coordinator/commissions", { credentials: "include", cache: "no-store" })
      .then((r) => r.json())
      .then((d) => setCommissions(d.commissions || []))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <div className="flex items-center justify-center h-64"><div className="w-8 h-8 border-4 border-purple-600 border-t-transparent rounded-full animate-spin" /></div>;
  }

  const total = commissions.reduce((s, c) => s + c.amount, 0);
  const paid = commissions.filter(c => c.status === "PAID").reduce((s, c) => s + c.amount, 0);
  const pending = commissions.filter(c => c.status === "PENDING").reduce((s, c) => s + c.amount, 0);

  const stats = [
    { label: "Total Earned", value: total, card: "bg-blue-50 border-blue-100", text: "text-blue-600", val: "text-blue-700" },
    { label: "Paid Out", value: paid, card: "bg-green-50 border-green-100", text: "text-green-600", val: "text-green-700" },
    { label: "Pending", value: pending, card: "bg-amber-50 border-amber-100", text: "text-amber-600", val: "text-amber-700" },
  ];

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-3 gap-4">
        {stats.map(({ label, value, card, text, val }) => (
          <div key={label} className={`${card} border rounded-xl p-4`}>
            <p className={`text-xs ${text} font-medium uppercase tracking-wide mb-1`}>{label}</p>
            <p className={`text-xl font-bold ${val}`}>{formatIndianCurrency(value)}</p>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-100">
          <h2 className="font-semibold text-gray-900">Commission History</h2>
        </div>
        {commissions.length === 0 ? (
          <div className="p-8 text-center text-gray-400 text-sm">No commission records yet.</div>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-gray-50 text-gray-500 text-xs uppercase">
              <tr>
                {["Centre", "Student", "Amount", "Status", "Note", "Date"].map(h => (
                  <th key={h} className="text-left px-4 py-3">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {commissions.map((c) => (
                <tr key={c.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium text-gray-900">{c.center.name}</td>
                  <td className="px-4 py-3 text-gray-600 text-xs">{c.admission ? `${c.admission.applicationNo} — ${c.admission.studentName}` : "—"}</td>
                  <td className="px-4 py-3 font-semibold text-green-700">{formatIndianCurrency(c.amount)}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${c.status === "PAID" ? "bg-green-100 text-green-700" : "bg-amber-100 text-amber-700"}`}>
                      {c.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-gray-500 text-xs">{c.note || "—"}</td>
                  <td className="px-4 py-3 text-gray-500">{new Date(c.createdAt).toLocaleDateString("en-IN")}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
