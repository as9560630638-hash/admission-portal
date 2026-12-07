"use client";

import DashboardLayout from "@/components/DashboardLayout";
import {
  LayoutDashboard, IndianRupee, GraduationCap, BookOpen, FileText,
  Wallet, Building2, BarChart2, Settings, Users
} from "lucide-react";
import { useAuthUser } from "@/lib/useAuthUser";

const NAV_ITEMS = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/fees", label: "Fees Management", icon: IndianRupee },
  { href: "/admin/users", label: "User Management", icon: Users },
  { href: "/admin/centers", label: "Computer Centre Mgmt", icon: Building2 },
  { href: "/admin/wallet", label: "Wallet & Recharge", icon: Wallet },
  { href: "/admin/universities", label: "University Data", icon: GraduationCap },
  { href: "/admin/colleges", label: "College Data", icon: BookOpen },
  { href: "/admin/boards", label: "Board Data", icon: FileText },
  { href: "/admin/reports", label: "Reports", icon: BarChart2 },
  { href: "/admin/settings", label: "Settings", icon: Settings },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { userName } = useAuthUser("Admin", "ADMIN");

  return (
    <DashboardLayout
      sidebarColor="bg-gradient-to-b from-blue-950 to-blue-900"
      title="Admin Dashboard"
      roleLabel="System Administrator"
      userName={userName}
      navItems={NAV_ITEMS}
      notifications={3}
    >
      {children}
    </DashboardLayout>
  );
}
