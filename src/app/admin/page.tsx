"use client";

import { useEffect, useState } from "react";
import { IndianRupee, GraduationCap, BookOpen, Building2, Activity, Upload, Plus, ToggleLeft, ToggleRight, RefreshCw } from "lucide-react";
import KpiCard from "@/components/ui/KpiCard";

function fmt(n: number) {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n);
}

function ToggleSwitch({ enabled, onChange, label }: { enabled: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <div className="flex items-center justify-between py-3 border-b border-gray-100 last:border-0">
      <span className="text-sm font-medium text-gray-700">{label}</span>
      <button
        onClick={() => onChange(!enabled)}
        className={`relative w-11 h-6 rounded-full transition-colors ${enabled ? "bg-blue-600" : "bg-gray-200"}`}
      >
        <div className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${enabled ? "translate-x-5" : ""}`} />
      </button>
    </div>
  );
}

export default function AdminDashboard() {
  const [data, setData] = useState<any>(null);
  const [settings, setSettings] = useState<any>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    setError(null);
    try {
      const res = await fetch("/api/admin/dashboard", { credentials: "include", cache: "no-store" });
      if (res.status === 401) {
        window.location.replace("/?login=1");
        return;
      }
      if (!res.ok) {
        setError(`Failed to load dashboard (${res.status})`);
        return;
      }
      const d = await res.json();
      setData(d);
      setSettings(d.settings);
    } catch {
      setError("Network error while loading dashboard.");
    }
  };

  useEffect(() => { load(); }, []);

  const saveSettings = async () => {
    setSaving(true);
    await fetch("/api/admin/settings", {
      method: "PUT",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(settings),
    });
    setSaving(false);
  };

  if (error) return (
    <div className="bg-red-50 border border-red-200 rounded-xl p-6 text-center space-y-3">
      <p className="text-red-700 font-medium">{error}</p>
      <button onClick={load} className="px-4 py-2 bg-blue-900 text-white rounded-lg text-sm font-medium hover:bg-blue-800">Retry</button>
    </div>
  );

  if (!data) return (
    <div className="flex items-center justify-center h-64">
      <div className="w-8 h-8 border-4 border-blue-200 border-t-blue-700 rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="space-y-6">
      {/* KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard
          title="Total Fees Collected"
          value={fmt(data.totalFees)}
          icon={IndianRupee}
          iconBg="bg-green-100 text-green-700"
          trend={{ value: "Updated live", up: true }}
        />
        <KpiCard
          title="Total Universities"
          value={data.totalUniversities}
          sub="Active universities"
          icon={GraduationCap}
          iconBg="bg-purple-100 text-purple-700"
        />
        <KpiCard
          title="Total Colleges"
          value={data.totalColleges}
          sub="Affiliated colleges"
          icon={BookOpen}
          iconBg="bg-blue-100 text-blue-700"
        />
        <KpiCard
          title="Active Centres"
          value={data.totalCenters}
          sub="Computer centres"
          icon={Building2}
          iconBg="bg-orange-100 text-orange-700"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Fee System Controls */}
        {settings && (
          <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
            <div className="flex items-center gap-2 mb-4">
              <ToggleLeft className="w-5 h-5 text-blue-700" />
              <h2 className="font-bold text-gray-900">Fee System Controls</h2>
            </div>
            <div>
              <ToggleSwitch
                label="Fluctuating Fees"
                enabled={settings.fluctuatingFeesEnabled}
                onChange={(v) => setSettings({ ...settings, fluctuatingFeesEnabled: v })}
              />
              <ToggleSwitch
                label="Wallet Recharge"
                enabled={settings.walletRechargeEnabled}
                onChange={(v) => setSettings({ ...settings, walletRechargeEnabled: v })}
              />
              <ToggleSwitch
                label="Multiple Fee Plans"
                enabled={settings.multipleFeePlansEnabled}
                onChange={(v) => setSettings({ ...settings, multipleFeePlansEnabled: v })}
              />
              <ToggleSwitch
                label="Next Year Auto-Update"
                enabled={settings.nextYearAutoUpdateEnabled}
                onChange={(v) => setSettings({ ...settings, nextYearAutoUpdateEnabled: v })}
              />
            </div>
            <button
              onClick={saveSettings}
              disabled={saving}
              className="mt-4 w-full bg-blue-900 text-white py-2 rounded-lg text-sm font-medium hover:bg-blue-800 disabled:opacity-60 flex items-center justify-center gap-2 transition-colors"
            >
              {saving ? <RefreshCw className="w-4 h-4 animate-spin" /> : null}
              Update Settings
            </button>
          </div>
        )}

        {/* Quick Actions */}
        <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
          <h2 className="font-bold text-gray-900 mb-4">Quick Actions</h2>
          <div className="space-y-2.5">
            {[
              { href: "/admin/fees", icon: Upload, label: "Upload Fees Data", color: "bg-blue-50 text-blue-700 hover:bg-blue-100" },
              { href: "/admin/universities", icon: Plus, label: "Add University", color: "bg-purple-50 text-purple-700 hover:bg-purple-100" },
              { href: "/admin/colleges", icon: Plus, label: "Add College", color: "bg-teal-50 text-teal-700 hover:bg-teal-100" },
              { href: "/admin/centers", icon: Building2, label: "Create Computer Centre", color: "bg-orange-50 text-orange-700 hover:bg-orange-100" },
            ].map(({ href, icon: Icon, label, color }) => (
              <a
                key={href}
                href={href}
                className={`flex items-center gap-3 px-4 py-2.5 rounded-lg font-medium text-sm transition-colors ${color}`}
              >
                <Icon className="w-4 h-4" /> {label}
              </a>
            ))}
          </div>
        </div>

        {/* Recent Activity */}
        <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
          <div className="flex items-center gap-2 mb-4">
            <Activity className="w-5 h-5 text-blue-700" />
            <h2 className="font-bold text-gray-900">Recent Activities</h2>
          </div>
          <div className="space-y-3 overflow-y-auto max-h-64">
            {data.recentLogs?.length === 0 && (
              <p className="text-sm text-gray-400 text-center py-4">No recent activity</p>
            )}
            {data.recentLogs?.map((log: any) => (
              <div key={log.id} className="flex gap-3">
                <div className="w-2 h-2 rounded-full bg-blue-500 mt-1.5 flex-shrink-0" />
                <div>
                  <p className="text-sm text-gray-700">{log.details}</p>
                  <p className="text-xs text-gray-400">{log.actor?.name} · {new Date(log.createdAt).toLocaleDateString("en-IN")}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
