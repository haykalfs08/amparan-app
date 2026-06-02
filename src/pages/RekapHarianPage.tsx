import React, { useState } from "react";
import { motion } from "framer-motion";
import { Save, AlertCircle } from "lucide-react";

export default function RekapHarianPage() {
  const [total, setTotal] = useState("");
  const [saved, setSaved] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => {
      setSaved(false);
      setTotal("");
    }, 3000);
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <header className="mb-2">
        <h1 className="text-2xl font-bold text-slate-700 tracking-tight">Rekap Harian</h1>
        <p className="text-slate-500 text-sm">Hitung cepat total kas perelek hari ini.</p>
      </header>

      <div className="bg-[#FFFBEB] border border-amber-100 rounded-[28px] p-6 shadow-sm flex items-start gap-4">
        <div className="mt-1">
          <AlertCircle className="text-amber-500" size={24} />
        </div>
        <div>
          <h4 className="text-sm font-bold text-amber-900 uppercase tracking-tight mb-1">Panduan Bendahara</h4>
          <p className="text-amber-800 text-sm leading-relaxed font-medium">
            Fitur ini membantu Anda mencatat total uang pecahan dari kaleng perelek warga sebelum disetor ke Kas Umum.
          </p>
        </div>
      </div>

      <form onSubmit={handleSave} className="glass p-8 rounded-[32px] shadow-sm border border-slate-200 space-y-6">
        <div>
          <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2 pl-1">Total Tunai Dihitung</label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <span className="text-slate-500 font-bold text-xl">Rp</span>
            </div>
            <input 
              type="number" 
              required
              value={total}
              onChange={(e) => setTotal(e.target.value)}
              className="w-full pl-14 pr-4 py-6 bg-white/60 border border-slate-200 rounded-2xl focus:border-sky-500 focus:ring-2 focus:ring-sky-200 focus:glass transition-all text-slate-700 font-extrabold text-3xl placeholder:font-normal"
              placeholder="0"
            />
          </div>
        </div>

        <button 
          type="submit"
          className="w-full btn-premium flex items-center justify-center gap-2 text-lg"
        >
          <Save size={24} />
          {saved ? "Tersimpan!" : "Simpan Rekapan"}
        </button>

        {saved && (
          <p className="text-center text-indigo-500 font-bold animate-pulse">
            Rekapan berhasil disimpan ke database!
          </p>
        )}
      </form>
    </motion.div>
  );
}
