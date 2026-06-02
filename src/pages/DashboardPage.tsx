import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { DollarSign, ArrowUpRight, ArrowDownRight, TrendingUp, Sparkles, AlertCircle } from "lucide-react";
import { format } from "date-fns";
import { id } from "date-fns/locale";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Cell } from "recharts";
import { motion } from "motion/react";
import { supabase } from "../lib/supabase";

export default function DashboardPage() {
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
        const categoryMap = new Map();

        (transactions || []).forEach(t => {
          if (t.type === 'IN') {
            totalIn += t.amount;
            categoryMap.set(t.category, (categoryMap.get(t.category) || 0) + t.amount);
          } else if (t.type === 'OUT') {
            totalOut += t.amount;
            categoryMap.set(t.category, (categoryMap.get(t.category) || 0) - t.amount);
          }
        });

        const balancesByCategory = Array.from(categoryMap.entries()).map(([category, balance]) => ({ category, balance }));

        setData({
          totalBalance: totalIn - totalOut,
          totalIn,
          totalOut,
          balancesByCategory,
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
    return (
      <div className="flex flex-col space-y-4">
        <div className="h-40 glass rounded-[20px] skeleton"></div>
        <div className="flex gap-4">
          <div className="h-32 glass rounded-[20px] w-1/2 skeleton"></div>
          <div className="h-32 glass rounded-[20px] w-1/2 skeleton"></div>
        </div>
        <div className="h-64 glass rounded-[20px] skeleton"></div>
      </div>
    );
  }

  const formatRp = (value: number) => {
    return new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", minimumFractionDigits: 0 }).format(value);
  };

  const chartData = data?.balancesByCategory?.map((item: any) => ({
    name: item.category,
    value: item.balance,
  })) || [];

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6 pb-20 md:pb-0"
    >
      <header className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-slate-700 tracking-tight">Halo, Admin</h1>
          <p className="text-slate-500 text-sm">Ringkasan analitik dan pelaporan keuangan warga.</p>
        </div>
        <div className="glass p-2 rounded-full shadow-sm border border-slate-200 hidden md:block">
           <span className="w-10 h-10 rounded-full bg-slate-50 flex items-center justify-center text-indigo-500 font-bold">A</span>
        </div>
      </header>

      {/* Main Balance Card */}
      <div className="bg-gradient-to-br from-sky-600 to-sky-800 rounded-[32px] p-6 md:p-8 text-white shadow-card relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 glass/5 rounded-full -mr-20 -mt-20"></div>
        <div className="relative z-10 w-full overflow-hidden">
          <p className="text-sky-100 text-sm font-medium mb-1">Total Kas Tersedia</p>
          <h2 
            className={`text-4xl sm:text-5xl font-bold tracking-tight mb-6 w-full px-1 transition-all ${showFullBalance ? 'break-all' : 'truncate'}`} 
            title={formatRp(data?.totalBalance || 0)}
            onPointerDown={() => setShowFullBalance(true)}
            onPointerUp={() => setShowFullBalance(false)}
            onPointerLeave={() => setShowFullBalance(false)}
          >
            {formatRp(data?.totalBalance || 0)}
          </h2>
          
          <div className="flex gap-4 sm:gap-8 w-full overflow-hidden">
            <div className="flex flex-col flex-1 min-w-0">
              <span className="text-sky-200 text-[10px] sm:text-[11px] uppercase tracking-wider mb-1">Pemasukan</span>
              <span 
                className={`font-semibold w-full px-1 transition-all ${showFullIn ? 'break-all' : 'truncate'}`} 
                title={formatRp(data?.totalIn || 0)}
                onPointerDown={() => setShowFullIn(true)}
                onPointerUp={() => setShowFullIn(false)}
                onPointerLeave={() => setShowFullIn(false)}
              >
                +{formatRp(data?.totalIn || 0)}
              </span>
            </div>
            <div className="w-[1px] glass/20 h-10 self-center hidden sm:block"></div>
            <div className="flex flex-col flex-1 min-w-0">
              <span className="text-sky-200 text-[10px] sm:text-[11px] uppercase tracking-wider mb-1">Pengeluaran</span>
              <span 
                className={`font-semibold text-sky-100 w-full px-1 transition-all ${showFullOut ? 'break-all' : 'truncate'}`} 
                title={formatRp(data?.totalOut || 0)}
                onPointerDown={() => setShowFullOut(true)}
                onPointerUp={() => setShowFullOut(false)}
                onPointerLeave={() => setShowFullOut(false)}
              >
                -{formatRp(data?.totalOut || 0)}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Charts / Category Breakdown */}
      <div className="glass rounded-[24px] p-6 shadow-sm border border-slate-200">
        <div className="flex items-center gap-2 mb-6">
          <TrendingUp className="text-indigo-500" size={20} />
          <h3 className="font-bold text-slate-700">Saldo per Kategori</h3>
        </div>
        
        {chartData.length > 0 ? (
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.05)" />
                <XAxis 
                  dataKey="name" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 10, fill: '#64748b' }}
                  interval={0}
                  angle={-30}
                  textAnchor="end"
                  height={60}
                  dy={10}
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  width={80}
                  tick={{ fontSize: 10, fill: '#64748b' }}
                  tickFormatter={(val) => val >= 1000000 ? `Rp${(val/1000000).toFixed(1)}Jt` : val >= 1000 ? `Rp${(val/1000).toFixed(0)}rb` : `Rp${val}`}
                />
                <Tooltip 
                  cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                  contentStyle={{ borderRadius: '12px', border: '1px solid rgba(255,255,255,0.1)', backgroundColor: 'rgba(255,255,255,0.85)', backdropFilter: 'blur(16px)', boxShadow: '0 4px 20px rgba(0,0,0,0.5)', color: '#334155' }}
                  itemStyle={{ color: '#334155' }}
                  formatter={(value: number) => formatRp(value)}
                />
                <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                  {chartData.map((entry: any, index: number) => (
                    <Cell key={`cell-${index}`} fill={entry.value < 0 ? '#f87171' : '#0ea5e9'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div className="h-40 flex items-center justify-center text-slate-500 text-sm flex-col gap-2">
            <AlertCircle size={24} />
            <p>Belum ada data kategori</p>
          </div>
        )}
      </div>

      {/* Recent Activities */}
      <div className="glass rounded-[24px] p-6 shadow-sm border border-slate-200">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-bold text-slate-700">Aktivitas Terakhir</h3>
          <Link to="/transparansi" className="text-xs text-indigo-500 font-bold hover:underline active:scale-95 transition-all">Lihat Semua</Link>
        </div>
        <div className="space-y-4">
          {data?.recentTransactions?.length > 0 ? (
            data.recentTransactions.map((trx: any) => (
              <div key={trx.id} className="flex items-center justify-between p-3 rounded-xl bg-white/60 border border-slate-200 group">
                <div className="flex items-center gap-3 overflow-hidden">
                  <div className={`w-10 h-10 flex-shrink-0 rounded-xl flex items-center justify-center font-bold ${
                    trx.type === 'IN' ? 'bg-sky-100 text-indigo-500' : 'bg-red-100 text-red-600'
                  }`}>
                    {trx.type === 'IN' ? '+' : '-'}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-slate-700 truncate">
                      {trx.category}
                    </p>
                    <p className="text-[10px] text-slate-500 uppercase tracking-tighter mt-0.5 w-full overflow-x-auto whitespace-nowrap [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                      {format(new Date(trx.date), "dd MMMM yyyy", { locale: id })} • {trx.description || "Tanpa ket"}
                    </p>
                  </div>
                </div>
                <div className="text-right flex-shrink-0 ml-2">
                  <p className={`font-bold text-sm ${trx.type === 'IN' ? 'text-indigo-500' : 'text-slate-700'}`}>
                    {trx.type === 'IN' ? '+' : '-'} {formatRp(trx.amount)}
                  </p>
                </div>
              </div>
            ))
          ) : (
            <p className="text-sm text-slate-500 text-center py-4">Belum ada aktivitas.</p>
          )}
        </div>
      </div>
    </motion.div>
  );
}
