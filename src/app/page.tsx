"use client";

import { useEffect, useState } from "react";
import {
  GraduationCap, Shield, Zap, DollarSign, HeadphonesIcon,
  ChevronDown, User, Users, Calculator, Building2,
  BookOpen, Phone, Mail, Menu, X, LogIn
} from "lucide-react";

type LoginRole = "ADMIN" | "MANAGER" | "ACCOUNTANT" | "CENTER" | "COORDINATOR" | null;

const DEMO_CREDS: Record<string, { email: string; password: string }> = {
  ADMIN: { email: "admin@admissionportal.in", password: "Admin@123" },
  MANAGER: { email: "manager@admissionportal.in", password: "Manager@123" },
  ACCOUNTANT: { email: "accountant@admissionportal.in", password: "Accountant@123" },
  CENTER: { email: "abc@computercentre.in", password: "Center@123" },
  COORDINATOR: { email: "coord1@admissionportal.in", password: "Coord@123" },
};

const ROLE_REDIRECT: Record<string, string> = {
  ADMIN: "/admin",
  MANAGER: "/manager",
  ACCOUNTANT: "/accountant",
  CENTER: "/center",
  COORDINATOR: "/coordinator",
};

export default function LandingPage() {
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [selectedRole, setSelectedRole] = useState<LoginRole>(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [redirectFrom, setRedirectFrom] = useState<string | null>(null);
  const [activeSession, setActiveSession] = useState<{ name: string; role: string; redirectTo: string } | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("login") === "1") {
      setShowLoginModal(true);
    }
    const from = params.get("from");
    if (from && from.startsWith("/") && !from.startsWith("//")) {
      setRedirectFrom(from);
    }

    fetch("/api/auth/me", { credentials: "include", cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.authenticated && data.user) {
          setActiveSession({
            name: data.user.name,
            role: data.user.role,
            redirectTo: data.redirectTo || ROLE_REDIRECT[data.user.role] || "/",
          });
        }
      })
      .catch(() => {});
  }, []);

  const openLogin = (role?: LoginRole) => {
    setSelectedRole(role || null);
    setEmail(role ? DEMO_CREDS[role].email : "");
    setPassword(role ? DEMO_CREDS[role].password : "");
    setError("");
    setShowLoginModal(true);
  };

  const handleDemoLogin = (role: string) => {
    setSelectedRole(role as LoginRole);
    setEmail(DEMO_CREDS[role].email);
    setPassword(DEMO_CREDS[role].password);
    setError("");
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      // Phase 1: validate credentials via fetch to show inline errors
      const res = await fetch("/api/auth/login", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Invalid email or password");
        setLoading(false);
        return;
      }

      // Phase 2: commit session via native form POST — atomically sets cookie + follows
      // server-side 303 redirect. This is the only approach that works reliably on
      // iOS Safari, where fetch Set-Cookie may not be committed before the next navigation.
      const form = document.createElement("form");
      form.method = "POST";
      form.action = "/api/auth/login-form";
      form.style.display = "none";
      const addHidden = (name: string, value: string) => {
        const inp = document.createElement("input");
        inp.type = "hidden"; inp.name = name; inp.value = value;
        form.appendChild(inp);
      };
      addHidden("email", email);
      addHidden("password", password);
      document.body.appendChild(form);
      form.submit();
    } catch {
      setError("Network error. Please try again.");
      setLoading(false);
    }
  };

  const departments = [
    { role: "ADMIN", label: "Admin", sub: "Manage System", icon: Shield, color: "from-blue-900 to-blue-700" },
    { role: "MANAGER", label: "Manager", sub: "Handle Admissions", icon: Users, color: "from-teal-800 to-teal-600" },
    { role: "ACCOUNTANT", label: "Accountant", sub: "Track & Reconcile", icon: Calculator, color: "from-indigo-900 to-indigo-700" },
    { role: "CENTER", label: "Computer Centre", sub: "Serve Your Students", icon: Building2, color: "from-amber-900 to-amber-700" },
    { role: "COORDINATOR", label: "Coordinator", sub: "Centre Onboarding", icon: GraduationCap, color: "from-purple-900 to-purple-700" },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      {/* Navbar */}
      <nav className="bg-white shadow-sm border-b border-gray-100 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-3">
              <div className="bg-blue-900 p-2 rounded-lg">
                <GraduationCap className="text-white w-5 h-5" />
              </div>
              <div>
                <span className="font-bold text-blue-900 text-lg leading-tight">Admission Portal</span>
                <p className="text-xs text-gray-500 leading-none">Smart Admission. Better Management.</p>
              </div>
            </div>

            <div className="hidden md:flex items-center gap-6 text-sm font-medium text-gray-600">
              <a href="#" className="hover:text-blue-900 transition-colors">Home</a>
              <a href="#about" className="hover:text-blue-900 transition-colors">About</a>
              <div className="relative group">
                <button className="flex items-center gap-1 hover:text-blue-900 transition-colors">
                  Departments <ChevronDown className="w-4 h-4" />
                </button>
                <div className="absolute top-full left-0 mt-2 w-48 bg-white shadow-lg rounded-lg border border-gray-100 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none group-hover:pointer-events-auto">
                  {departments.map((d) => (
                    <button
                      key={d.role}
                      onClick={() => openLogin(d.role as LoginRole)}
                      className="flex items-center gap-2 w-full px-4 py-2.5 text-left text-sm hover:bg-gray-50"
                    >
                      <d.icon className="w-4 h-4 text-gray-500" />
                      {d.label}
                    </button>
                  ))}
                </div>
              </div>
              <a href="#help" className="hover:text-blue-900 transition-colors">Help</a>
              <a href="#contact" className="hover:text-blue-900 transition-colors">Contact</a>
            </div>

            <div className="flex items-center gap-3">
              {activeSession && (
                <a
                  href={activeSession.redirectTo}
                  className="hidden md:flex items-center gap-2 bg-emerald-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-emerald-700 transition-colors"
                >
                  Dashboard ({activeSession.role})
                </a>
              )}
              <button
                type="button"
                onClick={() => openLogin()}
                className="hidden md:flex items-center gap-2 bg-blue-900 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-800 transition-colors"
              >
                <LogIn className="w-4 h-4" /> {activeSession ? "Switch Account" : "Login"}
              </button>
              <button type="button" className="md:hidden p-2" onClick={() => setMobileMenu(!mobileMenu)}>
                {mobileMenu ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </div>
        {mobileMenu && (
          <div className="md:hidden border-t border-gray-100 bg-white px-4 py-3 space-y-2">
            {["Home", "About", "Help", "Contact"].map(item => (
              <a key={item} href="#" className="block py-2 text-sm text-gray-700 hover:text-blue-900">{item}</a>
            ))}
            <button onClick={() => { setMobileMenu(false); openLogin(); }} className="w-full mt-2 bg-blue-900 text-white py-2 rounded-lg text-sm font-medium">
              Login
            </button>
          </div>
        )}
      </nav>

      {/* Hero Section */}
      <section className="pt-20 pb-32 px-4 relative overflow-hidden">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-24 -right-24 w-96 h-96 bg-blue-200 rounded-full opacity-20 blur-3xl" />
          <div className="absolute -bottom-24 -left-24 w-80 h-80 bg-indigo-200 rounded-full opacity-20 blur-3xl" />
        </div>

        <div className="max-w-7xl mx-auto relative">
          <div className="max-w-3xl mx-auto text-center mb-16">
            <div className="inline-flex items-center gap-2 bg-blue-100 text-blue-800 px-4 py-1.5 rounded-full text-sm font-medium mb-6">
              <Zap className="w-4 h-4" /> Trusted by 500+ Institutions
            </div>
            <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mb-6 leading-tight">
              Admission <span className="text-blue-900">Portal</span>
            </h1>
            <p className="text-xl text-gray-500 mb-8 leading-relaxed">
              A Complete Admission & Management System for Universities, Colleges and Computer Centres
            </p>

            <div className="flex flex-wrap justify-center gap-3 mb-10">
              {[
                { icon: Shield, text: "Secure & Reliable" },
                { icon: Zap, text: "Real-Time Updates" },
                { icon: DollarSign, text: "Automated Fee System" },
                { icon: HeadphonesIcon, text: "24/7 Support" },
              ].map(({ icon: Icon, text }) => (
                <div key={text} className="flex items-center gap-2 bg-white px-4 py-2 rounded-full shadow-sm border border-gray-100 text-sm font-medium text-gray-700">
                  <Icon className="w-4 h-4 text-blue-700" /> {text}
                </div>
              ))}
            </div>

            <button
              onClick={() => openLogin()}
              className="inline-flex items-center gap-2 bg-blue-900 text-white px-8 py-4 rounded-xl font-semibold text-lg hover:bg-blue-800 transition-all shadow-lg shadow-blue-200 hover:shadow-xl hover:shadow-blue-200 hover:-translate-y-0.5"
            >
              Login to Continue <span className="text-blue-300">→</span>
            </button>
          </div>

          {/* Department Cards */}
          <div id="about" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 max-w-5xl mx-auto">
            {departments.map(({ role, label, sub, icon: Icon, color }) => (
              <button
                key={role}
                onClick={() => openLogin(role as LoginRole)}
                className="group text-left bg-white rounded-2xl p-6 shadow-sm border border-gray-100 hover:shadow-md hover:-translate-y-1 transition-all"
              >
                <div className={`inline-flex p-3 rounded-xl bg-gradient-to-br ${color} mb-4`}>
                  <Icon className="text-white w-6 h-6" />
                </div>
                <h3 className="font-bold text-gray-900 mb-1">{label}</h3>
                <p className="text-sm text-gray-500">{sub}</p>
                <div className="mt-4 text-blue-900 text-xs font-medium group-hover:underline">
                  Login as {label} →
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="bg-blue-900 py-12 px-4">
        <div className="max-w-5xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8 text-center text-white">
          {[
            { n: "500+", l: "Institutions" },
            { n: "50,000+", l: "Students" },
            { n: "₹2.4 Cr+", l: "Fees Managed" },
            { n: "99.9%", l: "Uptime" },
          ].map(({ n, l }) => (
            <div key={l}>
              <div className="text-3xl font-bold">{n}</div>
              <div className="text-blue-200 text-sm mt-1">{l}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer id="contact" className="bg-gray-900 text-gray-400 py-10 px-4">
        <div className="max-w-5xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-2">
            <GraduationCap className="text-blue-400 w-5 h-5" />
            <span className="text-white font-semibold">Admission Portal</span>
          </div>
          <div className="flex items-center gap-6 text-sm">
            <a href="#" className="flex items-center gap-1 hover:text-white transition-colors"><Phone className="w-4 h-4" /> +91 9876543210</a>
            <a href="#" className="flex items-center gap-1 hover:text-white transition-colors"><Mail className="w-4 h-4" /> support@admissionportal.in</a>
          </div>
          <p className="text-xs">&copy; 2026 Admission Portal. All rights reserved.</p>
        </div>
      </footer>

      {/* Login Modal */}
      {showLoginModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={(e) => { if (e.target === e.currentTarget) setShowLoginModal(false); }}>
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-8 relative">
            <button onClick={() => setShowLoginModal(false)} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600">
              <X className="w-5 h-5" />
            </button>

            <div className="text-center mb-6">
              <div className="inline-flex bg-blue-900 p-3 rounded-xl mb-3">
                <LogIn className="text-white w-6 h-6" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900">Login to Your Department</h2>
              <p className="text-gray-500 text-sm mt-1">Select a demo role or enter your credentials</p>
            </div>

            {/* Quick Demo Buttons */}
            <div className="grid grid-cols-2 gap-2 mb-6">
              {departments.map(({ role, label, icon: Icon, color }) => (
                <button
                  key={role}
                  type="button"
                  onClick={() => handleDemoLogin(role)}
                  className={`flex items-center gap-2 px-3 py-2.5 rounded-lg text-white text-sm font-medium bg-gradient-to-r ${color} ${selectedRole === role ? "ring-2 ring-offset-1 ring-blue-500" : ""} hover:opacity-90 transition-all`}
                >
                  <Icon className="w-4 h-4" /> {label}
                </button>
              ))}
            </div>

            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-9 pr-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="your@email.com"
                    required
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="••••••••"
                  required
                />
              </div>
              {error && (
                <div className="bg-red-50 text-red-600 text-sm px-4 py-2.5 rounded-lg border border-red-100">
                  {error}
                </div>
              )}
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-blue-900 text-white py-3 rounded-lg font-semibold hover:bg-blue-800 disabled:opacity-60 transition-colors flex items-center justify-center gap-2"
              >
                {loading ? (
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <>
                    <BookOpen className="w-4 h-4" /> Sign In
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
