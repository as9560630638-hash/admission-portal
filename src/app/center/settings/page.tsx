"use client";

import { useEffect, useState } from "react";
import { Settings, RefreshCw, KeyRound, User } from "lucide-react";

type Staff = { id: string; name: string; email: string } | null;

export default function CenterSettings() {
  const [profile, setProfile] = useState({ name: "", address: "", city: "", state: "", phone: "", email: "", contactPerson: "" });
  const [manager, setManager] = useState<Staff>(null);
  const [coordinator, setCoordinator] = useState<Staff>(null);
  const [passwords, setPasswords] = useState({ currentPassword: "", newPassword: "", confirmPassword: "" });
  const [saving, setSaving] = useState(false);
  const [savingPw, setSavingPw] = useState(false);
  const [msg, setMsg] = useState<{ text: string; ok: boolean } | null>(null);

  useEffect(() => {
    fetch("/api/center/profile").then(r => r.json()).then(d => {
      if (d && !d.error) {
        setProfile({
          name: d.name ?? "",
          address: d.address ?? "",
          city: d.city ?? "",
          state: d.state ?? "",
          phone: d.phone ?? "",
          email: d.email ?? "",
          contactPerson: d.contactPerson ?? "",
        });
        setManager(d.manager ?? null);
        setCoordinator(d.coordinator ?? null);
      }
    });
  }, []);

  const flash = (text: string, ok: boolean) => {
    setMsg({ text, ok });
    setTimeout(() => setMsg(null), 3000);
  };

  const saveProfile = async () => {
    setSaving(true);
    const r = await fetch("/api/center/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(profile),
    });
    flash(r.ok ? "Profile saved." : "Save failed.", r.ok);
    setSaving(false);
  };

  const savePassword = async () => {
    if (passwords.newPassword !== passwords.confirmPassword) {
      flash("New passwords do not match.", false);
      return;
    }
    if (passwords.newPassword.length < 6) {
      flash("Password must be at least 6 characters.", false);
      return;
    }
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

  const fields: { key: keyof typeof profile; label: string }[] = [
    { key: "name", label: "Centre Name" },
    { key: "address", label: "Address" },
    { key: "city", label: "City" },
    { key: "state", label: "State" },
    { key: "phone", label: "Phone" },
    { key: "email", label: "Email" },
    { key: "contactPerson", label: "Contact Person" },
  ];

  return (
    <div className="space-y-6 max-w-xl">
      <div className="flex items-center gap-2">
        <Settings className="w-5 h-5 text-amber-700" />
        <h1 className="text-xl font-bold text-gray-900">Settings</h1>
      </div>

      {msg && (
        <div className={`px-4 py-2.5 rounded-lg text-sm font-medium ${msg.ok ? "bg-green-50 text-green-700" : "bg-red-50 text-red-700"}`}>
          {msg.text}
        </div>
      )}

      {/* Centre Profile */}
      <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
        <h2 className="font-bold text-gray-900 mb-4">Centre Profile</h2>
        <div className="space-y-3">
          {fields.map(({ key, label }) => (
            <div key={key}>
              <label className="block text-xs font-medium text-gray-600 mb-1">{label}</label>
              <input
                value={profile[key]}
                onChange={e => setProfile(p => ({ ...p, [key]: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>
          ))}
        </div>
        <button
          onClick={saveProfile}
          disabled={saving}
          className="mt-4 flex items-center gap-2 bg-amber-700 text-white px-5 py-2.5 rounded-lg text-sm font-medium hover:bg-amber-800 disabled:opacity-60"
        >
          {saving && <RefreshCw className="w-4 h-4 animate-spin" />}
          Save Profile
        </button>
      </div>

      {/* Assigned Staff */}
      <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
        <h2 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
          <User className="w-4 h-4 text-amber-700" /> Assigned Staff
        </h2>
        <div className="space-y-3">
          <div className="flex items-center gap-3 p-3 bg-purple-50 rounded-lg">
            <div className="w-8 h-8 bg-purple-200 rounded-full flex items-center justify-center text-xs font-bold text-purple-700">M</div>
            <div>
              <p className="text-xs text-gray-500">Manager</p>
              {manager ? (
                <>
                  <p className="font-medium text-gray-900 text-sm">{manager.name}</p>
                  <p className="text-xs text-gray-400">{manager.email}</p>
                </>
              ) : (
                <p className="text-sm text-red-500 font-medium">Not assigned</p>
              )}
            </div>
          </div>
          <div className="flex items-center gap-3 p-3 bg-pink-50 rounded-lg">
            <div className="w-8 h-8 bg-pink-200 rounded-full flex items-center justify-center text-xs font-bold text-pink-700">C</div>
            <div>
              <p className="text-xs text-gray-500">Coordinator</p>
              {coordinator ? (
                <>
                  <p className="font-medium text-gray-900 text-sm">{coordinator.name}</p>
                  <p className="text-xs text-gray-400">{coordinator.email}</p>
                </>
              ) : (
                <p className="text-sm text-red-500 font-medium">Not assigned</p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Change Password */}
      <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
        <h2 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
          <KeyRound className="w-4 h-4 text-amber-700" /> Change Password
        </h2>
        <div className="space-y-3">
          {([
            { key: "currentPassword", label: "Current Password" },
            { key: "newPassword", label: "New Password" },
            { key: "confirmPassword", label: "Confirm New Password" },
          ] as { key: keyof typeof passwords; label: string }[]).map(({ key, label }) => (
            <div key={key}>
              <label className="block text-xs font-medium text-gray-600 mb-1">{label}</label>
              <input
                type="password"
                value={passwords[key]}
                onChange={e => setPasswords(p => ({ ...p, [key]: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>
          ))}
        </div>
        <button
          onClick={savePassword}
          disabled={savingPw || !passwords.currentPassword || !passwords.newPassword}
          className="mt-4 flex items-center gap-2 bg-amber-700 text-white px-5 py-2.5 rounded-lg text-sm font-medium hover:bg-amber-800 disabled:opacity-60"
        >
          {savingPw && <RefreshCw className="w-4 h-4 animate-spin" />}
          Update Password
        </button>
      </div>
    </div>
  );
}
