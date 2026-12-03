"use client";

import { useEffect, useState } from "react";
import { FileText, CheckCircle, AlertCircle, Clock } from "lucide-react";
import StatusBadge from "@/components/ui/StatusBadge";

export default function CenterDocuments() {
  const [admissions, setAdmissions] = useState<any[]>([]);

  useEffect(() => {
    fetch("/api/center/admissions").then(r => r.json()).then(setAdmissions);
  }, []);

  const docIcon = (s: string) => {
    if (s === "VERIFIED") return <CheckCircle className="w-3.5 h-3.5 text-green-500" />;
    if (s === "INCOMPLETE" || s === "MISSING") return <AlertCircle className="w-3.5 h-3.5 text-orange-500" />;
    return <Clock className="w-3.5 h-3.5 text-yellow-500" />;
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold text-gray-900">Documents</h1>
        <p className="text-sm text-gray-500">Document status for your centre&apos;s admissions</p>
      </div>
      <div className="space-y-3">
        {admissions.map(a => (
          <div key={a.id} className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
            <div className="flex items-start justify-between mb-3">
              <div>
                <div className="flex items-center gap-2"><span className="font-mono text-xs font-bold text-amber-700">{a.applicationNo}</span><StatusBadge status={a.status} /></div>
                <p className="font-semibold text-gray-900 mt-0.5">{a.studentName}</p>
                <p className="text-sm text-gray-500">{a.course?.name}</p>
              </div>
              <StatusBadge status={a.docsStatus} />
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
              {a.documents?.map((d: any) => (
                <div key={d.id} className="bg-gray-50 rounded-lg px-3 py-2 flex items-center gap-1.5">
                  {docIcon(d.status)}
                  <span className="text-xs text-gray-600">{d.docType}</span>
                </div>
              ))}
            </div>
          </div>
        ))}
        {admissions.length === 0 && (
          <div className="bg-white rounded-xl p-10 text-center text-gray-400 border border-gray-100">
            <FileText className="w-8 h-8 mx-auto mb-2 text-gray-300" />
            No documents to show.
          </div>
        )}
      </div>
    </div>
  );
}
