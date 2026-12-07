"use client";

import { useEffect, useState } from "react";
import { UserPlus, CheckCircle } from "lucide-react";
import { useRouter } from "next/navigation";

type Center = { id: string; name: string; code: string; city: string; state: string; status: string };
type Course = { id: string; name: string; duration: string; baseFee: number };

const INPUT = "w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-teal-500";
const LABEL = "block text-xs font-medium text-gray-600 mb-1";

export default function NewAdmissionPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [centers, setCenters] = useState<Center[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [form, setForm] = useState({
    firstName: "", lastName: "",
    fatherName: "", motherName: "",
    phone: "", alternatePhone: "",
    email: "", alternateEmail: "",
    aadharNo: "", apaarId: "", debId: "",
    guardianName: "", guardianPhone: "",
    address: "", city: "", state: "",
    centerId: "", courseId: "", totalFee: "",
    remarks: "",
  });

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setForm(f => ({ ...f, [k]: e.target.value }));

  useEffect(() => {
    fetch("/api/manager/centers", { credentials: "include" })
      .then(r => r.json())
      .then(d => {
        const list: Center[] = Array.isArray(d) ? d : [];
        setCenters(list);
        // Auto-select if only one center
        if (list.length === 1) setForm(f => ({ ...f, centerId: list[0].id }));
      });
  }, []);

  useEffect(() => {
    if (!form.centerId) { setCourses([]); return; }
    fetch(`/api/manager/courses?centerId=${form.centerId}`, { credentials: "include" })
      .then(r => r.json())
      .then(d => setCourses(Array.isArray(d) ? d : []));
  }, [form.centerId]);

  const handleCourse = (courseId: string) => {
    const c = courses.find(c => c.id === courseId);
    setForm(f => ({ ...f, courseId, totalFee: c ? String(c.baseFee) : "" }));
  };

  const submit = async () => {
    setError(null);
    setSaving(true);
    const payload = {
      firstName: form.firstName.trim(), lastName: form.lastName.trim(),
      fatherName: form.fatherName.trim(), motherName: form.motherName.trim(),
      phone: form.phone.trim(), alternatePhone: form.alternatePhone.trim() || undefined,
      email: form.email.trim() || undefined, alternateEmail: form.alternateEmail.trim() || undefined,
      aadharNo: form.aadharNo.trim() || undefined, apaarId: form.apaarId.trim() || undefined, debId: form.debId.trim() || undefined,
      guardianName: form.guardianName.trim(), guardianPhone: form.guardianPhone.trim() || undefined,
      address: form.address.trim(), city: form.city.trim(), state: form.state.trim(),
      courseId: form.courseId,
      totalFee: parseFloat(form.totalFee),
      remarks: form.remarks.trim() || undefined,
    };
    const r = await fetch("/api/manager/admissions", {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload),
    });
    if (r.ok) {
      const d = await r.json();
      setSuccess(d.applicationNo);
    } else {
      const d = await r.json();
      setError(d.error || "Submission failed");
    }
    setSaving(false);
  };

  const resetForm = () => {
    setSuccess(null); setStep(1); setError(null);
    setForm({ firstName: "", lastName: "", fatherName: "", motherName: "", phone: "", alternatePhone: "", email: "", alternateEmail: "", aadharNo: "", apaarId: "", debId: "", guardianName: "", guardianPhone: "", address: "", city: "", state: "", centerId: centers.length === 1 ? centers[0].id : "", courseId: "", totalFee: "", remarks: "" });
  };

  if (success) return (
    <div className="flex flex-col items-center justify-center h-64 gap-4">
      <div className="bg-green-100 p-4 rounded-full"><CheckCircle className="w-10 h-10 text-green-600" /></div>
      <div className="text-center">
        <h2 className="text-xl font-bold text-gray-900">Admission Created!</h2>
        <p className="text-gray-500 mt-1">Application No: <span className="font-mono font-bold text-teal-700">{success}</span></p>
      </div>
      <div className="flex gap-3">
        <button onClick={resetForm} className="px-5 py-2 border border-gray-200 rounded-lg text-sm font-medium hover:bg-gray-50">New Admission</button>
        <button onClick={() => router.push("/manager/all-forms")} className="px-5 py-2 bg-teal-700 text-white rounded-lg text-sm font-medium hover:bg-teal-800">View All Forms</button>
      </div>
    </div>
  );

  const step1Valid = form.firstName && form.lastName && form.phone && form.guardianName && form.address && form.city && form.state;
  const step2Valid = form.centerId && form.courseId;

  return (
    <div className="max-w-2xl space-y-5">
      <div>
        <h1 className="text-xl font-bold text-gray-900 flex items-center gap-2"><UserPlus className="w-5 h-5 text-teal-600" /> New Admission</h1>
        <p className="text-sm text-gray-500">Enter offline student admission details</p>
      </div>

      <div className="flex gap-2">
        {[1, 2, 3].map(s => (
          <div key={s} className={`flex-1 h-1.5 rounded-full ${step >= s ? "bg-teal-600" : "bg-gray-200"}`} />
        ))}
      </div>

      {/* ── Step 1: Student Details ───────────────────────────────── */}
      {step === 1 && (
        <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100 space-y-4">
          <h2 className="font-bold text-gray-900 text-sm uppercase tracking-wide text-teal-700">Step 1 — Student Details</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className={LABEL}>First Name <span className="text-red-500">*</span></label>
              <input value={form.firstName} onChange={set("firstName")} className={INPUT} placeholder="e.g. Rahul" />
            </div>
            <div>
              <label className={LABEL}>Last Name <span className="text-red-500">*</span></label>
              <input value={form.lastName} onChange={set("lastName")} className={INPUT} placeholder="e.g. Sharma" />
            </div>
            <div>
              <label className={LABEL}>Father's Name <span className="text-red-500">*</span></label>
              <input value={form.fatherName} onChange={set("fatherName")} className={INPUT} />
            </div>
            <div>
              <label className={LABEL}>Mother's Name <span className="text-red-500">*</span></label>
              <input value={form.motherName} onChange={set("motherName")} className={INPUT} />
            </div>
            <div>
              <label className={LABEL}>Mobile Number <span className="text-red-500">*</span></label>
              <input value={form.phone} onChange={set("phone")} className={INPUT} placeholder="10-digit mobile" />
            </div>
            <div>
              <label className={LABEL}>Alternate Mobile</label>
              <input value={form.alternatePhone} onChange={set("alternatePhone")} className={INPUT} />
            </div>
            <div>
              <label className={LABEL}>Email</label>
              <input value={form.email} onChange={set("email")} type="email" className={INPUT} />
            </div>
            <div>
              <label className={LABEL}>Alternate Email</label>
              <input value={form.alternateEmail} onChange={set("alternateEmail")} type="email" className={INPUT} />
            </div>
            <div>
              <label className={LABEL}>Aadhar No. (12 digits)</label>
              <input value={form.aadharNo} onChange={set("aadharNo")} className={INPUT} placeholder="XXXX XXXX XXXX" maxLength={14} />
            </div>
            <div>
              <label className={LABEL}>APAAR ID</label>
              <input value={form.apaarId} onChange={set("apaarId")} className={INPUT} />
            </div>
            <div>
              <label className={LABEL}>DEB ID</label>
              <input value={form.debId} onChange={set("debId")} className={INPUT} />
            </div>
            <div>
              <label className={LABEL}>Guardian Name <span className="text-red-500">*</span></label>
              <input value={form.guardianName} onChange={set("guardianName")} className={INPUT} />
            </div>
            <div>
              <label className={LABEL}>Guardian Phone</label>
              <input value={form.guardianPhone} onChange={set("guardianPhone")} className={INPUT} />
            </div>
            <div className="md:col-span-2">
              <label className={LABEL}>Address <span className="text-red-500">*</span></label>
              <input value={form.address} onChange={set("address")} className={INPUT} />
            </div>
            <div>
              <label className={LABEL}>City <span className="text-red-500">*</span></label>
              <input value={form.city} onChange={set("city")} className={INPUT} />
            </div>
            <div>
              <label className={LABEL}>State <span className="text-red-500">*</span></label>
              <input value={form.state} onChange={set("state")} className={INPUT} />
            </div>
          </div>
          <button
            onClick={() => setStep(2)}
            disabled={!step1Valid}
            className="w-full bg-teal-700 text-white py-2.5 rounded-lg font-medium hover:bg-teal-800 disabled:opacity-60"
          >
            Next: Course Selection →
          </button>
        </div>
      )}

      {/* ── Step 2: Course Selection ──────────────────────────────── */}
      {step === 2 && (
        <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100 space-y-4">
          <h2 className="font-bold text-gray-900 text-sm uppercase tracking-wide text-teal-700">Step 2 — Course Selection</h2>

          {centers.length > 1 && (
            <div>
              <label className={LABEL}>Computer Centre <span className="text-red-500">*</span></label>
              <select value={form.centerId} onChange={e => setForm(f => ({ ...f, centerId: e.target.value, courseId: "", totalFee: "" }))} className={INPUT}>
                <option value="">Select centre…</option>
                {centers.filter(c => c.status === "ACTIVE").map(c => (
                  <option key={c.id} value={c.id}>{c.name} ({c.code}) — {c.city}</option>
                ))}
              </select>
            </div>
          )}
          {centers.length === 1 && (
            <div className="bg-teal-50 rounded-lg px-4 py-3 text-sm text-teal-800 font-medium">
              Centre: {centers[0].name} ({centers[0].code})
            </div>
          )}
          {centers.length === 0 && (
            <div className="bg-amber-50 rounded-lg px-4 py-3 text-sm text-amber-800">No centre assigned. Contact Admin.</div>
          )}

          {form.centerId && (
            <div>
              <label className={LABEL}>Select Course <span className="text-red-500">*</span></label>
              <select value={form.courseId} onChange={e => handleCourse(e.target.value)} className={INPUT}>
                <option value="">Select course…</option>
                {courses.map(c => (
                  <option key={c.id} value={c.id}>{c.name} — {c.duration} — ₹{c.baseFee.toLocaleString("en-IN")}</option>
                ))}
              </select>
              {courses.length === 0 && form.centerId && <p className="text-xs text-gray-400 mt-1">No courses available for this centre.</p>}
            </div>
          )}

          {form.totalFee && (
            <div className="bg-teal-50 rounded-lg p-3">
              <p className="text-sm font-medium text-teal-800">Total Fee: <span className="font-bold">₹{parseFloat(form.totalFee).toLocaleString("en-IN")}</span></p>
            </div>
          )}

          <div>
            <label className={LABEL}>Remarks (Optional)</label>
            <textarea value={form.remarks} onChange={set("remarks")} rows={2} className={INPUT} />
          </div>

          <div className="flex gap-3">
            <button onClick={() => setStep(1)} className="flex-1 py-2.5 border border-gray-200 rounded-lg text-sm font-medium hover:bg-gray-50">← Back</button>
            <button onClick={() => setStep(3)} disabled={!step2Valid} className="flex-1 bg-teal-700 text-white py-2.5 rounded-lg font-medium hover:bg-teal-800 disabled:opacity-60">
              Next: Review →
            </button>
          </div>
        </div>
      )}

      {/* ── Step 3: Review & Submit ───────────────────────────────── */}
      {step === 3 && (
        <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100 space-y-4">
          <h2 className="font-bold text-gray-900 text-sm uppercase tracking-wide text-teal-700">Step 3 — Review & Submit</h2>
          <div className="bg-gray-50 rounded-xl p-4 space-y-2 text-sm">
            {([
              ["Name", `${form.firstName} ${form.lastName}`],
              ["Father / Mother", `${form.fatherName} / ${form.motherName}`],
              ["Phone", form.phone + (form.alternatePhone ? ` / ${form.alternatePhone}` : "")],
              ["Email", form.email || "—"],
              ["Aadhar / APAAR / DEB", [form.aadharNo, form.apaarId, form.debId].filter(Boolean).join(" · ") || "—"],
              ["Guardian", form.guardianName + (form.guardianPhone ? ` · ${form.guardianPhone}` : "")],
              ["Address", `${form.address}, ${form.city}, ${form.state}`],
              ["Centre", centers.find(c => c.id === form.centerId)?.name ?? "—"],
              ["Course", courses.find(c => c.id === form.courseId)?.name ?? "—"],
              ["Total Fee", form.totalFee ? `₹${parseFloat(form.totalFee).toLocaleString("en-IN")}` : "—"],
            ] as [string, string][]).map(([k, v]) => (
              <div key={k} className="flex justify-between gap-4">
                <span className="text-gray-500 w-36 flex-shrink-0">{k}</span>
                <span className="font-medium text-gray-900 text-right">{v}</span>
              </div>
            ))}
          </div>
          {error && <p className="text-sm text-red-600 bg-red-50 rounded-lg px-3 py-2">{error}</p>}
          <div className="flex gap-3">
            <button onClick={() => setStep(2)} className="flex-1 py-2.5 border border-gray-200 rounded-lg text-sm font-medium hover:bg-gray-50">← Back</button>
            <button onClick={submit} disabled={saving} className="flex-1 bg-teal-700 text-white py-2.5 rounded-lg font-medium hover:bg-teal-800 disabled:opacity-60">
              {saving ? "Submitting…" : "Submit Admission"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
