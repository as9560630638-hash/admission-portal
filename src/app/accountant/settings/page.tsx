"use client";

import { useEffect, useState } from "react";
import { Settings, RefreshCw, KeyRound } from "lucide-react";

export default function AccountantSettings() {
  const [profile, setProfile] = useState({ name: "", email: "" });
  const [passwords, setPasswords] = useState({ currentPassword: "", newPassword: "", confirmPassword: "" });
  const [saving, setSaving] = useState(false);
  const [savingPw, setSavingPw] = useState(false);
  const [msg, setMsg] = useState<{ text: string; ok: boolean } | null>(null);

  useEffect(() => {
    fetch("/api/user/profile").then(r => r.json()).then(d => {
      if (d && !d.error) setProfile({ name: d.name ?? "", email: d.email ?? "" });
    });
  }, []);

  const flash = (text: string, ok: boolean) => {
    setMsg({ text, ok });
    setTimeout(() => setMsg(null), 3000);
  };

  const saveProfile = async () => {
    setSaving(true);
    const r = await fetch("/api/user/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(profile),
    });
    flash(r.ok ? "Profile saved." : "Save failed.", r.ok);
    setSaving(false);
  };

  const savePassword = async () => {
    if (passwords.newPassword !== passwords.confirmPassword) { flash("Passwords do not match.", false); return; }
    if (passwords.newPassword.length < 6) { flash("Password must be at least 6 characters.", false); return; }
    setSavingPw(true);
    const r = await fetch("/api/user/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ currentPassword: passwords.currentPassword, newPassword: passwords.newPassword }),
    });
    const d = await r.json();
    flash(r.ok ? "Password updated." : (d.error ?? "Update failed."), r.ok);
    if (r.ok) setPasswords({ currentPassword: "", newPassword: "", confirmPassword: "" });
    setSavingPw(false);
  };

  return (
    <div className="space-y-6 max-w-xl">
      <div className="flex items-center gap-2">
        <Settings className="w-5 h-5 text-indigo-600" />
        <h1 className="text-xl font-bold text-gray-900">Settings</h1>
      </div>

      {msg && (
        <div className={`px-4 py-2.5 rounded-lg text-sm font-medium ${msg.ok ? "bg-green-50 text-green-700" : "bg-red-50 text-red-700"}`}>
          {msg.text}
        </div>
      )}

      <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
        <h2 className="font-bold text-gray-900 mb-4">Profile</h2>
        <div className="space-y-3">
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Full Name</label>
            <input value={profile.name} onChange={e => setProfile(p => ({ ...p, name: e.target.value }))} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Email</label>
            <input type="email" value={profile.email} onChange={e => setProfile(p => ({ ...p, email: e.target.value }))} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
          </div>
        </div>
        <button onClick={saveProfile} disabled={saving} className="mt-4 flex items-center gap-2 bg-indigo-700 text-white px-5 py-2.5 rounded-lg text-sm font-medium hover:bg-indigo-800 disabled:opacity-60">
          {saving && <RefreshCw className="w-4 h-4 animate-spin" />} Save Changes
        </button>
      </div>

      <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
        <h2 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
          <KeyRound className="w-4 h-4 text-indigo-600" /> Change Password
        </h2>
        <div className="space-y-3">
          {([
            { key: "currentPassword", label: "Current Password" },
            { key: "newPassword", label: "New Password" },
            { key: "confirmPassword", label: "Confirm New Password" },
          ] as { key: keyof typeof passwords; label: string }[]).map(({ key, label }) => (
            <div key={key}>
              <label className="block text-xs font-medium text-gray-600 mb-1">{label}</label>
              <input type="password" value={passwords[key]} onChange={e => setPasswords(p => ({ ...p, [key]: e.target.value }))} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
            </div>
          ))}
        </div>
        <button onClick={savePassword} disabled={savingPw || !passwords.currentPassword || !passwords.newPassword} className="mt-4 flex items-center gap-2 bg-indigo-700 text-white px-5 py-2.5 rounded-lg text-sm font-medium hover:bg-indigo-800 disabled:opacity-60">
          {savingPw && <RefreshCw className="w-4 h-4 animate-spin" />} Update Password
        </button>
      </div>
    </div>
  );
}
