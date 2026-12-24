"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bell, ChevronDown, LogOut, Menu, X, GraduationCap, Search } from "lucide-react";

type NavItem = {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
};

type Props = {
  sidebarColor: string;
  title: string;
  roleLabel: string;
  userName: string;
  navItems: NavItem[];
  children: React.ReactNode;
  notifications?: number;
};

function Initials({ name }: { name: string }) {
  const parts = name.trim().split(" ");
  const init = (parts[0]?.[0] ?? "") + (parts[1]?.[0] ?? "");
  return <span className="text-sm font-bold text-white">{init.toUpperCase() || "AP"}</span>;
}

export default function DashboardLayout({
  sidebarColor, title, roleLabel, userName, navItems, children, notifications = 0,
}: Props) {
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [dateStr, setDateStr] = useState("");

  useEffect(() => {
    setDateStr(new Date().toLocaleDateString("en-IN", { weekday: "short", month: "short", day: "numeric" }));
  }, []);

  const handleLogout = async () => {
    try { await fetch("/api/auth/logout", { method: "POST", credentials: "include" }); }
    finally { window.location.replace("/"); }
  };

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="px-5 pt-6 pb-5">
        <div className="flex items-center gap-3">
          <div className="bg-white/15 backdrop-blur p-2 rounded-xl ring-1 ring-white/20">
            <GraduationCap className="text-white w-5 h-5" />
          </div>
          <div>
            <div className="text-white font-bold text-sm">Admission Portal</div>
            <div className="text-white/40 text-xs mt-0.5">{roleLabel}</div>
          </div>
        </div>
      </div>

      {/* Divider */}
      <div className="mx-4 h-px bg-white/10 mb-3" />

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto px-3 space-y-0.5 pb-4">
        {navItems.map((item) => {
          const isActive = pathname === item.href || (item.href !== "/" && pathname.startsWith(item.href + "/"));
          return (
            <Link key={item.href} href={item.href} onClick={() => setSidebarOpen(false)}
              className={`sidebar-nav-item ${isActive ? "active" : ""}`}>
              <item.icon className="w-4 h-4 flex-shrink-0" />
              <span className="truncate">{item.label}</span>
            </Link>
          );
        })}
      </nav>

      {/* User + logout */}
      <div className="px-3 pb-5 space-y-1">
        <div className="mx-1 h-px bg-white/10 mb-3" />
        <div className="flex items-center gap-3 px-3 py-2 rounded-xl bg-white/5 mb-1">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-violet-400 to-indigo-500 flex items-center justify-center flex-shrink-0">
            <Initials name={userName} />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-white text-xs font-semibold truncate">{userName}</p>
            <p className="text-white/40 text-[11px] truncate">{roleLabel}</p>
          </div>
        </div>
        <button onClick={handleLogout}
          className="sidebar-nav-item w-full text-red-400/80 hover:text-red-300 hover:bg-red-900/20">
          <LogOut className="w-4 h-4" /> Logout
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden">
      {/* Desktop Sidebar */}
      <aside className={`hidden lg:flex flex-col w-56 flex-shrink-0 ${sidebarColor}`}>
        <SidebarContent />
      </aside>

      {/* Mobile Sidebar */}
      {sidebarOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setSidebarOpen(false)} />
          <aside className={`relative flex flex-col w-60 ${sidebarColor} z-10`}>
            <div className="flex justify-end p-3">
              <button onClick={() => setSidebarOpen(false)} className="text-white/50 hover:text-white p-1.5 rounded-lg hover:bg-white/10">
                <X className="w-5 h-5" />
              </button>
            </div>
            <SidebarContent />
          </aside>
        </div>
      )}

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Header */}
        <header className="bg-white border-b border-gray-100 px-4 md:px-6 py-3 flex items-center justify-between flex-shrink-0">
          <div className="flex items-center gap-3">
            <button onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-1.5 rounded-xl hover:bg-gray-100 text-gray-500 transition-colors">
              <Menu className="w-5 h-5" />
            </button>
            <div>
              <h1 className="font-bold text-gray-900 text-sm md:text-base leading-tight">{title}</h1>
              <p className="text-xs text-gray-400">{dateStr}</p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            {/* Search hint — desktop only */}
            <button className="hidden md:flex items-center gap-2 px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-gray-400 text-xs hover:bg-gray-100 transition-colors mr-1">
              <Search className="w-3.5 h-3.5" /> Quick search…
            </button>

            {/* Bell */}
            <button className="relative p-2 rounded-xl hover:bg-gray-100 text-gray-500 transition-colors">
              <Bell className="w-5 h-5" />
              {notifications > 0 && (
                <span className="absolute top-1.5 right-1.5 bg-red-500 text-white text-[9px] rounded-full w-3.5 h-3.5 flex items-center justify-center font-bold leading-none">
                  {notifications}
                </span>
              )}
            </button>

            {/* Profile */}
            <div className="relative">
              <button onClick={() => setProfileOpen(!profileOpen)}
                className="flex items-center gap-2.5 pl-2 pr-3 py-1.5 rounded-xl hover:bg-gray-100 transition-colors">
                <div className="w-7 h-7 bg-gradient-to-br from-violet-500 to-indigo-600 rounded-full flex items-center justify-center">
                  <Initials name={userName} />
                </div>
                <span className="hidden md:block text-sm font-medium text-gray-700">{userName}</span>
                <ChevronDown className={`w-4 h-4 text-gray-400 hidden md:block transition-transform ${profileOpen ? "rotate-180" : ""}`} />
              </button>

              {profileOpen && (
                <>
                  <div className="fixed inset-0 z-10" onClick={() => setProfileOpen(false)} />
                  <div className="absolute right-0 top-full mt-2 bg-white rounded-2xl shadow-xl border border-gray-100 py-2 w-52 z-20">
                    <div className="px-4 py-3 border-b border-gray-50">
                      <div className="flex items-center gap-2.5">
                        <div className="w-9 h-9 bg-gradient-to-br from-violet-500 to-indigo-600 rounded-full flex items-center justify-center">
                          <Initials name={userName} />
                        </div>
                        <div>
                          <p className="font-semibold text-sm text-gray-900">{userName}</p>
                          <p className="text-xs text-gray-500">{roleLabel}</p>
                        </div>
                      </div>
                    </div>
                    <button onClick={handleLogout}
                      className="flex items-center gap-2 w-full px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 transition-colors mt-1">
                      <LogOut className="w-4 h-4" /> Sign out
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto p-4 md:p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
