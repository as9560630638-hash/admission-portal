"use client";

import { useEffect, useState } from "react";
import { IndianRupee, Upload, RefreshCw } from "lucide-react";

function ToggleSwitch({ enabled, onChange, label, desc }: { enabled: boolean; onChange: (v: boolean) => void; label: string; desc: string }) {
  return (
    <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
      <div>
        <p className="font-medium text-sm text-gray-900">{label}</p>
        <p className="text-xs text-gray-500 mt-0.5">{desc}</p>
      </div>
      <button onClick={() => onChange(!enabled)} className={`relative w-12 h-6 rounded-full transition-colors ${enabled ? "bg-blue-600" : "bg-gray-300"}`}>
        <div className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${enabled ? "translate-x-6" : ""}`} />
      </button>
    </div>
  );
}

export default function FeesPage() {
  const [settings, setSettings] = useState<any>(null);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    fetch("/api/admin/settings").then(r => r.json()).then(setSettings);
  }, []);

  const save = async () => {
    setSaving(true);
    await fetch("/api/admin/settings", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(settings) });
    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  if (!settings) return <div className="flex items-center justify-center h-64"><div className="w-8 h-8 border-4 border-blue-200 border-t-blue-700 rounded-full animate-spin" /></div>;

  return (
    <div className="space-y-5 max-w-2xl">
      <div>
        <h1 className="text-xl font-bold text-gray-900">Fees Management</h1>
        <p className="text-sm text-gray-500">Configure global fee system settings and plans</p>
      </div>

      <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100 space-y-3">
        <h2 className="font-bold text-gray-900 flex items-center gap-2"><IndianRupee className="w-4 h-4 text-blue-700" /> Fee System Controls</h2>
        <ToggleSwitch enabled={settings.fluctuatingFeesEnabled} onChange={v => setSettings({ ...settings, fluctuatingFeesEnabled: v })} label="Fluctuating Fees" desc="Allow fees to vary dynamically based on batch/season" />
        <ToggleSwitch enabled={settings.walletRechargeEnabled} onChange={v => setSettings({ ...settings, walletRechargeEnabled: v })} label="Wallet Recharge" desc="Enable wallet-based fee payment for centres" />
        <ToggleSwitch enabled={settings.multipleFeePlansEnabled} onChange={v => setSettings({ ...settings, multipleFeePlansEnabled: v })} label="Multiple Fee Plans" desc="Allow different fee structures per batch or category" />
        <ToggleSwitch enabled={settings.nextYearAutoUpdateEnabled} onChange={v => setSettings({ ...settings, nextYearAutoUpdateEnabled: v })} label="Next Year Auto-Update" desc="Automatically apply next-year fee schedules" />
      </div>

      <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
        <h2 className="font-bold text-gray-900 mb-3 flex items-center gap-2"><Upload className="w-4 h-4 text-blue-700" /> Bulk Fee Upload</h2>
        <div className="border-2 border-dashed border-gray-200 rounded-xl p-8 text-center hover:border-blue-300 hover:bg-blue-50/30 transition-colors cursor-pointer">
          <Upload className="w-8 h-8 text-gray-300 mx-auto mb-2" />
          <p className="text-sm font-medium text-gray-500">Drop a CSV file here or click to upload</p>
          <p className="text-xs text-gray-400 mt-1">Expected columns: Course, Category, Duration, Fee, CentreCode</p>
        </div>
        <p className="text-xs text-gray-400 mt-2">CSV bulk upload — parse and create fee entries in one click</p>
      </div>

      <button onClick={save} disabled={saving} className="flex items-center gap-2 bg-blue-900 text-white px-6 py-2.5 rounded-lg font-medium text-sm hover:bg-blue-800 disabled:opacity-60 transition-colors">
        {saving ? <RefreshCw className="w-4 h-4 animate-spin" /> : null}
        {saved ? "Saved!" : "Save Settings"}
      </button>
    </div>
  );
}
