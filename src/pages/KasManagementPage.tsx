import React, { useState, useEffect } from "react";
import { Plus, Wallet, Trash2, Calendar as CalendarIcon, Tag, AlignLeft, Download, ShieldCheck, Home as HomeIcon, Droplet, BookOpen, HeartPulse, ShieldAlert, HeartHandshake, FileText } from "lucide-react";
import { format } from "date-fns";
import { id as localeId } from "date-fns/locale";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "../lib/utils";
import { supabase } from "../lib/supabase";

// Exact 7 final final Categories
const CATEGORY_MAP = {
  "Kas Umum": { icon: Wallet, color: "text-blue-500", bg: "bg-blue-100", glow: "shadow-blue-500/20" },
  "Kas Perelek": { icon: HomeIcon, color: "text-sky-500", bg: "bg-sky-100", glow: "shadow-indigo-500/20" },
  "Kas Septitank": { icon: Droplet, color: "text-cyan-500", bg: "bg-cyan-100", glow: "shadow-cyan-500/20" },
  "Kas Pengajian": { icon: BookOpen, color: "text-indigo-500", bg: "bg-indigo-100", glow: "shadow-indigo-500/20" },
  "Kas Kematian": { icon: HeartPulse, color: "text-rose-500", bg: "bg-rose-100", glow: "shadow-rose-500/20" },
  "Kas Ronda": { icon: ShieldAlert, color: "text-amber-500", bg: "bg-amber-100", glow: "shadow-amber-500/20" },
  "Kas Unit Pelaksana Zakat": { icon: HeartHandshake, color: "text-sky-500", bg: "bg-teal-100", glow: "shadow-indigo-500/20" },
};

const CATEGORIES = Object.keys(CATEGORY_MAP);

