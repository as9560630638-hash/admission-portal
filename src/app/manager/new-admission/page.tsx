"use client";

import { useEffect, useState } from "react";
import { UserPlus, CheckCircle } from "lucide-react";
import { useRouter } from "next/navigation";

export default function NewAdmissionPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [centers, setCenters] = useState<any[]>([]);
  const [colleges, setColleges] = useState<any[]>([]);
  const [universities, setUniversities] = useState<any[]>([]);
  const [courses, setCourses] = useState<any[]>([]);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState<string | null>(null);

  const [form, setForm] = useState({
    studentName: "", phone: "", email: "", guardianName: "", guardianPhone: "", address: "", city: "", state: "",
    institutionType: "center", centerId: "", collegeId: "", universityId: "",
    courseId: "", totalFee: "", remarks: "",
  });

  useEffect(() => {
    fetch("/api/admin/centers").then(r => r.json()).then(setCenters);
    fetch("/api/admin/colleges").then(r => r.json()).then(setColleges);
    fetch("/api/admin/universities").then(r => r.json()).then(setUniversities);
  }, []);

  const loadCourses = async (type: string, id: string) => {
    if (!id) { setCourses([]); return; }
    const param = type === "center" ? `centerId=${id}` : type === "college" ? `collegeId=${id}` : `universityId=${id}`;
    const r = await fetch(`/api/manager/courses?${param}`);
    if (r.ok) setCourses(await r.json());
  };

  const handleInstitutionChange = (type: string) => {
    setForm(f => ({ ...f, institutionType: type, centerId: "", collegeId: "", universityId: "", courseId: "", totalFee: "" }));
    setCourses([]);
  };

  const handleInstitutionId = (type: string, id: string) => {
    const update: Partial<typeof form> = { courseId: "", totalFee: "" };
    if (type === "center") update.centerId = id;
    else if (type === "college") update.collegeId = id;
    else update.universityId = id;
    setForm(f => ({ ...f, ...update }));
    loadCourses(type, id);
  };

  const handleCourse = (courseId: string) => {
    const c = courses.find(c => c.id === courseId);
    setForm(f => ({ ...f, courseId, totalFee: c ? String(c.baseFee) : "" }));
  };

  const submit = async () => {
    setSaving(true);
    const payload = {
      studentName: form.studentName, phone: form.phone, email: form.email || undefined,
      guardianName: form.guardianName, guardianPhone: form.guardianPhone || undefined,
      address: form.address, city: form.city, state: form.state,
      centerId: form.centerId || undefined, collegeId: form.collegeId || undefined, universityId: form.universityId || undefined,
      courseId: form.courseId, totalFee: parseFloat(form.totalFee), remarks: form.remarks || undefined,
    };
    const r = await fetch("/api/manager/admissions", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
    if (r.ok) {
      const d = await r.json();
      setSuccess(d.applicationNo);
    }
    setSaving(false);
  };

  if (success) return (
    <div className="flex flex-col items-center justify-center h-64 gap-4">
      <div className="bg-green-100 p-4 rounded-full"><CheckCircle className="w-10 h-10 text-green-600" /></div>
      <div className="text-center">
        <h2 className="text-xl font-bold text-gray-900">Admission Created!</h2>
        <p className="text-gray-500 mt-1">Application No: <span className="font-mono font-bold text-teal-700">{success}</span></p>
      </div>
      <div className="flex gap-3">
        <button onClick={() => { setSuccess(null); setStep(1); setForm({ studentName: "", phone: "", email: "", guardianName: "", guardianPhone: "", address: "", city: "", state: "", institutionType: "center", centerId: "", collegeId: "", universityId: "", courseId: "", totalFee: "", remarks: "" }); }} className="px-5 py-2 border border-gray-200 rounded-lg text-sm font-medium hover:bg-gray-50">New Admission</button>
        <button onClick={() => router.push("/manager/all-forms")} className="px-5 py-2 bg-teal-700 text-white rounded-lg text-sm font-medium hover:bg-teal-800">View All Forms</button>
      </div>
    </div>
  );

  return (
    <div className="max-w-2xl space-y-5">
      <div>
        <h1 className="text-xl font-bold text-gray-900">New Admission</h1>
        <p className="text-sm text-gray-500">Enter offline student admission details</p>
      </div>

      <div className="flex gap-2 mb-2">
        {[1, 2, 3].map(s => (
          <div key={s} className={`flex-1 h-1.5 rounded-full ${step >= s ? "bg-teal-600" : "bg-gray-200"}`} />
        ))}
      </div>

      {step === 1 && (
        <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100 space-y-4">
          <h2 className="font-bold text-gray-900 text-sm uppercase tracking-wide text-teal-700">Step 1 — Student Details</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {([
              { key: "studentName", label: "Student Full Name", required: true },
              { key: "phone", label: "Mobile Number", required: true },
              { key: "email", label: "Email (Optional)" },
              { key: "guardianName", label: "Guardian Name", required: true },
              { key: "guardianPhone", label: "Guardian Phone" },
              { key: "address", label: "Address", required: true },
              { key: "city", label: "City", required: true },
              { key: "state", label: "State", required: true },
            ] as { key: keyof typeof form; label: string; required?: boolean }[]).map(({ key, label, required }) => (
              <div key={key} className={key === "address" ? "md:col-span-2" : ""}>
                <label className="block text-xs font-medium text-gray-600 mb-1">{label}{required && <span className="text-red-500">*</span>}</label>
                <input value={form[key]} onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-500" />
              </div>
            ))}
          </div>
          <button onClick={() => setStep(2)} disabled={!form.studentName || !form.phone || !form.guardianName || !form.address || !form.city || !form.state} className="w-full bg-teal-700 text-white py-2.5 rounded-lg font-medium hover:bg-teal-800 disabled:opacity-60">
            Next: Select Institution →
          </button>
        </div>
      )}

      {step === 2 && (
        <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100 space-y-4">
          <h2 className="font-bold text-gray-900 text-sm uppercase tracking-wide text-teal-700">Step 2 — Institution & Course</h2>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Institution Type</label>
            <div className="flex gap-2">
              {["center", "college", "university"].map(t => (
                <button key={t} onClick={() => handleInstitutionChange(t)} className={`flex-1 py-2 rounded-lg text-sm font-medium capitalize border transition-colors ${form.institutionType === t ? "bg-teal-700 text-white border-teal-700" : "border-gray-200 hover:bg-gray-50"}`}>
                  {t === "center" ? "Computer Centre" : t === "college" ? "College" : "University"}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Select {form.institutionType === "center" ? "Computer Centre" : form.institutionType === "college" ? "College" : "University"}</label>
            <select value={form.institutionType === "center" ? form.centerId : form.institutionType === "college" ? form.collegeId : form.universityId} onChange={e => handleInstitutionId(form.institutionType, e.target.value)} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-500">
              <option value="">Select...</option>
              {form.institutionType === "center" && centers.filter(c => c.status === "ACTIVE").map(c => <option key={c.id} value={c.id}>{c.name} ({c.code})</option>)}
              {form.institutionType === "college" && colleges.filter(c => c.isActive).map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              {form.institutionType === "university" && universities.filter(u => u.isActive).map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
            </select>
          </div>
          {courses.length > 0 && (
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Select Course</label>
              <select value={form.courseId} onChange={e => handleCourse(e.target.value)} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-500">
                <option value="">Select Course</option>
                {courses.map(c => <option key={c.id} value={c.id}>{c.name} — {c.duration} — ₹{c.baseFee.toLocaleString("en-IN")}</option>)}
              </select>
            </div>
          )}
          {form.totalFee && (
            <div className="bg-teal-50 rounded-lg p-3">
              <p className="text-sm font-medium text-teal-800">Total Fee: <span className="font-bold">₹{parseFloat(form.totalFee).toLocaleString("en-IN")}</span></p>
            </div>
          )}
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Remarks (Optional)</label>
            <textarea value={form.remarks} onChange={e => setForm(f => ({ ...f, remarks: e.target.value }))} rows={2} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-500" />
          </div>
          <div className="flex gap-3">
            <button onClick={() => setStep(1)} className="flex-1 py-2.5 border border-gray-200 rounded-lg text-sm font-medium hover:bg-gray-50">← Back</button>
            <button onClick={() => setStep(3)} disabled={!form.courseId} className="flex-1 bg-teal-700 text-white py-2.5 rounded-lg font-medium hover:bg-teal-800 disabled:opacity-60">Next: Review →</button>
          </div>
        </div>
      )}

      {step === 3 && (
        <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100 space-y-4">
          <h2 className="font-bold text-gray-900 text-sm uppercase tracking-wide text-teal-700">Step 3 — Review & Submit</h2>
          <div className="bg-gray-50 rounded-xl p-4 space-y-2 text-sm">
            {[
              ["Student Name", form.studentName],
              ["Phone", form.phone],
              ["Email", form.email || "—"],
              ["Guardian", form.guardianName],
              ["Address", `${form.address}, ${form.city}, ${form.state}`],
              ["Institution", form.institutionType === "center" ? centers.find(c => c.id === form.centerId)?.name : form.institutionType === "college" ? colleges.find(c => c.id === form.collegeId)?.name : universities.find(u => u.id === form.universityId)?.name],
              ["Course", courses.find(c => c.id === form.courseId)?.name],
              ["Total Fee", form.totalFee ? `₹${parseFloat(form.totalFee).toLocaleString("en-IN")}` : "—"],
            ].map(([k, v]) => (
              <div key={k as string} className="flex justify-between gap-4">
                <span className="text-gray-500 w-32 flex-shrink-0">{k}</span>
                <span className="font-medium text-gray-900 text-right">{v}</span>
              </div>
            ))}
          </div>
          <div className="flex gap-3">
            <button onClick={() => setStep(2)} className="flex-1 py-2.5 border border-gray-200 rounded-lg text-sm font-medium hover:bg-gray-50">← Back</button>
            <button onClick={submit} disabled={saving} className="flex-1 bg-teal-700 text-white py-2.5 rounded-lg font-medium hover:bg-teal-800 disabled:opacity-60">
              {saving ? "Submitting..." : "Submit Admission"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
