import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Plus, ArrowUpRight, ArrowDownRight, TrendingUp } from "lucide-react";
import { motion } from "framer-motion";
import { supabase } from "../lib/supabase";

const formatRp = (amount: number) => {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(amount);
};

export default function DashboardBendahara() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [showFullBalance, setShowFullBalance] = useState(false);
  const [showFullIn, setShowFullIn] = useState(false);
  const [showFullOut, setShowFullOut] = useState(false);

  useEffect(() => {
    async function fetchData() {
      try {
        const { data: transactions, error } = await supabase
          .from('transactions')
          .select('*')
          .order('date', { ascending: false });

        if (error) throw error;
        
        let totalIn = 0;
        let totalOut = 0;

        (transactions || []).forEach(t => {
          if (t.type === 'IN') {
            totalIn += t.amount;
          } else if (t.type === 'OUT') {
            totalOut += t.amount;
          }
        });

        setData({
          totalBalance: totalIn - totalOut,
          totalIn,
          totalOut,
          recentTransactions: (transactions || []).slice(0, 5)
        });
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  if (loading) {
    return <div className="h-64 flex items-center justify-center"><div className="w-10 h-10 border-4 border-sky-500 border-t-transparent rounded-full animate-spin"></div></div>;
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6 relative z-10">
      <header className="mb-2">
        <h1 className="text-2xl font-bold text-slate-700 tracking-tight">Halo, Bendahara</h1>
        <p className="text-slate-500 text-sm font-medium">Selamat bertugas mengelola kas warga.</p>
      </header>

      {/* Main Balance Card - Thumb friendly */}
      <div className="bg-gradient-to-br from-sky-400 to-indigo-400 rounded-[32px] p-6 md:p-10 text-white shadow-2xl shadow-indigo-900/20 relative overflow-hidden float-shadow">
        <div className="absolute top-0 right-0 w-64 h-64 glass/10 rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none"></div>
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-sky-900/20 rounded-full blur-3xl pointer-events-none"></div>
        <div className="relative z-10 text-center w-full max-w-full">
          <p className="text-sky-100 text-xs font-bold uppercase tracking-widest mb-2">Total Kas Saat Ini</p>
          <h2 
            className={`text-4xl sm:text-5xl md:text-6xl font-black tracking-tighter mb-8 drop-shadow-md w-full px-2 transition-all ${showFullBalance ? 'break-all' : 'truncate'}`} 
            title={formatRp(data?.totalBalance || 0)}
            onPointerDown={() => setShowFullBalance(true)}
            onPointerUp={() => setShowFullBalance(false)}
            onPointerLeave={() => setShowFullBalance(false)}
          >
            {formatRp(data?.totalBalance || 0)}
          </h2>
          
          <Link to="/kas" className="block w-full mt-2">
            <motion.div 
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.95 }}
              transition={{ type: "spring", stiffness: 400, damping: 25 }}
              className="w-full flex items-center justify-center gap-2 py-4 glass text-indigo-600 hover:text-sky-500 font-bold rounded-[24px] shadow-lg shadow-white/10 text-lg group"
            >
              <Plus size={24} className="group-hover:rotate-90 transition-transform duration-300" />
              Catat Transaksi Baru
            </motion.div>
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="glass p-4 sm:p-6 md:p-8 rounded-[32px] border border-sky-500/20 shadow-sm shadow-indigo-500/5 text-center relative overflow-hidden group hover:shadow-indigo-500/10 transition-all flex flex-col items-center max-w-full">
          <div className="absolute inset-0 bg-gradient-to-b from-sky-500/5 to-transparent pointer-events-none"></div>
          <div className="w-10 h-10 md:w-12 md:h-12 mx-auto rounded-2xl bg-sky-100 flex items-center justify-center mb-3 shadow-inner">
            <ArrowUpRight size={20} className="text-indigo-500 md:w-6 md:h-6" />
          </div>
          <p className="text-[9px] md:text-[10px] text-slate-500 font-bold uppercase tracking-widest mb-1">Pemasukan</p>
          <p 
            className={`font-extrabold text-slate-700 text-lg md:text-2xl w-full px-1 transition-all ${showFullIn ? 'break-all' : 'truncate'}`} 
            title={formatRp(data?.totalIn || 0)}
            onPointerDown={() => setShowFullIn(true)}
            onPointerUp={() => setShowFullIn(false)}
            onPointerLeave={() => setShowFullIn(false)}
          >
            {formatRp(data?.totalIn || 0)}
          </p>
        </div>
        <div className="glass p-4 sm:p-6 md:p-8 rounded-[32px] border border-rose-500/20 shadow-sm shadow-rose-500/5 text-center relative overflow-hidden group hover:shadow-rose-500/10 transition-all flex flex-col items-center max-w-full">
          <div className="absolute inset-0 bg-gradient-to-b from-rose-500/5 to-transparent pointer-events-none"></div>
          <div className="w-10 h-10 md:w-12 md:h-12 mx-auto rounded-2xl bg-rose-100 flex items-center justify-center mb-3 shadow-inner">
            <ArrowDownRight size={20} className="text-rose-500 md:w-6 md:h-6" />
          </div>
          <p className="text-[9px] md:text-[10px] text-slate-500 font-bold uppercase tracking-widest mb-1">Pengeluaran</p>
          <p 
            className={`font-extrabold text-slate-700 text-lg md:text-2xl w-full px-1 transition-all ${showFullOut ? 'break-all' : 'truncate'}`} 
            title={formatRp(data?.totalOut || 0)}
            onPointerDown={() => setShowFullOut(true)}
            onPointerUp={() => setShowFullOut(false)}
            onPointerLeave={() => setShowFullOut(false)}
          >
            {formatRp(data?.totalOut || 0)}
          </p>
        </div>
      </div>

      {/* Recent Activities */}
      <div className="glass rounded-[32px] p-6 md:p-8 shadow-sm border border-slate-200 float-shadow">
        <div className="flex items-center justify-between mb-6">
          <h3 className="font-bold text-slate-700 text-lg">Mutasi Terbaru</h3>
          <Link to="/riwayat" className="text-xs text-slate-500 hover:text-indigo-500 font-bold uppercase tracking-widest transition-all active:scale-95 inline-block">Lihat Semua</Link>
        </div>
        <div className="space-y-4">
          {data?.recentTransactions?.length > 0 ? (
            data.recentTransactions.map((trx: any) => (
              <div key={trx.id} className="flex items-center justify-between p-3 md:p-4 rounded-2xl glass/40 border border-white/40 hover:glass/60 transition-colors group">
                <div className="flex items-center gap-3 overflow-hidden">
                  <div className={`flex-shrink-0 w-10 h-10 md:w-12 md:h-12 rounded-2xl flex items-center justify-center font-black text-lg md:text-xl shadow-inner ${
                    trx.type === 'IN' ? 'bg-sky-100 text-indigo-500' : 'bg-red-100 text-red-600'
                  }`}>
                    {trx.type === 'IN' ? '+' : '-'}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-bold text-slate-700 truncate">{trx.category}</p>
                    <p className="text-[10px] text-slate-500 font-medium uppercase tracking-widest mt-0.5 w-full overflow-x-auto whitespace-nowrap [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                      {new Intl.DateTimeFormat('id-ID', { day: '2-digit', month: 'long', year: 'numeric' }).format(new Date(trx.date))} • {trx.description || "Tanpa keterangan"}
                    </p>
                  </div>
                </div>
                <div className="text-right flex-shrink-0 ml-2">
                  <p className={`font-black font-mono tracking-tight text-sm md:text-base whitespace-nowrap ${trx.type === 'IN' ? 'text-indigo-500' : 'text-slate-700'}`}>
                    {trx.type === 'IN' ? '+' : '-'} {formatRp(trx.amount)}
                  </p>
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-10 glass/30 rounded-2xl border border-slate-200 border-dashed">
              <p className="text-sm text-slate-500 font-medium font-bold">Belum ada transaksi</p>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}
