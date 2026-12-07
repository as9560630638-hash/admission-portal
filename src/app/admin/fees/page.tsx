"use client";

import { useEffect, useState } from "react";
import { Lock, Unlock, IndianRupee, Tag, BookOpen, Percent, RefreshCw, PlusCircle, ChevronDown, ChevronRight } from "lucide-react";

type Category = { id: string; name: string; description?: string; isActive: boolean; subcategories?: Subcategory[] };
type Subcategory = { id: string; name: string; categoryId: string; isActive: boolean };
type Discount = { id: string; name: string; scope: string; type: string; value: number; isActive: boolean };
type Settings = {
  fluctuatingFeesEnabled: boolean;
  walletRechargeEnabled: boolean;
  multipleFeePlansEnabled: boolean;
  nextYearAutoUpdateEnabled: boolean;
};

const TAB = { SETTINGS: "settings", CATEGORIES: "categories", DISCOUNTS: "discounts" } as const;
type TabKey = typeof TAB[keyof typeof TAB];

const INPUT = "w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500";
const LABEL = "block text-xs font-medium text-gray-600 mb-1";

function Toggle({ enabled, onChange, label, desc }: { enabled: boolean; onChange: (v: boolean) => void; label: string; desc: string }) {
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
  const [pinUnlocked, setPinUnlocked] = useState(false);
  const [pin, setPin] = useState("");
  const [pinError, setPinError] = useState<string | null>(null);
  const [pinLoading, setPinLoading] = useState(false);

  const [tab, setTab] = useState<TabKey>(TAB.SETTINGS);
  const [settings, setSettings] = useState<Settings | null>(null);
  const [savingSettings, setSavingSettings] = useState(false);
  const [settingsSaved, setSettingsSaved] = useState(false);

  const [categories, setCategories] = useState<Category[]>([]);
  const [discounts, setDiscounts] = useState<Discount[]>([]);
  const [expanded, setExpanded] = useState<Set<string>>(new Set());

  // New category form
  const [catForm, setCatForm] = useState({ name: "", description: "" });
  const [subForm, setSubForm] = useState({ name: "", categoryId: "" });
  const [addingCat, setAddingCat] = useState(false);
  const [addingSub, setAddingSub] = useState(false);

  // New discount form
  const [discForm, setDiscForm] = useState({ name: "", scope: "GLOBAL", type: "FLAT", value: "" });
  const [addingDisc, setAddingDisc] = useState(false);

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
      setPinUnlocked(true);
      loadAll();
    } else {
      const d = await r.json();
      setPinError(d.error || "Incorrect PIN");
    }
    setPinLoading(false);
  };

  const loadAll = async () => {
    const [sr, cr, dr] = await Promise.all([
      fetch("/api/admin/settings", { credentials: "include" }),
      fetch("/api/admin/categories", { credentials: "include" }),
      fetch("/api/admin/discounts", { credentials: "include" }),
    ]);
    if (sr.ok) setSettings(await sr.json());
    if (cr.ok) setCategories(await cr.json());
    if (dr.ok) setDiscounts(await dr.json());
  };

  useEffect(() => {
    // Probe settings — if 403 PIN_REQUIRED, show gate
    fetch("/api/admin/settings", { credentials: "include" })
      .then(r => {
        if (r.ok) { r.json().then(setSettings); setPinUnlocked(false); }
        // If 401 or other error, stay locked
      });
    // Load categories and discounts (no PIN needed for GET)
    fetch("/api/admin/categories", { credentials: "include" }).then(r => { if (r.ok) r.json().then(setCategories); });
    fetch("/api/admin/discounts", { credentials: "include" }).then(r => { if (r.ok) r.json().then(setDiscounts); });
  }, []);

  const saveSettings = async () => {
    if (!settings) return;
    setSavingSettings(true);
    const r = await fetch("/api/admin/settings", {
      method: "PUT", headers: { "Content-Type": "application/json" },
      body: JSON.stringify(settings), credentials: "include",
    });
    if (r.status === 403) { setPinUnlocked(false); setPinError("PIN expired — please re-enter"); }
    else { setSettingsSaved(true); setTimeout(() => setSettingsSaved(false), 2000); }
    setSavingSettings(false);
  };

  const addCategory = async () => {
    if (!catForm.name) return;
    setAddingCat(true);
    await fetch("/api/admin/categories", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify(catForm), credentials: "include",
    });
    setCatForm({ name: "", description: "" });
    fetch("/api/admin/categories", { credentials: "include" }).then(r => { if (r.ok) r.json().then(setCategories); });
    setAddingCat(false);
  };

  const addSubcategory = async () => {
    if (!subForm.name || !subForm.categoryId) return;
    setAddingSub(true);
    await fetch("/api/admin/categories", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ subcategory: true, ...subForm }), credentials: "include",
    });
    setSubForm({ name: "", categoryId: "" });
    fetch("/api/admin/categories", { credentials: "include" }).then(r => { if (r.ok) r.json().then(setCategories); });
    setAddingSub(false);
  };

  const addDiscount = async () => {
    if (!discForm.name || !discForm.value) return;
    setAddingDisc(true);
    await fetch("/api/admin/discounts", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...discForm, value: parseFloat(discForm.value) }), credentials: "include",
    });
    setDiscForm({ name: "", scope: "GLOBAL", type: "FLAT", value: "" });
    fetch("/api/admin/discounts", { credentials: "include" }).then(r => { if (r.ok) r.json().then(setDiscounts); });
    setAddingDisc(false);
  };

  const toggleDiscount = async (id: string, isActive: boolean) => {
    await fetch("/api/admin/discounts", {
      method: "PATCH", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, isActive: !isActive }), credentials: "include",
    });
    setDiscounts(d => d.map(x => x.id === id ? { ...x, isActive: !x.isActive } : x));
  };

  // ── PIN Gate ───────────────────────────────────────────────────
  const PinGate = () => (
    <div className="bg-white rounded-xl border border-amber-200 shadow-sm p-8 max-w-sm mx-auto text-center space-y-4">
      <div className="w-14 h-14 bg-amber-100 rounded-full flex items-center justify-center mx-auto">
        <Lock className="w-6 h-6 text-amber-600" />
      </div>
      <div>
        <h2 className="font-bold text-gray-900">Fee Management Locked</h2>
        <p className="text-sm text-gray-500 mt-1">Enter your secondary security PIN to unlock fee settings, categories, and discounts.</p>
      </div>
      <div className="text-left">
        <label className={LABEL}>Security PIN</label>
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
  );

  // ── Tabs ──────────────────────────────────────────────────────
  const tabs = [
    { key: TAB.SETTINGS, label: "Fee Settings", icon: IndianRupee },
    { key: TAB.CATEGORIES, label: "Categories & Courses", icon: BookOpen },
    { key: TAB.DISCOUNTS, label: "Discounts", icon: Percent },
  ];

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900 flex items-center gap-2">
            <IndianRupee className="w-5 h-5 text-blue-700" /> Fees Management
          </h1>
          <p className="text-sm text-gray-500">Configure fee structures, categories, and discounts</p>
        </div>
        {pinUnlocked && (
          <span className="flex items-center gap-1.5 text-xs text-green-700 bg-green-50 border border-green-200 px-3 py-1.5 rounded-full font-medium">
            <Unlock className="w-3.5 h-3.5" /> Unlocked (30 min)
          </span>
        )}
      </div>

      {!pinUnlocked ? (
        <PinGate />
      ) : (
        <>
          {/* Tab nav */}
          <div className="flex border-b border-gray-200 gap-1">
            {tabs.map(({ key, label, icon: Icon }) => (
              <button
                key={key}
                onClick={() => setTab(key)}
                className={`flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium border-b-2 transition-colors ${tab === key ? "border-blue-600 text-blue-700" : "border-transparent text-gray-500 hover:text-gray-700"}`}
              >
                <Icon className="w-4 h-4" /> {label}
              </button>
            ))}
          </div>

          {/* ── Settings Tab ─────────────────────────────────── */}
          {tab === TAB.SETTINGS && settings && (
            <div className="space-y-3 max-w-2xl">
              <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100 space-y-3">
                <h2 className="font-bold text-gray-900 text-sm">Fee System Controls</h2>
                <Toggle enabled={settings.fluctuatingFeesEnabled} onChange={v => setSettings({ ...settings, fluctuatingFeesEnabled: v })} label="Fluctuating Fees" desc="Allow fees to vary dynamically based on batch/season" />
                <Toggle enabled={settings.walletRechargeEnabled} onChange={v => setSettings({ ...settings, walletRechargeEnabled: v })} label="Wallet Recharge" desc="Enable wallet-based fee payment for centres" />
                <Toggle enabled={settings.multipleFeePlansEnabled} onChange={v => setSettings({ ...settings, multipleFeePlansEnabled: v })} label="Multiple Fee Plans" desc="Allow different fee structures per batch or category" />
                <Toggle enabled={settings.nextYearAutoUpdateEnabled} onChange={v => setSettings({ ...settings, nextYearAutoUpdateEnabled: v })} label="Next Year Auto-Update" desc="Automatically apply next-year fee schedules" />
              </div>
              <button onClick={saveSettings} disabled={savingSettings} className="flex items-center gap-2 bg-blue-900 text-white px-6 py-2.5 rounded-lg font-medium text-sm hover:bg-blue-800 disabled:opacity-60">
                {savingSettings ? <RefreshCw className="w-4 h-4 animate-spin" /> : null}
                {settingsSaved ? "Saved!" : "Save Settings"}
              </button>
            </div>
          )}

          {/* ── Categories Tab ───────────────────────────────── */}
          {tab === TAB.CATEGORIES && (
            <div className="space-y-5 max-w-3xl">
              {/* Add category */}
              <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5 space-y-3">
                <h2 className="font-semibold text-gray-900 flex items-center gap-2"><Tag className="w-4 h-4 text-blue-600" /> Add Category</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <label className={LABEL}>Category Name <span className="text-red-500">*</span></label>
                    <input value={catForm.name} onChange={e => setCatForm(f => ({ ...f, name: e.target.value }))} className={INPUT} placeholder="e.g. Computer Courses" />
                  </div>
                  <div>
                    <label className={LABEL}>Description</label>
                    <input value={catForm.description} onChange={e => setCatForm(f => ({ ...f, description: e.target.value }))} className={INPUT} />
                  </div>
                </div>
                <button onClick={addCategory} disabled={addingCat || !catForm.name} className="flex items-center gap-2 bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-800 disabled:opacity-60">
                  <PlusCircle className="w-4 h-4" /> Add Category
                </button>
              </div>

              {/* Add subcategory */}
              <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5 space-y-3">
                <h2 className="font-semibold text-gray-900 flex items-center gap-2"><Tag className="w-4 h-4 text-purple-600" /> Add Subcategory</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <label className={LABEL}>Parent Category <span className="text-red-500">*</span></label>
                    <select value={subForm.categoryId} onChange={e => setSubForm(f => ({ ...f, categoryId: e.target.value }))} className={INPUT}>
                      <option value="">Select category…</option>
                      {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className={LABEL}>Subcategory Name <span className="text-red-500">*</span></label>
                    <input value={subForm.name} onChange={e => setSubForm(f => ({ ...f, name: e.target.value }))} className={INPUT} placeholder="e.g. Basic Computing" />
                  </div>
                </div>
                <button onClick={addSubcategory} disabled={addingSub || !subForm.name || !subForm.categoryId} className="flex items-center gap-2 bg-purple-700 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-purple-800 disabled:opacity-60">
                  <PlusCircle className="w-4 h-4" /> Add Subcategory
                </button>
              </div>

              {/* Category tree */}
              <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
                <div className="px-5 py-4 border-b border-gray-100">
                  <h2 className="font-semibold text-gray-900">Category Tree</h2>
                </div>
                {categories.length === 0 ? (
                  <div className="p-8 text-center text-gray-400 text-sm">No categories yet.</div>
                ) : (
                  <div className="divide-y divide-gray-50">
                    {categories.map(cat => (
                      <div key={cat.id}>
                        <button
                          onClick={() => setExpanded(s => { const n = new Set(s); n.has(cat.id) ? n.delete(cat.id) : n.add(cat.id); return n; })}
                          className="w-full flex items-center gap-2 px-5 py-3 hover:bg-gray-50 text-left"
                        >
                          {expanded.has(cat.id) ? <ChevronDown className="w-4 h-4 text-gray-400" /> : <ChevronRight className="w-4 h-4 text-gray-400" />}
                          <Tag className="w-4 h-4 text-blue-500" />
                          <span className="font-medium text-gray-900 text-sm">{cat.name}</span>
                          <span className={`ml-auto text-xs px-2 py-0.5 rounded-full ${cat.isActive ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-500"}`}>{cat.isActive ? "Active" : "Inactive"}</span>
                        </button>
                        {expanded.has(cat.id) && cat.subcategories && (
                          <div className="pl-10 pb-2 space-y-1">
                            {cat.subcategories.length === 0 ? (
                              <p className="text-xs text-gray-400 px-3 py-1">No subcategories</p>
                            ) : cat.subcategories.map(sub => (
                              <div key={sub.id} className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm text-gray-700">
                                <div className="w-1.5 h-1.5 rounded-full bg-purple-400 flex-shrink-0" />
                                {sub.name}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ── Discounts Tab ────────────────────────────────── */}
          {tab === TAB.DISCOUNTS && (
            <div className="space-y-5 max-w-3xl">
              {/* Add discount */}
              <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5 space-y-3">
                <h2 className="font-semibold text-gray-900 flex items-center gap-2"><Percent className="w-4 h-4 text-green-600" /> Add Discount</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <label className={LABEL}>Discount Name <span className="text-red-500">*</span></label>
                    <input value={discForm.name} onChange={e => setDiscForm(f => ({ ...f, name: e.target.value }))} className={INPUT} placeholder="e.g. Early Bird 10%" />
                  </div>
                  <div>
                    <label className={LABEL}>Scope</label>
                    <select value={discForm.scope} onChange={e => setDiscForm(f => ({ ...f, scope: e.target.value }))} className={INPUT}>
                      {["GLOBAL", "CATEGORY", "SUBCATEGORY", "COURSE", "TIMELINE"].map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className={LABEL}>Type</label>
                    <select value={discForm.type} onChange={e => setDiscForm(f => ({ ...f, type: e.target.value }))} className={INPUT}>
                      <option value="FLAT">Flat (₹)</option>
                      <option value="PERCENTAGE">Percentage (%)</option>
                    </select>
                  </div>
                  <div>
                    <label className={LABEL}>Value <span className="text-red-500">*</span></label>
                    <input value={discForm.value} onChange={e => setDiscForm(f => ({ ...f, value: e.target.value }))} type="number" min="0" className={INPUT} placeholder={discForm.type === "FLAT" ? "e.g. 500" : "e.g. 10"} />
                  </div>
                </div>
                <button onClick={addDiscount} disabled={addingDisc || !discForm.name || !discForm.value} className="flex items-center gap-2 bg-green-700 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-green-800 disabled:opacity-60">
                  <PlusCircle className="w-4 h-4" /> Add Discount
                </button>
              </div>

              {/* Discounts list */}
              <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
                <div className="px-5 py-4 border-b border-gray-100">
                  <h2 className="font-semibold text-gray-900">Active Discounts</h2>
                </div>
                {discounts.length === 0 ? (
                  <div className="p-8 text-center text-gray-400 text-sm">No discounts configured.</div>
                ) : (
                  <table className="w-full text-sm">
                    <thead className="bg-gray-50 text-gray-500 text-xs uppercase">
                      <tr>
                        <th className="text-left px-5 py-3">Name</th>
                        <th className="text-left px-5 py-3">Scope</th>
                        <th className="text-left px-5 py-3">Type</th>
                        <th className="text-left px-5 py-3">Value</th>
                        <th className="text-left px-5 py-3">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                      {discounts.map(d => (
                        <tr key={d.id} className="hover:bg-gray-50">
                          <td className="px-5 py-3 font-medium text-gray-900">{d.name}</td>
                          <td className="px-5 py-3 text-gray-500">{d.scope}</td>
                          <td className="px-5 py-3 text-gray-500">{d.type}</td>
                          <td className="px-5 py-3 font-semibold text-green-700">{d.type === "FLAT" ? `₹${d.value.toLocaleString("en-IN")}` : `${d.value}%`}</td>
                          <td className="px-5 py-3">
                            <button onClick={() => toggleDiscount(d.id, d.isActive)} className={`px-2.5 py-1 rounded-full text-xs font-medium transition-colors ${d.isActive ? "bg-green-100 text-green-700 hover:bg-green-200" : "bg-gray-100 text-gray-500 hover:bg-gray-200"}`}>
                              {d.isActive ? "Active" : "Inactive"}
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
