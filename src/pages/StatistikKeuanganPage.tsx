import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { BarChart3, TrendingUp, TrendingDown, Activity, Wallet, ShieldCheck, HeartHandshake, LineChart as LineChartIcon } from "lucide-react";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Cell, Legend } from 'recharts';
import { supabase } from "../lib/supabase";

const formatRp = (amount: number) => {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(amount);
};

export default function StatistikKeuanganPage() {
  const [data, setData] = useState<any>(null);
  const [transactions, setTransactions] = useState<any[]>([]);
  
  useEffect(() => {
    async function fetchData() {
      try {
        const { data: txs, error } = await supabase
          .from('transactions')
          .select('*')
          .order('date', { ascending: false });

        if (error) throw error;
        
        let totalIn = 0;
        let totalOut = 0;
        const categoryMap = new Map();

        (txs || []).forEach(t => {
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
          balancesByCategory
        });
        setTransactions(txs || []);
      } catch (e) {
        console.error(e);
      }
    }
    
    fetchData();
  }, []);

  if (!data) {
    return <div className="h-64 flex items-center justify-center"><div className="w-10 h-10 border-4 border-sky-500 border-t-transparent rounded-full animate-spin"></div></div>;
  }

  // Aggregate monthly data for chart
  const monthlyDataMap: Record<string, { in: number, out: number }> = {};
  transactions.forEach(t => {
    const month = t.date.substring(0, 7); // yyyy-mm
    if (!monthlyDataMap[month]) monthlyDataMap[month] = { in: 0, out: 0 };
    if (t.type === 'IN') monthlyDataMap[month].in += t.amount;
    else monthlyDataMap[month].out += t.amount;
  });

  const chartData = Object.keys(monthlyDataMap).sort().map(month => ({
    name: month,
    Pemasukan: monthlyDataMap[month].in,
    Pengeluaran: monthlyDataMap[month].out
  })).slice(-6); // Last 6 months

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6 md:space-y-8 relative z-10">
      <header className="flex justify-between items-center glass/40 backdrop-blur-xl p-6 rounded-[32px] float-shadow border border-slate-200">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-gradient-to-br from-indigo-500 to-purple-500 rounded-2xl flex items-center justify-center shadow-lg shadow-indigo-500/30">
            <LineChartIcon className="text-slate-700" size={24} />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold text-slate-700 tracking-tight">Statistik Keuangan</h1>
            <p className="text-slate-500 text-sm font-medium">Analisis pergerakan dana RT/RW</p>
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
        <div className="glass p-8 rounded-[32px] float-shadow border border-slate-200 relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-32 h-32 bg-sky-400/10 rounded-full blur-3xl group-hover:bg-sky-400/20 transition-all"></div>
          <div className="flex items-center gap-3 mb-4 relative z-10">
            <div className="w-10 h-10 bg-sky-100 rounded-xl flex items-center justify-center text-indigo-500 shadow-sm shadow-indigo-500/20 inner-glow">
               <TrendingUp size={20} />
            </div>
            <p className="text-xs text-sky-700 font-bold uppercase tracking-widest">Total Pemasukan</p>
          </div>
          <p className="text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-sky-600 to-teal-500 tracking-tight relative z-10 drop-shadow-sm">
            {formatRp(data.totalIn)}
          </p>
        </div>

        <div className="glass p-8 rounded-[32px] float-shadow border border-slate-200 relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-32 h-32 bg-rose-400/10 rounded-full blur-3xl group-hover:bg-rose-400/20 transition-all"></div>
          <div className="flex items-center gap-3 mb-4 relative z-10">
            <div className="w-10 h-10 bg-rose-100 rounded-xl flex items-center justify-center text-rose-600 shadow-sm shadow-rose-500/20 inner-glow">
               <TrendingDown size={20} />
            </div>
            <p className="text-xs text-rose-700 font-bold uppercase tracking-widest">Total Pengeluaran</p>
          </div>
          <p className="text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-rose-600 to-pink-500 tracking-tight relative z-10 drop-shadow-sm">
            {formatRp(data.totalOut)}
          </p>
        </div>
      </div>

      <div className="glass p-6 md:p-8 rounded-[32px] border border-slate-200 float-shadow mt-4">
        <div className="flex items-center gap-3 mb-8">
          <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center text-blue-600 shadow-sm shadow-blue-500/20">
             <Activity size={20} />
          </div>
          <h3 className="font-bold text-lg text-slate-700">Tren Arus Kas (6 Bulan Terakhir)</h3>
        </div>
        
        <div className="h-[300px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="colorIn" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="colorOut" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#f43f5e" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#64748b' }} axisLine={false} tickLine={false} interval={0} angle={-30} textAnchor="end" height={60} dy={10} />
              <YAxis tickFormatter={(val) => val >= 1000000 ? `Rp${(val/1000000).toFixed(1)}Jt` : val >= 1000 ? `Rp${(val/1000).toFixed(0)}rb` : `Rp${val}`} tick={{ fontSize: 10, fill: '#64748b' }} axisLine={false} tickLine={false} width={80} />
              <Tooltip 
                formatter={(value: number) => formatRp(value)}
                contentStyle={{ borderRadius: '16px', border: '1px solid rgba(255,255,255,0.1)', backgroundColor: 'rgba(255,255,255,0.85)', backdropFilter: 'blur(16px)', boxShadow: '0 10px 40px -10px rgba(0,0,0,0.5)', color: '#334155' }}
                itemStyle={{ color: '#334155' }}
              />
              <Legend iconType="circle" wrapperStyle={{ fontSize: '12px', fontWeight: 600, color: '#64748b' }}/>
              <Area type="monotone" dataKey="Pemasukan" stroke="#0ea5e9" strokeWidth={3} fillOpacity={1} fill="url(#colorIn)" />
              <Area type="monotone" dataKey="Pengeluaran" stroke="#f43f5e" strokeWidth={3} fillOpacity={1} fill="url(#colorOut)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="glass p-6 md:p-8 rounded-[32px] border border-slate-200 float-shadow mt-4">
        <div className="flex items-center gap-3 mb-8">
          <div className="w-10 h-10 bg-amber-100 rounded-xl flex items-center justify-center text-amber-600 shadow-sm shadow-amber-500/20">
             <BarChart3 size={20} />
          </div>
          <h3 className="font-bold text-lg text-slate-700">Distribusi Saldo per Kategori</h3>
        </div>
        
        <div className="space-y-6">
          {data.balancesByCategory?.map((cat: any, i: number) => {
            const max = Math.max(...data.balancesByCategory.map((c: any) => Math.abs(c.balance)));
            const pct = (Math.abs(cat.balance) / (max || 1)) * 100;
            const isNegative = cat.balance < 0;
            
            return (
              <div key={i} className="space-y-2 group">
                <div className="flex justify-between items-end text-sm font-bold">
                  <span className="text-slate-700 flex items-center gap-2">
                    <span className={`w-2 h-2 rounded-full ${isNegative ? 'bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.5)]' : 'bg-sky-500 shadow-[0_0_8px_rgba(14,165,233,0.5)]'}`}></span>
                    {cat.category}
                  </span>
                  <span className={`font-mono text-base ${isNegative ? "text-red-500" : "text-indigo-500"}`}>
                    {isNegative ? "-" : ""}{formatRp(Math.abs(cat.balance))}
                  </span>
                </div>
                <div className="w-full glass/50 h-4 rounded-full overflow-hidden border border-slate-200 shadow-inner">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${Math.max(pct, 2)}%` }}
                    transition={{ duration: 1, delay: i * 0.1 }}
                    className={`h-full rounded-full relative overflow-hidden ${isNegative ? 'bg-gradient-to-r from-rose-400 to-rose-500' : 'bg-gradient-to-r from-sky-400 to-indigo-400'}`}
                  >
                     <div className="absolute inset-0 w-full h-full bg-gradient-to-r from-transparent via-white/30 to-transparent -translate-x-full group-hover:animate-[shimmer_1.5s_infinite]"></div>
                  </motion.div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </motion.div>
  );
}
