"use client";

import { useEffect, useState } from "react";
import { User, Mail, Phone, Building2 } from "lucide-react";

type CenterInfo = { id: string; name: string; code: string; city: string; state: string; status: string };
type Profile = {
  name: string;
  email: string;
  role: string;
  center: { name: string; code: string; city: string; state: string; phone: string } | null;
  centers: CenterInfo[];
};

export default function CoordinatorSettingsPage() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/auth/me", { credentials: "include", cache: "no-store" })
      .then((r) => r.json())
      .then(async (resp) => {
        // /api/auth/me returns { authenticated, user: { id, name, email, role }, redirectTo }
        const user = resp?.user;
        if (!user?.id) return;
        const cr = await fetch("/api/coordinator/dashboard", { credentials: "include", cache: "no-store" });
        const data = await cr.json();
        setProfile({
          name: user.name,
          email: user.email,
          role: user.role,
          center: data?.center ?? null,
          centers: data?.centers ?? [],
        });
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <div className="flex items-center justify-center h-64"><div className="w-8 h-8 border-4 border-purple-600 border-t-transparent rounded-full animate-spin" /></div>;
  }

  return (
    <div className="space-y-5 max-w-2xl">
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-100">
          <h2 className="font-semibold text-gray-900">Account Profile</h2>
          <p className="text-xs text-gray-500 mt-0.5">Your coordinator account details (read-only — contact Admin to update)</p>
        </div>
        <div className="p-5 space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-purple-100 rounded-lg flex items-center justify-center">
              <User className="w-4 h-4 text-purple-600" />
            </div>
            <div>
              <p className="text-xs text-gray-500">Full Name</p>
              <p className="font-medium text-gray-900">{profile?.name ?? "—"}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-blue-100 rounded-lg flex items-center justify-center">
              <Mail className="w-4 h-4 text-blue-600" />
            </div>
            <div>
              <p className="text-xs text-gray-500">Email</p>
              <p className="font-medium text-gray-900">{profile?.email ?? "—"}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-green-100 rounded-lg flex items-center justify-center">
              <span className="text-xs font-bold text-green-700">ID</span>
            </div>
            <div>
              <p className="text-xs text-gray-500">Role</p>
              <p className="font-medium text-gray-900">{profile?.role ?? "—"}</p>
            </div>
          </div>
        </div>
      </div>

      {profile?.centers && profile.centers.length > 0 ? (
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-100">
            <h2 className="font-semibold text-gray-900">Assigned Centres</h2>
            <p className="text-xs text-gray-500 mt-0.5">{profile.centers.length} centre{profile.centers.length > 1 ? "s" : ""} assigned</p>
          </div>
          <div className="divide-y divide-gray-50">
            {profile.centers.map((c) => (
              <div key={c.id} className="p-5 flex items-start gap-3">
                <div className="w-9 h-9 bg-purple-100 rounded-lg flex items-center justify-center shrink-0">
                  <Building2 className="w-4 h-4 text-purple-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-gray-900">{c.name}</p>
                  <div className="grid grid-cols-2 gap-x-4 gap-y-0.5 mt-1 text-xs text-gray-500">
                    <span>Code: <span className="font-medium text-gray-700">{c.code}</span></span>
                    <span>City: <span className="font-medium text-gray-700">{c.city}</span></span>
                    <span>State: <span className="font-medium text-gray-700">{c.state}</span></span>
                    <span className={`font-medium ${c.status === "ACTIVE" ? "text-green-600" : "text-amber-600"}`}>{c.status}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-amber-800 text-sm">
          No centre has been assigned to your account yet. Contact Admin to get assigned.
        </div>
      )}
    </div>
  );
}
