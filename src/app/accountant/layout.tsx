"use client";

import DashboardLayout from "@/components/DashboardLayout";
import { LayoutDashboard, Users, FileText, IndianRupee, CalendarDays, CalendarCheck, BarChart2, Settings } from "lucide-react";
import { useEffect, useState } from "react";

const NAV_ITEMS = [
  { href: "/accountant", label: "Dashboard", icon: LayoutDashboard },
  { href: "/accountant/students", label: "Centre Student Data", icon: Users },
  { href: "/accountant/fee-reports", label: "Fee Reports", icon: IndianRupee },
  { href: "/accountant/semester", label: "Semester Tracking", icon: CalendarDays },
  { href: "/accountant/next-year", label: "Next Year Fees", icon: CalendarCheck },
  { href: "/accountant/financial", label: "Financial Reports", icon: BarChart2 },
  { href: "/accountant/settings", label: "Settings", icon: Settings },
];

export default function AccountantLayout({ children }: { children: React.ReactNode }) {
  const [userName, setUserName] = useState("Accountant");

  useEffect(() => {
    const cookie = document.cookie.split(";").find(c => c.trim().startsWith("session="));
    if (cookie) {
      try {
        const val = cookie.substring(cookie.indexOf("=") + 1);
        const data = JSON.parse(atob(val));
        if (data.role !== "ACCOUNTANT") window.location.href = "/";
        setUserName(data.name || "Accountant");
      } catch {}
    } else {
      window.location.href = "/";
    }
  }, []);

  return (
    <DashboardLayout
      sidebarColor="bg-gradient-to-b from-indigo-950 to-indigo-900"
      title="Accountant Dashboard"
      roleLabel="Fee & Finance Accountant"
      userName={userName}
      navItems={NAV_ITEMS}
      notifications={1}
    >
      {children}
    </DashboardLayout>
  );
}