export default function KasManagementPage() {
  const [transactions, setTransactions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAdding, setIsAdding] = useState(false);
  const [filterCategory, setFilterCategory] = useState<string>("Semua");
  const [filterType, setFilterType] = useState<string>("Semua");
  
  // Form State
  const [type, setType] = useState<"IN" | "OUT">("IN");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [desc, setDesc] = useState("");
  const [date, setDate] = useState(format(new Date(), "yyyy-MM-dd"));

  const fetchTransactions = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('transactions')
        .select('*')
        .order('date', { ascending: false });
        
      if (error) throw error;
      setTransactions(data || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTransactions();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount) return;

    try {
      const { error } = await supabase
        .from('transactions')
        .insert({
          type,
          amount: parseInt(amount.replace(/\D/g, ""), 10),
          category,
          description: desc || (type === "IN" && category === "Kas Perelek" ? "Setoran Perelek Warga" : ""),
          date
        });

      if (error) throw error;
        
      setIsAdding(false);
      setAmount("");
      setDesc("");
      fetchTransactions();
    } catch (e: any) {
      console.error(e);
      const errMsg = e.message || e.error_description || JSON.stringify(e);
      alert("Gagal menambahkan kas. Error: " + errMsg);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Hapus transaksi ini?")) return;
    try {
      const { error } = await supabase
        .from('transactions')
        .delete()
        .eq('id', id);
        
      if (error) throw error;
      fetchTransactions();
    } catch (e) {
      console.error(e);
    }
  };

  const formatRp = (value: number) => {
    return new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", minimumFractionDigits: 0 }).format(value);
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8 pb-20 md:pb-0 relative z-10">
      <header className="flex justify-between items-center glass/40 backdrop-blur-xl p-6 rounded-[32px] float-shadow border border-slate-200">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-gradient-to-br from-sky-400 to-indigo-400 rounded-2xl flex items-center justify-center shadow-lg shadow-indigo-500/30">
            <Wallet className="text-slate-700" size={24} />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold text-slate-700 tracking-tight">Catat Kas</h1>
            <p className="text-slate-500 text-sm font-medium">Sistem Pencatatan Keuangan Terpusat</p>
          </div>
        </div>
        <button 
          onClick={() => setIsAdding(!isAdding)}
          className="bg-sky-500 text-white hover:bg-indigo-500 p-3 rounded-2xl float-shadow hover:scale-105 active:scale-95 transition-all"
        >
          <Plus size={24} />
        </button>
      </header>

      <AnimatePresence>
        {isAdding && (
          <motion.div 
            initial={{ height: 0, opacity: 0, y: -20 }}
            animate={{ height: "auto", opacity: 1, y: 0 }}
            exit={{ height: 0, opacity: 0, y: -20 }}
            className="overflow-hidden"
          >
            <form onSubmit={handleSubmit} className="glass p-6 md:p-8 rounded-[32px] float-shadow border border-slate-200 space-y-6 mb-6">
              
              <div className="flex glass/50 p-1.5 rounded-2xl border border-slate-200">
                <button 
                  type="button"
                  onClick={() => setType("IN")}
                  className={cn("flex-1 py-3 text-sm font-bold rounded-xl transition-all active:scale-95", type === "IN" ? "glass text-indigo-500 shadow-md shadow-indigo-500/20 ring-1 ring-sky-500/30" : "text-slate-500 hover:text-slate-700 hover:glass/40")}
                >
                  Pemasukan
                </button>
                <button 
                  type="button"
                  onClick={() => setType("OUT")}
                  className={cn("flex-1 py-3 text-sm font-bold rounded-xl transition-all active:scale-95", type === "OUT" ? "glass text-red-500 shadow-md shadow-rose-500/20 ring-1 ring-rose-500/30" : "text-slate-500 hover:text-slate-700 hover:glass/40")}
                >
                  Pengeluaran
                </button>
              </div>

              <div className="space-y-4">
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-5 flex items-center pointer-events-none">
                    <span className="text-slate-500 font-bold group-focus-within:text-sky-500 transition-colors">Rp</span>
                  </div>
                  <input 
                    type="number" 
                    required
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="0"
                    className="w-full pl-14 pr-5 py-4 glass/60 border border-slate-200/60 rounded-2xl focus:border-sky-500 focus:ring-4 focus:ring-sky-500/10 text-xl font-black text-slate-700 placeholder:text-slate-700 transition-all font-mono"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="relative group">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                      <Tag size={20} className="text-slate-500 group-focus-within:text-sky-500 transition-colors" />
                    </div>
                    <select 
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className="w-full pl-12 pr-4 py-3.5 glass/60 border border-slate-200/60 rounded-2xl focus:border-sky-500 focus:ring-4 focus:ring-sky-500/10 text-slate-700 font-medium transition-all appearance-none"
                    >
                      {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>
                  <div className="relative group">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                      <CalendarIcon size={20} className="text-slate-500 group-focus-within:text-sky-500 transition-colors" />
                    </div>
                    <input 
                      type="date"
                      required
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      className="w-full pl-12 pr-4 py-3.5 glass/60 border border-slate-200/60 rounded-2xl focus:border-sky-500 focus:ring-4 focus:ring-sky-500/10 text-slate-700 font-medium transition-all"
                    />
                  </div>
                </div>

                 <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <FileText size={20} className="text-slate-500 group-focus-within:text-sky-500 transition-colors" />
                  </div>
                  <input 
                    type="text"
                    value={desc}
                    onChange={(e) => setDesc(e.target.value)}
                    placeholder={category === "Kas Perelek" && type === "IN" ? "Setoran Perelek Warga (Otomatis)" : "Keterangan (Opsional)"}
                    className="w-full pl-12 pr-4 py-3.5 glass/60 border border-slate-200/60 rounded-2xl focus:border-sky-500 focus:ring-4 focus:ring-sky-500/10 text-slate-700 font-medium transition-all"
                  />
                </div>
              </div>

              <div className="flex gap-3 pt-4">
                <button type="button" onClick={() => setIsAdding(false)} className="flex-1 py-4 glass/80 border border-white text-slate-500 font-bold hover:glass rounded-2xl shadow-sm transition-all active:scale-95 uppercase tracking-widest text-xs">Batal</button>
                <button type="submit" className="flex-[2] btn-premium flex items-center justify-center gap-2 active:scale-95">
                  <ShieldCheck size={20} /> Simpan Pencatatan
                </button>
              </div>

            </form>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 px-2">
          <h3 className="text-lg font-bold text-slate-700">Transaksi Terbaru</h3>
          <div className="flex items-center gap-2">
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="glass border border-slate-200 text-slate-600 text-xs font-bold rounded-xl px-3 py-2 outline-none focus:border-sky-500"
            >
              <option value="Semua">Semua Jenis</option>
              <option value="IN">Pemasukan</option>
              <option value="OUT">Pengeluaran</option>
            </select>
            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className="glass border border-slate-200 text-slate-600 text-xs font-bold rounded-xl px-3 py-2 outline-none focus:border-sky-500"
            >
              <option value="Semua">Semua Kategori</option>
              {CATEGORIES.map(cat => <option key={cat} value={cat}>{cat}</option>)}
            </select>
          </div>
        </div>
        
        {loading ? (
           <div className="h-64 glass rounded-[32px] animate-pulse"></div>
        ) : transactions.length > 0 ? (
          <div className="glass rounded-[32px] p-2 md:p-4 float-shadow border border-slate-200 flex flex-col space-y-2">
            {transactions
              .filter(trx => filterType === "Semua" || trx.type === filterType)
              .filter(trx => filterCategory === "Semua" || trx.category === filterCategory)
              .slice(0, 50)
              .map((trx) => {
              const catData = CATEGORY_MAP[trx.category as keyof typeof CATEGORY_MAP] || CATEGORY_MAP["Kas Umum"];
              const CatIcon = catData.icon;
              
              return (
                <div key={trx.id} className="flex items-center justify-between p-3 md:p-4 rounded-[24px] glass/40 hover:glass/80 border border-white/40 hover:border-white transition-all group hover:shadow-lg hover:shadow-slate-200/20">
                  <div className="flex items-center gap-3 overflow-hidden">
                    <div className={cn("w-10 h-10 md:w-12 md:h-12 flex-shrink-0 rounded-2xl flex items-center justify-center font-bold shadow-sm transition-transform group-hover:scale-110", catData.bg, catData.color, trx.type === 'IN' ? '' : 'grayscale opacity-75 backdrop-grayscale-0')}>
                      <CatIcon size={20} className="md:w-6 md:h-6" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-bold text-slate-700 truncate">
                        {trx.category}
                      </p>
                      <p className="text-[10px] md:text-[11px] text-slate-500 uppercase tracking-widest font-medium mt-0.5 w-full overflow-x-auto whitespace-nowrap [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                        {format(new Date(trx.date), "dd MMMM yyyy", { locale: localeId })} • {trx.description || "Tanpa keterangan"}
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-col items-end flex-shrink-0 ml-2">
                    <p className={`font-black text-sm md:text-base font-mono tracking-tight ${trx.type === 'IN' ? 'text-indigo-500' : 'text-slate-700'}`}>
                      {trx.type === 'IN' ? '+' : '-'} {formatRp(trx.amount)}
                    </p>
                    <button onClick={() => handleDelete(trx.id)} className="text-[10px] text-red-500 font-bold hover:bg-sky-500/10 px-2 py-1 rounded-lg opacity-100 md:opacity-0 -translate-x-0 md:-translate-x-2 md:group-hover:opacity-100 md:group-hover:translate-x-0 transition-all active:scale-95 uppercase tracking-widest mt-1">Hapus</button>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="glass p-12 rounded-[32px] text-center float-shadow border border-slate-200 flex flex-col items-center justify-center">
            <div className="w-16 h-16 glass rounded-2xl flex items-center justify-center shadow-lg shadow-slate-200 mb-4">
              <Wallet className="text-slate-500" size={32} />
            </div>
            <h3 className="text-xl font-bold text-slate-700 mb-2">Belum ada catatan</h3>
            <p className="text-slate-500">Mulai catat transaksi pertama warga. Riwayat akan muncul di sini.</p>
          </div>
        )}
      </div>
    </motion.div>
  );
}