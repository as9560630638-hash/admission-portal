"use client";

import DashboardLayout from "@/components/DashboardLayout";
import { LayoutDashboard, GraduationCap, IndianRupee, Settings, BookOpen } from "lucide-react";
import { useAuthUser } from "@/lib/useAuthUser";

const NAV_ITEMS = [
  { href: "/coordinator", label: "Dashboard", icon: LayoutDashboard },
  { href: "/coordinator/admissions", label: "Admissions", icon: GraduationCap },
  { href: "/coordinator/courses", label: "Courses", icon: BookOpen },
  { href: "/coordinator/commissions", label: "My Commission", icon: IndianRupee },
  { href: "/coordinator/settings", label: "Settings", icon: Settings },
];

export default function CoordinatorLayout({ children }: { children: React.ReactNode }) {
  const { userName } = useAuthUser("Coordinator", "COORDINATOR");

  return (
    <DashboardLayout
      sidebarColor="bg-gradient-to-b from-purple-950 to-purple-900"
      title="Coordinator Portal"
      roleLabel="Centre Coordinator"
      userName={userName}
      navItems={NAV_ITEMS}
      notifications={0}
    >
      {children}
    </DashboardLayout>
  );
}
