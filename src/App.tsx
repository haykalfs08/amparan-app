/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from "react";
import { BrowserRouter, Routes, Route, Link, useLocation } from "react-router-dom";
import { Home, List, PieChart, LogOut, BarChart3, Plus, Search, UserCog, HeartHandshake } from "lucide-react";
import { cn } from "./lib/utils";
import { supabase } from "./lib/supabase";

import DashboardPage from "./pages/DashboardPage";
import KasManagementPage from "./pages/KasManagementPage";
import TransparencyPage from "./pages/TransparencyPage";
import LoginPage from "./pages/LoginPage";
import RoleSelectionPage from "./pages/RoleSelectionPage";
import DashboardBendahara from "./pages/DashboardBendahara";
import StatistikKeuanganPage from "./pages/StatistikKeuanganPage";
import RiwayatTransaksiPage from "./pages/RiwayatTransaksiPage";

function MobileHeader({ role, onLogout, onChangeRole, user }: { role: string, onLogout: () => void, onChangeRole: () => void, user: any }) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="md:hidden glass px-4 py-3 sticky top-0 z-50 border-b border-white/600 shadow-sm flex items-center justify-between">
      <div className="flex items-center gap-2">
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-sky-400 to-indigo-400 flex items-center justify-center shadow-lg shadow-indigo-500/20 text-white font-bold">
          <HeartHandshake size={16} />
        </div>
        <div className="font-bold text-sm tracking-tight text-slate-700">AMPARAN</div>
      </div>

      <div className="relative">
        <button 
          onClick={() => setMenuOpen(!menuOpen)}
          className="w-8 h-8 rounded-lg bg-sky-100 border border-sky-200 text-sky-700 flex items-center justify-center font-bold shadow-inner text-sm active:scale-95 transition-all"
        >
          {user?.name?.charAt(0) || "U"}
        </button>

        {menuOpen && (
          <div className="absolute right-0 mt-2 w-48 glass rounded-2xl p-2 float-shadow border border-slate-200 z-50 flex flex-col gap-1">
            <div className="px-3 py-2 border-b border-slate-200/50 mb-1">
              <p className="text-xs font-bold text-slate-700 truncate">{user?.name}</p>
              <p className="text-[10px] text-indigo-500 font-bold uppercase tracking-wider">{role}</p>
            </div>
            <button 
              onClick={() => { setMenuOpen(false); onChangeRole(); }}
              className="flex items-center gap-3 px-3 py-2 rounded-xl text-slate-600 hover:glass/50 hover:text-sky-600 transition-all active:scale-95 text-xs font-medium w-full text-left"
            >
              <UserCog size={14} /> Ganti Peran
            </button>
            <button 
              onClick={() => { setMenuOpen(false); onLogout(); }}
              className="flex items-center gap-3 px-3 py-2 rounded-xl text-slate-600 hover:glass/50 hover:text-red-500 transition-all active:scale-95 text-xs font-medium w-full text-left"
            >
              <LogOut size={14} /> Keluar
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

function BottomNav({ role }: { role: string }) {
  const location = useLocation();
  
  const navItems = role === 'admin' ? [
    { path: "/", icon: Home, label: "Admin" },
    { path: "/riwayat", icon: List, label: "Riwayat" },
    { path: "/transparency", icon: PieChart, label: "Publik" },
    { path: "/statistik", icon: BarChart3, label: "Statistik" },
  ] : [
    { path: "/", icon: Home, label: "Beranda" },
    { path: "/riwayat", icon: Search, label: "Riwayat" },
    { path: "/kas", icon: Plus, label: "Catat", isMain: true },
  ];

  return (
    <div className="fixed bottom-0 left-0 right-0 glass border-t border-white/600 z-50 md:hidden pb-safe">
      <div className="flex justify-around items-center h-16 w-full max-w-md mx-auto px-2 relative">
        {navItems.map((item) => {
          const isActive = location.pathname === item.path;
          const Icon = item.icon;
          
          if (item.isMain) {
             return (
               <Link
                key={item.path}
                to={item.path}
                className="relative -mt-6 group active:scale-95 transition-transform"
              >
                <div className="w-14 h-14 bg-gradient-to-br from-sky-400 to-indigo-400 rounded-full flex items-center justify-center shadow-xl shadow-indigo-500/30 group-hover:scale-105 transition-transform border-4 border-[#F4F7F9]">
                  <Icon size={24} className="text-white" strokeWidth={2.5} />
                </div>
              </Link>
             )
          }

          return (
            <Link
              key={item.path}
              to={item.path}
              className={cn(
                "flex flex-col items-center justify-center w-16 h-full space-y-1 transition-all duration-300",
                isActive ? "text-indigo-500" : "text-slate-500 hover:text-slate-500"
              )}
            >
              <div className={cn(
                "w-8 h-8 flex items-center justify-center rounded-xl transition-all duration-300",
                isActive ? "bg-sky-50 text-indigo-500 shadow-sm" : "text-transparent"
              )}>
                {isActive ? <Icon size={18} strokeWidth={2.5} /> : <div className="text-slate-500 group-hover:text-slate-500"><Icon size={20} strokeWidth={2} /></div>}
              </div>
              <span className={cn("text-[10px] font-bold tracking-wider", isActive ? "opacity-100" : "opacity-100")}>
                {item.label}
              </span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}

function Sidebar({ role, onLogout, onChangeRole, user }: { role: string, onLogout: () => void, onChangeRole: () => void, user: any }) {
  const location = useLocation();
  
  const navItems = role === 'admin' ? [
    { path: "/", icon: Home, label: "Admin Dashboard" },
    { path: "/riwayat", icon: List, label: "Log Transaksi" },
    { path: "/transparency", icon: PieChart, label: "Transparansi Warga" },
    { path: "/statistik", icon: BarChart3, label: "Statistik Keuangan" },
  ] : [
    { path: "/", icon: Home, label: "Dashboard Bendahara" },
    { path: "/kas", icon: Plus, label: "Input Transaksi" },
    { path: "/riwayat", icon: List, label: "Riwayat Transaksi" },
  ];

  return (
    <div className="hidden md:flex flex-col w-[280px] glass h-screen sticky top-0 shadow-[4px_0_24px_rgba(0,0,0,0.02)] select-none border-r border-white/600 z-40">
      <div className="p-8 flex items-center gap-4">
        <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-sky-400 to-indigo-400 flex items-center justify-center shadow-lg shadow-indigo-500/20 text-white font-bold text-xl">
          <HeartHandshake size={24} />
        </div>
        <div>
          <div className="font-bold text-xl tracking-tight text-slate-700">AMPARAN</div>
          <div className="text-[10px] uppercase tracking-widest text-indigo-500 font-bold">{role === 'admin' ? "ADMINISTRATOR" : "BENDAHARA"}</div>
        </div>
      </div>
      
      <div className="flex-1 py-4 px-4 space-y-1">
        <h4 className="px-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-4">Menu Utama</h4>
        {navItems.map((item) => {
          const isActive = location.pathname === item.path;
          const Icon = item.icon;
          return (
            <Link
              key={item.path}
              to={item.path}
              className={cn(
                "flex items-center gap-3 px-4 py-3.5 rounded-2xl transition-all duration-300 relative active:scale-95",
                isActive 
                  ? "bg-sky-50/80 text-sky-700 font-bold inner-glow shadow-sm" 
                  : "text-slate-500 font-medium hover:glass/50 hover:text-slate-700"
              )}
            >
              {isActive && <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1.5 h-8 bg-sky-500 rounded-r-lg"></div>}
              <Icon size={20} strokeWidth={isActive ? 2.5 : 2} className={isActive ? "text-indigo-500" : "text-slate-500"} />
              <span className="text-sm">{item.label}</span>
            </Link>
          )
        })}
      </div>
      
      <div className="p-6 border-t border-slate-200/50">
        <button onClick={onChangeRole} className="w-full flex items-center justify-between p-3 mb-2 rounded-xl text-slate-500 hover:glass/50 transition-all active:scale-95 group">
          <div className="flex items-center gap-3 text-sm font-medium">
            <UserCog size={18} className="text-slate-500 group-hover:text-sky-500 transition-colors" />
            Ganti Peran
          </div>
        </button>

        <div className="flex items-center justify-between p-3 glass text-slate-700 rounded-2xl">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-sky-100 border border-sky-200 text-sky-700 flex items-center justify-center font-bold shadow-inner">
              {user?.name?.charAt(0) || "U"}
            </div>
            <div className="flex flex-col">
              <span className="text-sm font-bold truncate max-w-[100px]">{user?.name}</span>
              <span className="text-[10px] text-indigo-500 font-bold uppercase tracking-wider">{role}</span>
            </div>
          </div>
          <button onClick={onLogout} className="p-2 text-slate-500 hover:text-red-400 hover:bg-sky-50 rounded-xl transition-all active:scale-95 shrink-0">
             <LogOut size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const [user, setUser] = useState<any>(null);
  const [activeRole, setActiveRole] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkAuth = async () => {
      const storedUser = localStorage.getItem("user");
      if (!storedUser) {
        setLoading(false);
        return;
      }
      
      try {
        const parsedUser = JSON.parse(storedUser);
        setUser(parsedUser);
        // Restore role if saved
        const savedRole = localStorage.getItem("activeRole");
        if (savedRole) setActiveRole(savedRole);
      } catch (err) {
        console.error(err);
        localStorage.removeItem("user");
      } finally {
        setLoading(false);
      }
    };
    checkAuth();
  }, []);

  const handleLogout = async () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    localStorage.removeItem("activeRole");
    setUser(null);
    setActiveRole(null);
    try {
      await supabase.auth.signOut();
    } catch(e) {}
  };

  const handleSelectRole = (role: string) => {
    setActiveRole(role);
    localStorage.setItem("activeRole", role);
  };

  if (loading) return <div className="h-screen flex items-center justify-center bg-[#F4F7F9]"><div className="w-10 h-10 border-4 border-sky-500 border-t-transparent rounded-full animate-spin"></div></div>;

  if (!user) return <LoginPage onLogin={setUser} />;
  
  if (!activeRole) return <RoleSelectionPage onSelectRole={handleSelectRole} />;

  return (
    <BrowserRouter>
      <div className="flex flex-col md:flex-row min-h-screen">
        <MobileHeader role={activeRole} onLogout={handleLogout} onChangeRole={() => setActiveRole(null)} user={user} />
        <Sidebar role={activeRole} onLogout={handleLogout} onChangeRole={() => setActiveRole(null)} user={user} />
        
        <main className="flex-1 w-full p-4 md:p-8 pb-24 md:pb-8 relative z-10 overflow-y-auto">
          <div className="w-full max-w-7xl mx-auto h-full">
            <Routes>
              {activeRole === 'admin' ? (
                <>
                  <Route path="/" element={<DashboardPage />} />
                  <Route path="/transparency" element={<TransparencyPage />} />
                  <Route path="/riwayat" element={<RiwayatTransaksiPage role="admin" />} />
                  <Route path="/statistik" element={<StatistikKeuanganPage />} />
                  <Route path="*" element={<DashboardPage />} />
                </>
              ) : (
                <>
                  <Route path="/" element={<DashboardBendahara />} />
                  <Route path="/kas" element={<KasManagementPage />} />
                  <Route path="/riwayat" element={<RiwayatTransaksiPage role="bendahara" />} />
                  <Route path="*" element={<DashboardBendahara />} />
                </>
              )}
            </Routes>
          </div>
        </main>
        
        <BottomNav role={activeRole} />
      </div>
    </BrowserRouter>
  );
}
