import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ShieldCheck, Mail, Lock, HeartHandshake, ArrowRight, Eye, EyeOff } from "lucide-react";

import { supabase } from "../lib/supabase";

export default function LoginPage({ onLogin }: { onLogin: (user: any) => void }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      // 1. Mode View Only
      if (username === "amparan" && password === "warga123") {
        const user = { username: "amparan", name: "Warga Amparan", role: "viewer" };
        localStorage.setItem("user", JSON.stringify(user));
        onLogin(user);
        setLoading(false);
        return;
      }

      // 2. Supabase Auth (Otomatis konversi username ke email jika belum ada @)
      let emailToLogin = username.trim();
      if (!emailToLogin.includes("@")) {
         if (emailToLogin.toLowerCase() === "bendahara") emailToLogin = "bendaharaamparan@gmail.com";
         else if (emailToLogin.toLowerCase() === "admin") emailToLogin = "admin@amparan.com";
         else emailToLogin = `${emailToLogin}@gmail.com`; // Fallback
      }

      const { data, error: authError } = await supabase.auth.signInWithPassword({
        email: emailToLogin,
        password: password,
      });

      if (authError) {
        throw new Error(`Gagal login untuk ${emailToLogin}. Pastikan Email dan Password benar ("${authError.message}").`);
      }

      // Berhasil login melalui Supabase Auth
      const user = { 
        username: emailToLogin, 
        name: emailToLogin.split('@')[0].toUpperCase(),
        role: "admin",
        email: data.user?.email
      };
      
      localStorage.setItem("user", JSON.stringify(user));
      onLogin(user);
      
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-transparent relative overflow-hidden">
      {/* Dynamic Background Blurs */}
      <div className="absolute top-[-10%] left-[-10%] w-[50vw] h-[50vw] bg-sky-300/30 blur-[100px] rounded-full pointer-events-none"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[40vw] h-[40vw] bg-blue-300/20 blur-[100px] rounded-full pointer-events-none"></div>

      {/* Left Side: Branding / Illustration */}
      <div className="hidden md:flex md:w-5/12 lg:w-1/2 p-12 flex-col justify-between relative z-10 text-slate-700">
        <div className="relative z-10 flex items-center gap-3">
          <div className="w-12 h-12 glass rounded-2xl flex items-center justify-center float-shadow border border-slate-200">
             <HeartHandshake className="text-sky-500" size={28} />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-sky-600 to-teal-500">AMPARAN</h1>
            <p className="text-[10px] uppercase tracking-widest text-slate-500 font-bold">OS Keuangan Komunitas</p>
          </div>
        </div>

        <div className="relative z-10 max-w-md">
          <h2 className="text-4xl lg:text-5xl font-extrabold tracking-tight mb-6 leading-tight text-slate-700">
            Membangun Kepercayaan <br/>
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-sky-500 to-teal-400">Satu Rupiah</span> Pada Satu Waktu.
          </h2>
          <p className="text-slate-500 text-lg leading-relaxed">
            Sistem tata usaha keuangan kelas premium untuk lingkungan Anda. Transparan, aman, dan mudah digunakan.
          </p>
        </div>

        <div className="relative z-10 flex items-center gap-4 text-indigo-500 text-sm font-medium">
          <ShieldCheck size={20} />
          <span>Sistem Keuangan Modern Berkualitas Enterprise</span>
        </div>
      </div>

      {/* Right Side: Login Form */}
      <div className="flex-1 flex items-center justify-center p-6 md:p-12 relative z-10">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md glass p-8 md:p-10 rounded-[32px] float-shadow relative z-10"
        >
          <div className="md:hidden flex items-center gap-3 mb-8">
            <div className="w-10 h-10 glass rounded-xl flex items-center justify-center shadow-sm">
               <HeartHandshake className="text-sky-500" size={24} />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-slate-700">AMPARAN</h1>
            </div>
          </div>

          <div className="mb-8">
            <h2 className="text-2xl md:text-3xl font-extrabold text-slate-700 tracking-tight mb-2">Selamat Datang</h2>
            <p className="text-slate-500 text-sm">Masuk untuk mengakses sistem keuangan.</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-5">
            <AnimatePresence>
              {error && (
                <motion.div 
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="p-3 bg-red-900/30 text-red-500 text-sm font-bold rounded-xl border border-rose-500/30 text-center"
                >
                  {error}
                </motion.div>
              )}
            </AnimatePresence>

            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-widest pl-1">Email / Username</label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none group-focus-within:text-sky-500 transition-colors">
                  <Mail className="text-slate-500 group-focus-within:text-sky-500" size={18} />
                </div>
                <input 
                  type="text" 
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full pl-11 pr-4 py-3.5 glass/50 border border-slate-200/60 rounded-2xl focus:border-sky-500 focus:ring-4 focus:ring-sky-500/10 transition-all text-slate-700 font-medium"
                  placeholder="Masukkan email terdaftar"
                  required
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-widest pl-1">Password</label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none group-focus-within:text-sky-500 transition-colors">
                  <Lock className="text-slate-500 group-focus-within:text-sky-500" size={18} />
                </div>
                <input 
                  type={showPassword ? "text" : "password"} 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-11 pr-12 py-3.5 glass/50 border border-slate-200/60 rounded-2xl focus:border-sky-500 focus:ring-4 focus:ring-sky-500/10 transition-all text-slate-700 font-medium"
                  placeholder="••••••••"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-4 flex items-center text-slate-500 hover:text-sky-500 transition-colors focus:outline-none"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <button 
              type="submit"
              disabled={loading}
              className="w-full mt-4 btn-premium flex items-center justify-center gap-2 group relative overflow-hidden"
            >
              <div className="absolute inset-0 w-full h-full bg-gradient-to-r from-sky-500/0 via-sky-500/20 to-sky-500/0 -translate-x-full group-hover:animate-[shimmer_1.5s_infinite]"></div>
              {loading ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              ) : (
                <>Masuk Sistem <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" /></>
              )}
            </button>
          </form>
          
        </motion.div>
      </div>
    </div>
  );
}
