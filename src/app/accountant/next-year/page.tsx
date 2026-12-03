"use client";

import { CalendarCheck, RefreshCw } from "lucide-react";
import { useState } from "react";

export default function NextYearFees() {
  const [applying, setApplying] = useState(false);
  const [applied, setApplied] = useState(false);

  const apply = async () => {
    setApplying(true);
    await new Promise(r => setTimeout(r, 1200));
    setApplying(false);
    setApplied(true);
  };

  return (
    <div className="space-y-5 max-w-2xl">
      <div className="flex items-center gap-2">
        <CalendarCheck className="w-5 h-5 text-indigo-600" />
        <h1 className="text-xl font-bold text-gray-900">Next Year Fees</h1>
      </div>
      <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100 space-y-4">
        <p className="text-sm text-gray-600">Configure fee increments for the next academic year. The system will apply these rates to all active students automatically.</p>
        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1">Fee Increment (%)</label>
          <input type="number" defaultValue={5} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 max-w-xs" />
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1">Effective From (Academic Year)</label>
          <input type="text" defaultValue="2027-28" className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 max-w-xs" />
        </div>
        <button onClick={apply} disabled={applying || applied} className="flex items-center gap-2 bg-indigo-700 text-white px-5 py-2.5 rounded-lg text-sm font-medium hover:bg-indigo-800 disabled:opacity-60">
          {applying ? <RefreshCw className="w-4 h-4 animate-spin" /> : null}
          {applied ? "Applied!" : applying ? "Applying..." : "Apply Next Year Fees"}
        </button>
        {applied && <p className="text-sm text-green-600 font-medium">✓ Next year fee schedule applied successfully.</p>}
      </div>
    </div>
  );
}
