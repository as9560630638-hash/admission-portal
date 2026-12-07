"use client";

import { useEffect, useState } from "react";
import { Wallet, Plus, ArrowUpCircle, ArrowDownCircle, Lock, Unlock, RefreshCw } from "lucide-react";
import StatusBadge from "@/components/ui/StatusBadge";

function fmt(n: number) {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n);
}

const INPUT = "w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500";

export default function WalletPage() {
  const [data, setData] = useState<{ centers: any[]; transactions: any[] } | null>(null);
  const [pinRequired, setPinRequired] = useState(false);
  const [pin, setPin] = useState("");
  const [pinError, setPinError] = useState<string | null>(null);
  const [pinLoading, setPinLoading] = useState(false);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState({ centerId: "", amount: "", note: "" });
  const [saving, setSaving] = useState(false);

  const load = async () => {
    const r = await fetch("/api/admin/wallet", { credentials: "include" });
    if (r.ok) setData(await r.json());
    else if (r.status === 403) setPinRequired(true);
  };

  useEffect(() => { load(); }, []);

  const unlockPin = async () => {
    if (!pin.trim()) return;
    setPinLoading(true); setPinError(null);
    const r = await fetch("/api/admin/security/verify-pin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ pin: pin.trim() }),
      credentials: "include",
    });
    if (r.ok) {
      setPinRequired(false);
      setPin("");
      load();
    } else {
      const d = await r.json();
      setPinError(d.error || "Incorrect PIN");
    }
    setPinLoading(false);
  };

  const recharge = async () => {
    setSaving(true);
    const r = await fetch("/api/admin/wallet", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ centerId: form.centerId, amount: parseFloat(form.amount), note: form.note }),
      credentials: "include",
    });
    if (r.ok) { setModal(false); setForm({ centerId: "", amount: "", note: "" }); load(); }
    else if (r.status === 403) { setModal(false); setPinRequired(true); setData(null); }
    setSaving(false);
  };

  // ── PIN Gate ──────────────────────────────────────────────────
  if (pinRequired && !data) {
    return (
      <div className="space-y-5">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Wallet & Recharge</h1>
          <p className="text-sm text-gray-500">Manage centre wallet balances</p>
        </div>
        <div className="bg-white rounded-xl border border-amber-200 shadow-sm p-8 max-w-sm mx-auto text-center space-y-4">
          <div className="w-14 h-14 bg-amber-100 rounded-full flex items-center justify-center mx-auto">
            <Lock className="w-6 h-6 text-amber-600" />
          </div>
          <div>
            <h2 className="font-bold text-gray-900">Wallet Locked</h2>
            <p className="text-sm text-gray-500 mt-1">Enter your secondary security PIN to access wallet transactions.</p>
          </div>
          <div className="text-left">
            <label className="block text-xs font-medium text-gray-600 mb-1">Security PIN</label>
            <input
              type="password"
              value={pin}
              onChange={e => setPin(e.target.value)}
              onKeyDown={e => e.key === "Enter" && unlockPin()}
              className={INPUT}
              placeholder="Enter PIN…"
            />
            {pinError && <p className="text-xs text-red-500 mt-1">{pinError}</p>}
          </div>
          <button
            onClick={unlockPin}
            disabled={pinLoading || !pin.trim()}
            className="w-full bg-amber-600 text-white py-2.5 rounded-lg font-medium hover:bg-amber-700 disabled:opacity-60 flex items-center justify-center gap-2"
          >
            {pinLoading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Unlock className="w-4 h-4" />}
            {pinLoading ? "Verifying…" : "Unlock"}
          </button>
        </div>
      </div>
    );
  }

  if (!data) return <div className="flex items-center justify-center h-64"><div className="w-8 h-8 border-4 border-blue-200 border-t-blue-700 rounded-full animate-spin" /></div>;

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Wallet & Recharge</h1>
          <p className="text-sm text-gray-500">Manage centre wallet balances</p>
        </div>
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1.5 text-xs text-green-700 bg-green-50 border border-green-200 px-3 py-1.5 rounded-full font-medium">
            <Unlock className="w-3.5 h-3.5" /> Unlocked
          </span>
          <button onClick={() => setModal(true)} className="flex items-center gap-2 bg-blue-900 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-800">
            <Plus className="w-4 h-4" /> Add Credit
          </button>
        </div>
      </div>

      {/* Centre balances */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {data.centers.map(c => (
          <div key={c.id} className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
            <div className="flex items-center gap-2 mb-2">
              <Wallet className="w-4 h-4 text-blue-700" />
              <span className="font-medium text-sm text-gray-900 truncate">{c.name}</span>
            </div>
            <p className="text-xl font-bold text-gray-900">{fmt(c.walletBalance)}</p>
            <p className="text-xs text-gray-400 mt-1">Code: {c.code}</p>
          </div>
        ))}
      </div>

      {/* Transaction history */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-100">
          <h2 className="font-bold text-gray-900">Recent Transactions</h2>
        </div>
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-100">
              {["Date", "Centre", "Type", "Amount", "Note"].map(h => <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">{h}</th>)}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {data.transactions.map(t => (
              <tr key={t.id} className="hover:bg-gray-50/50">
                <td className="px-4 py-3 text-gray-500 text-xs">{new Date(t.createdAt).toLocaleDateString("en-IN")}</td>
                <td className="px-4 py-3 font-medium text-gray-900">{t.center?.name}</td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-1.5">
                    {t.type === "RECHARGE" ? <ArrowUpCircle className="w-4 h-4 text-green-500" /> : <ArrowDownCircle className="w-4 h-4 text-red-500" />}
                    <StatusBadge status={t.type} />
                  </div>
                </td>
                <td className={`px-4 py-3 font-bold ${t.type === "RECHARGE" ? "text-green-600" : "text-red-600"}`}>
                  {t.type === "RECHARGE" ? "+" : "-"}{fmt(t.amount)}
                </td>
                <td className="px-4 py-3 text-gray-500">{t.note || "—"}</td>
              </tr>
            ))}
            {data.transactions.length === 0 && <tr><td colSpan={5} className="text-center py-10 text-gray-400">No transactions yet.</td></tr>}
          </tbody>
        </table>
      </div>

      {modal && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4" onClick={e => { if (e.target === e.currentTarget) setModal(false); }}>
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm p-6">
            <h3 className="font-bold text-lg text-gray-900 mb-5">Recharge Wallet</h3>
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Select Centre</label>
                <select value={form.centerId} onChange={e => setForm({ ...form, centerId: e.target.value })} className={INPUT}>
                  <option value="">Choose Centre</option>
                  {data.centers.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Amount (₹)</label>
                <input type="number" value={form.amount} onChange={e => setForm({ ...form, amount: e.target.value })} className={INPUT} placeholder="e.g. 10000" />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Note</label>
                <input value={form.note} onChange={e => setForm({ ...form, note: e.target.value })} className={INPUT} placeholder="e.g. Monthly recharge" />
              </div>
            </div>
            <div className="flex gap-3 mt-5">
              <button onClick={() => setModal(false)} className="flex-1 py-2 border border-gray-200 rounded-lg text-sm">Cancel</button>
              <button onClick={recharge} disabled={saving || !form.centerId || !form.amount} className="flex-1 py-2 bg-blue-900 text-white rounded-lg text-sm disabled:opacity-60">{saving ? "Adding…" : "Add Credit"}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
