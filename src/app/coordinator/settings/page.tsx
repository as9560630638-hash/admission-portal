"use client";

import { useEffect, useState } from "react";
import { User, Mail, Phone, Building2 } from "lucide-react";

type Profile = {
  name: string;
  email: string;
  role: string;
  center: { name: string; code: string; city: string; state: string; phone: string } | null;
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

      {profile?.center ? (
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-100">
            <h2 className="font-semibold text-gray-900">Assigned Centre</h2>
          </div>
          <div className="p-5 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 bg-purple-100 rounded-lg flex items-center justify-center">
                <Building2 className="w-4 h-4 text-purple-600" />
              </div>
              <div>
                <p className="text-xs text-gray-500">Centre Name</p>
                <p className="font-medium text-gray-900">{profile.center.name}</p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div><span className="text-gray-500">Code:</span> <span className="font-medium">{profile.center.code}</span></div>
              <div><span className="text-gray-500">City:</span> <span className="font-medium">{profile.center.city}</span></div>
              <div><span className="text-gray-500">State:</span> <span className="font-medium">{profile.center.state}</span></div>
              <div className="flex items-center gap-1">
                <Phone className="w-3 h-3 text-gray-400" />
                <span className="font-medium">{profile.center.phone}</span>
              </div>
            </div>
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
