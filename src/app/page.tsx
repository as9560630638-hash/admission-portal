"use client";

import { useEffect, useState } from "react";
import {
  GraduationCap, Shield, Zap, DollarSign, HeadphonesIcon,
  User, Users, Calculator, Building2,
  BookOpen, Phone, Mail, Menu, X, LogIn, ArrowRight,
  CheckCircle2, Star, TrendingUp
} from "lucide-react";

type LoginRole = "ADMIN" | "MANAGER" | "ACCOUNTANT" | "CENTER" | "COORDINATOR" | null;

const DEMO_CREDS: Record<string, { email: string; password: string }> = {
  ADMIN:       { email: "admin@admissionportal.in",       password: "Admin@123" },
  MANAGER:     { email: "manager@admissionportal.in",     password: "Manager@123" },
  ACCOUNTANT:  { email: "accountant@admissionportal.in",  password: "Accountant@123" },
  CENTER:      { email: "abc@computercentre.in",          password: "Center@123" },
  COORDINATOR: { email: "coord1@admissionportal.in",      password: "Coord@123" },
};

const ROLE_REDIRECT: Record<string, string> = {
  ADMIN: "/admin", MANAGER: "/manager", ACCOUNTANT: "/accountant",
  CENTER: "/center", COORDINATOR: "/coordinator",
};

const departments = [
  {
    role: "ADMIN", label: "Admin", sub: "Full system control", icon: Shield,
    gradient: "from-violet-500 to-indigo-600", glow: "shadow-violet-500/25",
  },
  {
    role: "MANAGER", label: "Manager", sub: "Admissions & centers", icon: Users,
    gradient: "from-blue-500 to-cyan-500", glow: "shadow-blue-500/25",
  },
  {
    role: "ACCOUNTANT", label: "Accountant", sub: "Fees & financials", icon: Calculator,
    gradient: "from-emerald-500 to-teal-600", glow: "shadow-emerald-500/25",
  },
  {
    role: "CENTER", label: "Centre", sub: "Student management", icon: Building2,
    gradient: "from-orange-500 to-amber-500", glow: "shadow-orange-500/25",
  },
  {
    role: "COORDINATOR", label: "Coordinator", sub: "Centre onboarding", icon: GraduationCap,
    gradient: "from-pink-500 to-rose-500", glow: "shadow-pink-500/25",
  },
];

