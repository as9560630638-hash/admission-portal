"use client";

import { useEffect, useState } from "react";
import { Settings, RefreshCw } from "lucide-react";

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState<any>(null);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => { fetch("/api/admin/settings").then(r => r.json()).then(setSettings); }, []);

  const save = async () => {
    setSaving(true);
    await fetch("/api/admin/settings", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(settings) });
    setSaving(false); setSaved(true); setTimeout(() => setSaved(false), 2000);
  };

  if (!settings) return <div className="flex items-center justify-center h-64"><div className="w-8 h-8 border-4 border-blue-200 border-t-blue-700 rounded-full animate-spin" /></div>;

  const toggles = [
    { key: "fluctuatingFeesEnabled", label: "Fluctuating Fees" },
    { key: "walletRechargeEnabled", label: "Wallet Recharge" },
    { key: "multipleFeePlansEnabled", label: "Multiple Fee Plans" },
    { key: "nextYearAutoUpdateEnabled", label: "Next Year Auto-Update" },
  ] as const;

  return (
    <div className="space-y-5 max-w-xl">
      <div className="flex items-center gap-2">
        <Settings className="w-5 h-5 text-blue-700" />
        <h1 className="text-xl font-bold text-gray-900">System Settings</h1>
      </div>
      <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100 space-y-3">
        {toggles.map(({ key, label }) => (
          <div key={key} className="flex items-center justify-between py-3 border-b border-gray-50 last:border-0">
            <span className="text-sm font-medium text-gray-700">{label}</span>
            <button onClick={() => setSettings({ ...settings, [key]: !settings[key] })} className={`relative w-11 h-6 rounded-full transition-colors ${settings[key] ? "bg-blue-600" : "bg-gray-200"}`}>
              <div className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${settings[key] ? "translate-x-5" : ""}`} />
            </button>
          </div>
        ))}
      </div>
      <button onClick={save} disabled={saving} className="flex items-center gap-2 bg-blue-900 text-white px-6 py-2.5 rounded-lg font-medium text-sm hover:bg-blue-800 disabled:opacity-60">
        {saving ? <RefreshCw className="w-4 h-4 animate-spin" /> : null}
        {saved ? "Saved!" : "Save Settings"}
      </button>
    </div>
  );
}
