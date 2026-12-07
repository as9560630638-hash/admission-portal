"use client";

import { useEffect, useState } from "react";
import { formatIndianCurrency } from "@/lib/auth";

type Timeline = { id: string; label: string; durationMonths: number; billingMode: string; totalFee: number; semesterFee?: number | null; yearFee?: number | null };
type Course = {
  id: string; name: string; category: string; duration: string; baseFee: number;
  courseCategory?: { name: string } | null;
  center?: { name: string; code: string } | null;
  timelines: Timeline[];
};

export default function CoordinatorCoursesPage() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/coordinator/courses", { credentials: "include", cache: "no-store" })
      .then(r => r.ok ? r.json() : [])
      .then(d => setCourses(Array.isArray(d) ? d : []))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <div className="flex items-center justify-center h-64"><div className="w-8 h-8 border-4 border-purple-600 border-t-transparent rounded-full animate-spin" /></div>;
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold text-gray-900">Available Courses</h1>
        <p className="text-sm text-gray-500">Read-only view of courses offered at your assigned centres</p>
      </div>

      {courses.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-100 p-8 text-center text-gray-400 text-sm">
          No courses found for your assigned centres.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {courses.map(c => (
            <div key={c.id} className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
              <div className="flex items-start justify-between mb-2">
                <div>
                  <h3 className="font-bold text-gray-900">{c.name}</h3>
                  <p className="text-xs text-gray-400 mt-0.5">{c.courseCategory?.name || c.category} · {c.center?.name} ({c.center?.code})</p>
                </div>
                <span className="text-sm font-bold text-purple-700">{formatIndianCurrency(c.baseFee)}</span>
              </div>
              <p className="text-xs text-gray-500 mb-3">Duration: {c.duration}</p>
              {c.timelines.length > 0 && (
                <div className="border-t border-gray-50 pt-3">
                  <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Timelines</p>
                  <div className="space-y-1.5">
                    {c.timelines.map(t => (
                      <div key={t.id} className="flex items-center justify-between bg-purple-50 rounded-lg px-3 py-2 text-xs">
                        <span className="font-medium text-purple-900">{t.label}</span>
                        <span className="text-purple-600">{t.billingMode === "SEMESTER_WISE" ? "Semester-wise" : "Year-wise"}</span>
                        <span className="font-bold text-purple-700">{formatIndianCurrency(t.totalFee)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
