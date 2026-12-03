"use client";

import DashboardLayout from "@/components/DashboardLayout";
import { LayoutDashboard, GraduationCap, Users, BookOpen, AlertCircle, IndianRupee, FileText, BarChart2, Settings } from "lucide-react";
import { useEffect, useState } from "react";

const NAV_ITEMS = [
  { href: "/center", label: "Dashboard", icon: LayoutDashboard },
  { href: "/center/admissions", label: "Admission Data", icon: GraduationCap },
  { href: "/center/students", label: "Student Records", icon: Users },
  { href: "/center/courses", label: "Courses & Fees", icon: BookOpen },
  { href: "/center/issues", label: "Issues / Support", icon: AlertCircle },
  { href: "/center/fees", label: "Fee Information", icon: IndianRupee },
  { href: "/center/documents", label: "Documents", icon: FileText },
  { href: "/center/reports", label: "Reports", icon: BarChart2 },
  { href: "/center/settings", label: "Settings", icon: Settings },
];

export default function CenterLayout({ children }: { children: React.ReactNode }) {
  const [userName, setUserName] = useState("Centre");

  useEffect(() => {
    const cookie = document.cookie.split(";").find(c => c.trim().startsWith("session="));
    if (cookie) {
      try {
        const val = cookie.substring(cookie.indexOf("=") + 1);
        const data = JSON.parse(atob(val));
        if (data.role !== "CENTER") window.location.href = "/";
        setUserName(data.name || "Centre");
      } catch {}
    } else {
      window.location.href = "/";
    }
  }, []);

  return (
    <DashboardLayout
      sidebarColor="bg-gradient-to-b from-amber-950 to-amber-900"
      title="Computer Centre Portal"
      roleLabel="Centre Administrator"
      userName={userName}
      navItems={NAV_ITEMS}
      notifications={2}
    >
      {children}
    </DashboardLayout>
  );
}
