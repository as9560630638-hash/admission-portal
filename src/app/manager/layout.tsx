"use client";

import DashboardLayout from "@/components/DashboardLayout";
import { LayoutDashboard, PlusCircle, CheckSquare, FileSearch, List, BarChart2, Settings } from "lucide-react";
import { useAuthUser } from "@/lib/useAuthUser";

const NAV_ITEMS = [
  { href: "/manager", label: "Dashboard", icon: LayoutDashboard },
  { href: "/manager/new-admission", label: "New Admissions", icon: PlusCircle },
  { href: "/manager/approval-queue", label: "Approval Queue", icon: CheckSquare },
  { href: "/manager/documents", label: "Document Submission", icon: FileSearch },
  { href: "/manager/all-forms", label: "All Forms", icon: List },
  { href: "/manager/reports", label: "Reports", icon: BarChart2 },
  { href: "/manager/settings", label: "Settings", icon: Settings },
];

export default function ManagerLayout({ children }: { children: React.ReactNode }) {
  const { userName } = useAuthUser("Manager", "MANAGER");

  return (
    <DashboardLayout
      sidebarColor="bg-gradient-to-b from-teal-900 to-teal-800"
      title="Manager Dashboard"
      roleLabel="Admission Manager"
      userName={userName}
      navItems={NAV_ITEMS}
      notifications={2}
    >
      {children}
    </DashboardLayout>
  );
}