export default function LandingPage() {
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [selectedRole, setSelectedRole] = useState<LoginRole>(null);
  const [email, setEmail]       = useState("");
  const [password, setPassword] = useState("");
  const [error, setError]       = useState("");
  const [loading, setLoading]   = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [activeSession, setActiveSession] = useState<{ name: string; role: string; redirectTo: string } | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("login") === "1") setShowLoginModal(true);
    fetch("/api/auth/me", { credentials: "include", cache: "no-store" })
      .then(r => r.ok ? r.json() : null)
      .then(d => { if (d?.authenticated) setActiveSession({ name: d.user.name, role: d.user.role, redirectTo: d.redirectTo || ROLE_REDIRECT[d.user.role] || "/" }); })
      .catch(() => {});
  }, []);

  const openLogin = (role?: LoginRole) => {
    setSelectedRole(role || null);
    setEmail(role ? DEMO_CREDS[role].email : "");
    setPassword(role ? DEMO_CREDS[role].password : "");
    setError("");
    setShowLoginModal(true);
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true); setError("");
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST", credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error || "Invalid credentials"); setLoading(false); return; }
      const form = document.createElement("form");
      form.method = "POST"; form.action = "/api/auth/login-form"; form.style.display = "none";
      [["email", email], ["password", password]].forEach(([n, v]) => {
        const inp = document.createElement("input"); inp.type = "hidden"; inp.name = n; inp.value = v; form.appendChild(inp);
      });
      document.body.appendChild(form); form.submit();
    } catch { setError("Network error. Please try again."); setLoading(false); }
  };

  return (
    <div className="min-h-screen bg-[#060d1f] text-white overflow-x-hidden">

      {/* Background blobs */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[-20%] left-[-10%] w-[600px] h-[600px] rounded-full bg-violet-600/20 blur-[120px] animate-pulse-glow" />
        <div className="absolute top-[30%] right-[-15%] w-[500px] h-[500px] rounded-full bg-blue-600/15 blur-[120px] animate-pulse-glow" style={{ animationDelay: '2s' }} />
        <div className="absolute bottom-[-10%] left-[30%] w-[400px] h-[400px] rounded-full bg-indigo-500/10 blur-[100px] animate-pulse-glow" style={{ animationDelay: '4s' }} />
        {/* Grid overlay */}
        <div className="absolute inset-0 opacity-[0.03]"
          style={{ backgroundImage: 'linear-gradient(rgba(255,255,255,.8) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.8) 1px, transparent 1px)', backgroundSize: '48px 48px' }} />
      </div>

      {/* Navbar */}
      <nav className="sticky top-0 z-40 border-b border-white/5 backdrop-blur-xl bg-[#060d1f]/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-3">
              <div className="bg-gradient-to-br from-violet-500 to-indigo-600 p-2 rounded-xl shadow-lg shadow-violet-500/30">
                <GraduationCap className="text-white w-5 h-5" />
              </div>
              <div>
                <span className="font-bold text-white text-base leading-tight">Admission Portal</span>
                <p className="text-xs text-white/40 leading-none">Smart Admission. Better Management.</p>
              </div>
            </div>

            <div className="hidden md:flex items-center gap-7 text-sm font-medium text-white/60">
              {["Home", "About", "Help"].map(item => (
                <a key={item} href={item === "Home" ? "#" : `#${item.toLowerCase()}`}
                  className="hover:text-white transition-colors">{item}</a>
              ))}
            </div>

            <div className="flex items-center gap-3">
              {activeSession && (
                <a href={activeSession.redirectTo}
                  className="hidden md:flex items-center gap-2 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 px-4 py-2 rounded-xl text-sm font-medium hover:bg-emerald-500/20 transition-all">
                  Dashboard ↗
                </a>
              )}
              <button onClick={() => openLogin()}
                className="hidden md:flex items-center gap-2 bg-gradient-to-r from-violet-600 to-indigo-600 text-white px-5 py-2 rounded-xl text-sm font-semibold hover:opacity-90 transition-all shadow-lg shadow-violet-500/25">
                <LogIn className="w-4 h-4" /> {activeSession ? "Switch" : "Login"}
              </button>
              <button className="md:hidden p-2 text-white/60 hover:text-white" onClick={() => setMobileMenu(!mobileMenu)}>
                {mobileMenu ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </div>
        {mobileMenu && (
          <div className="md:hidden border-t border-white/5 bg-[#060d1f] px-4 py-4 space-y-1">
            {["Home","About","Help"].map(item => (
              <a key={item} href="#" className="block py-2.5 px-3 rounded-lg text-sm text-white/70 hover:bg-white/5 hover:text-white">{item}</a>
            ))}
            <button onClick={() => { setMobileMenu(false); openLogin(); }}
              className="w-full mt-2 bg-gradient-to-r from-violet-600 to-indigo-600 text-white py-2.5 rounded-xl text-sm font-semibold">Login</button>
          </div>
        )}
      </nav>

      {/* Hero */}
      <section className="relative pt-28 pb-20 px-4">
        <div className="max-w-7xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 bg-violet-500/10 border border-violet-500/20 text-violet-300 px-4 py-1.5 rounded-full text-sm font-medium mb-8">
            <Star className="w-3.5 h-3.5 fill-current" /> Trusted by 500+ Institutions across India
          </div>

          <h1 className="text-5xl md:text-7xl font-black mb-6 leading-[1.05] tracking-tight">
            <span className="text-white">Smart</span>{" "}
            <span className="gradient-text">Admissions</span>
            <br />
            <span className="text-white/80">Made Simple</span>
          </h1>

          <p className="text-lg md:text-xl text-white/50 mb-10 max-w-2xl mx-auto leading-relaxed">
            A complete platform for universities, colleges and computer centres to manage admissions, fees, coordinators and documents — all in one place.
          </p>

          <div className="flex flex-wrap justify-center gap-4 mb-14">
            <button onClick={() => openLogin()}
              className="inline-flex items-center gap-2.5 bg-gradient-to-r from-violet-600 to-indigo-600 text-white px-8 py-4 rounded-2xl font-bold text-base hover:opacity-90 transition-all shadow-2xl shadow-violet-500/30 hover:-translate-y-0.5 hover:shadow-violet-500/40">
              Get Started <ArrowRight className="w-5 h-5" />
            </button>
            <a href="#about"
              className="inline-flex items-center gap-2 border border-white/15 text-white/70 px-8 py-4 rounded-2xl font-semibold text-base hover:bg-white/5 hover:text-white transition-all">
              See How It Works
            </a>
          </div>

          {/* Feature pills */}
          <div className="flex flex-wrap justify-center gap-3">
            {[
              { icon: Shield, text: "Role-Based Access" },
              { icon: Zap, text: "Real-Time Updates" },
              { icon: DollarSign, text: "Automated Fees" },
              { icon: TrendingUp, text: "Live Analytics" },
              { icon: HeadphonesIcon, text: "24/7 Support" },
            ].map(({ icon: Icon, text }) => (
              <div key={text} className="flex items-center gap-2 bg-white/5 border border-white/10 px-4 py-2 rounded-full text-sm text-white/70">
                <Icon className="w-3.5 h-3.5 text-violet-400" /> {text}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Department Cards */}
      <section id="about" className="py-20 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-14">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">Choose Your Dashboard</h2>
            <p className="text-white/50 text-lg">Each role gets a tailored workspace built for their workflow</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
            {departments.map(({ role, label, sub, icon: Icon, gradient, glow }) => (
              <button key={role} onClick={() => openLogin(role as LoginRole)}
                className={`group relative text-left glass-card rounded-2xl p-6 hover:shadow-xl ${glow} hover:-translate-y-1.5 transition-all duration-200 overflow-hidden`}>
                {/* Hover gradient wash */}
                <div className={`absolute inset-0 bg-gradient-to-br ${gradient} opacity-0 group-hover:opacity-10 transition-opacity`} />

                <div className={`relative inline-flex p-3 rounded-xl bg-gradient-to-br ${gradient} shadow-lg ${glow} mb-5`}>
                  <Icon className="text-white w-6 h-6" />
                </div>
                <h3 className="relative font-bold text-white text-base mb-1">{label}</h3>
                <p className="relative text-sm text-white/50 mb-4">{sub}</p>
                <div className="relative flex items-center gap-1 text-white/40 text-xs font-medium group-hover:text-white/70 transition-colors">
                  Login as {label} <ArrowRight className="w-3 h-3" />
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Stats Banner */}
      <section className="py-16 px-4 relative">
        <div className="max-w-5xl mx-auto">
          <div className="glass-card rounded-3xl p-10">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
              {[
                { n: "500+", l: "Institutions", icon: Building2 },
                { n: "50K+", l: "Students Enrolled", icon: Users },
                { n: "₹2.4Cr+", l: "Fees Processed", icon: DollarSign },
                { n: "99.9%", l: "System Uptime", icon: CheckCircle2 },
              ].map(({ n, l, icon: Icon }) => (
                <div key={l} className="space-y-2">
                  <Icon className="w-5 h-5 text-violet-400 mx-auto" />
                  <div className="text-3xl font-black gradient-text">{n}</div>
                  <div className="text-white/50 text-sm">{l}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer id="contact" className="border-t border-white/5 py-10 px-4 mt-10">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row justify-between items-center gap-5">
          <div className="flex items-center gap-3">
            <div className="bg-gradient-to-br from-violet-500 to-indigo-600 p-1.5 rounded-lg">
              <GraduationCap className="text-white w-4 h-4" />
            </div>
            <span className="text-white font-semibold">Admission Portal</span>
          </div>
          <div className="flex items-center gap-6 text-sm text-white/40">
            <a href="#" className="flex items-center gap-1.5 hover:text-white transition-colors"><Phone className="w-3.5 h-3.5" /> +91 9876543210</a>
            <a href="#" className="flex items-center gap-1.5 hover:text-white transition-colors"><Mail className="w-3.5 h-3.5" /> support@admissionportal.in</a>
          </div>
          <p className="text-xs text-white/30">&copy; 2026 Admission Portal. All rights reserved.</p>
        </div>
      </footer>

      {/* Login Modal */}
      {showLoginModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-md z-50 flex items-center justify-center p-4"
          onClick={e => { if (e.target === e.currentTarget) setShowLoginModal(false); }}>
          <div className="relative w-full max-w-md">
            {/* Modal glow */}
            <div className="absolute -inset-1 bg-gradient-to-r from-violet-500/30 to-indigo-500/30 rounded-3xl blur-xl" />

            <div className="relative bg-[#0d1526] border border-white/10 rounded-2xl shadow-2xl p-8">
              <button onClick={() => setShowLoginModal(false)}
                className="absolute top-4 right-4 text-white/30 hover:text-white/70 p-1 rounded-lg hover:bg-white/5 transition-all">
                <X className="w-5 h-5" />
              </button>

              <div className="text-center mb-7">
                <div className="inline-flex bg-gradient-to-br from-violet-500 to-indigo-600 p-3 rounded-2xl mb-4 shadow-lg shadow-violet-500/30">
                  <LogIn className="text-white w-6 h-6" />
                </div>
                <h2 className="text-2xl font-bold text-white">Welcome Back</h2>
                <p className="text-white/40 text-sm mt-1.5">Select a demo role or sign in with your credentials</p>
              </div>

              {/* Quick role picker */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mb-6">
                {departments.map(({ role, label, icon: Icon, gradient }) => (
                  <button key={role} type="button"
                    onClick={() => { setSelectedRole(role as LoginRole); setEmail(DEMO_CREDS[role].email); setPassword(DEMO_CREDS[role].password); setError(""); }}
                    className={`flex items-center gap-2 px-3 py-2.5 rounded-xl text-white text-xs font-semibold bg-gradient-to-r ${gradient} transition-all
                      ${selectedRole === role ? "ring-2 ring-offset-2 ring-offset-[#0d1526] ring-white/40 shadow-lg scale-[1.02]" : "opacity-70 hover:opacity-100"}`}>
                    <Icon className="w-3.5 h-3.5" /> {label}
                  </button>
                ))}
              </div>

              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-white/50 uppercase tracking-wider mb-1.5">Email</label>
                  <div className="relative">
                    <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
                    <input type="email" value={email} onChange={e => setEmail(e.target.value)}
                      className="w-full bg-white/5 border border-white/10 text-white placeholder-white/25 pl-10 pr-4 py-3 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-violet-500/50 focus:border-violet-500/50 transition-all"
                      placeholder="your@email.com" required />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-white/50 uppercase tracking-wider mb-1.5">Password</label>
                  <input type="password" value={password} onChange={e => setPassword(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 text-white placeholder-white/25 px-4 py-3 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-violet-500/50 focus:border-violet-500/50 transition-all"
                    placeholder="••••••••" required />
                </div>

                {error && (
                  <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-sm px-4 py-3 rounded-xl">
                    {error}
                  </div>
                )}

                <button type="submit" disabled={loading}
                  className="w-full bg-gradient-to-r from-violet-600 to-indigo-600 text-white py-3.5 rounded-xl font-bold text-sm hover:opacity-90 disabled:opacity-50 transition-all shadow-lg shadow-violet-500/25 flex items-center justify-center gap-2">
                  {loading
                    ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    : <><BookOpen className="w-4 h-4" /> Sign In</>}
                </button>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
