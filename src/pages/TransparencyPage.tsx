import React, { useState, useEffect } from "react";
import { Download, FileText, Share2, Search, Heart, MapPin, Printer, Sheet } from "lucide-react";
import { format, startOfMonth, endOfMonth, startOfWeek, endOfWeek, startOfYear, endOfYear } from "date-fns";
import { id as localeId } from "date-fns/locale";
import { motion } from "framer-motion";
import * as XLSX from 'xlsx';
import { supabase } from "../lib/supabase";

const CATEGORIES = [
  "Kas Umum",
  "Kas Perelek",
  "Kas Septitank",
  "Kas Pengajian",
  "Kas Kematian",
  "Kas Ronda",
  "Kas Unit Pelaksana Zakat"
];

export default function TransparencyPage() {
  const [transactions, setTransactions] = useState<any[]>([]);
  const [totalBalance, setTotalBalance] = useState(0);
  const [showFullBalance, setShowFullBalance] = useState(false);

  // Filters state
  const [startDate, setStartDate] = useState(format(startOfMonth(new Date()), "yyyy-MM-dd"));
  const [endDate, setEndDate] = useState(format(endOfMonth(new Date()), "yyyy-MM-dd"));
  const [searchQuery, setSearchQuery] = useState("");
  const [filterCategory, setFilterCategory] = useState("Semua");
  const [activePreset, setActivePreset] = useState("this_month");

  useEffect(() => {
    async function fetchData() {
      try {
        const { data: txs, error } = await supabase
          .from('transactions')
          .select('*')
          .order('date', { ascending: false });

        if (error) throw error;
        
        let inTotal = 0;
        let outTotal = 0;
        (txs || []).forEach(t => {
          if (t.type === 'IN') inTotal += t.amount;
          else if (t.type === 'OUT') outTotal += t.amount;
        });

        setTransactions(txs || []);
        setTotalBalance(inTotal - outTotal);
      } catch (e) {
        console.error(e);
      }
    }
    fetchData();
  }, []);

  const formatRp = (value: number) => {
    return new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", minimumFractionDigits: 0 }).format(value);
  };

  const handlePreset = (preset: string) => {
    setActivePreset(preset);
    const now = new Date();
    if (preset === 'today') {
      setStartDate(format(now, "yyyy-MM-dd"));
      setEndDate(format(now, "yyyy-MM-dd"));
    } else if (preset === 'this_week') {
      setStartDate(format(startOfWeek(now, { weekStartsOn: 1 }), "yyyy-MM-dd"));
      setEndDate(format(endOfWeek(now, { weekStartsOn: 1 }), "yyyy-MM-dd"));
    } else if (preset === 'this_month') {
      setStartDate(format(startOfMonth(now), "yyyy-MM-dd"));
      setEndDate(format(endOfMonth(now), "yyyy-MM-dd"));
    } else if (preset === 'this_year') {
      setStartDate(format(startOfYear(now), "yyyy-MM-dd"));
      setEndDate(format(endOfYear(now), "yyyy-MM-dd"));
    }
  };

  const filteredTransactions = transactions.filter(trx => {
    const trxDate = new Date(trx.date);
    
    if (activePreset !== 'all_periods') {
      const start = new Date(startDate);
      const end = new Date(endDate);
      
      start.setHours(0, 0, 0, 0);
      end.setHours(23, 59, 59, 999);

      if (trxDate < start || trxDate > end) return false;
    }
    
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      const matchCategory = trx.category?.toLowerCase().includes(query);
      const matchDesc = trx.description?.toLowerCase().includes(query);
      if (!matchCategory && !matchDesc) return false;
    }
    
    if (filterCategory !== "Semua" && trx.category !== filterCategory) {
      return false;
    }

    return true;
  });

  const totalIncome = filteredTransactions.filter(t => t.type === "IN").reduce((acc, curr) => acc + curr.amount, 0);
  const totalExpense = filteredTransactions.filter(t => t.type === "OUT").reduce((acc, curr) => acc + curr.amount, 0);
  const periodBalance = totalIncome - totalExpense;

  const handleShareWA = () => {
    const periodText = activePreset === 'all_periods' 
      ? 'Semua Periode' 
      : `${format(new Date(startDate), "dd MMMM yyyy", { locale: localeId })} - ${format(new Date(endDate), "dd MMMM yyyy", { locale: localeId })}`;
      
    let text = `*LAPORAN KAS WARGA RT 01 / RW 07*\n\n`;
    text += `*INFORMASI SALDO*\n`;
    text += `Total Saldo Keseluruhan: *${formatRp(totalBalance)}*\n\n`;
    
    text += `*RINCIAN FILTER LAPORAN*\n`;
    text += `Periode: ${periodText}\n`;
    text += `Kategori: ${filterCategory}\n`;
    if (searchQuery) {
      text += `Pencarian: "${searchQuery}"\n`;
    }

    text += `\n*REKAPITULASI PERIODE INI*\n`;
    text += `Pemasukan: ${formatRp(totalIncome)}\n`;
    text += `Pengeluaran: ${formatRp(totalExpense)}\n`;
    text += `Sisa Saldo Periode: *${formatRp(periodBalance)}*\n\n`;

    text += `\nLaporan transparansi keuangan dikelola secara digital via Sistem AMPARAN.`;
    
    const url = `https://wa.me/?text=${encodeURIComponent(text)}`;
    window.open(url, "_blank");
  };

  const handleExportExcel = () => {
    const wsData = filteredTransactions.map(t => ({
      Tanggal: format(new Date(t.date), "dd MMMM yyyy", { locale: localeId }),
      Deskripsi: t.description || "-",
      Kategori: t.category,
      Tipe: t.type === 'IN' ? 'Pemasukan' : 'Pengeluaran',
      "Jumlah (Rp)": t.amount
    }));
    const ws = XLSX.utils.json_to_sheet(wsData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Transaksi");
    XLSX.writeFile(wb, "Rekap_Kas_Warga_Filtered.xlsx");
  };

  const uniqueYears = Array.from(new Set(transactions.map(t => new Date(t.date).getFullYear()))).sort((a: number, b: number) => b - a);
  if (uniqueYears.length === 0) uniqueYears.push(new Date().getFullYear());

  const handleMonthChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setActivePreset("custom");
    const month = parseInt(e.target.value);
    const d = new Date(startDate);
    d.setMonth(month);
    setStartDate(format(startOfMonth(d), "yyyy-MM-dd"));
    setEndDate(format(endOfMonth(d), "yyyy-MM-dd"));
  };

  const handleYearChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setActivePreset("custom");
    const year = parseInt(e.target.value);
    const d = new Date(startDate);
    d.setFullYear(year);
    setStartDate(format(startOfMonth(d), "yyyy-MM-dd"));
    setEndDate(format(endOfMonth(d), "yyyy-MM-dd"));
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6 md:space-y-8 pb-20 md:pb-0 relative z-10 print:m-0 print:pb-0">
      
      {/* Header Info */}
      <div className="glass p-6 sm:p-8 md:p-12 rounded-[24px] sm:rounded-[32px] float-shadow border border-slate-200 text-center relative overflow-hidden group">
        <div className="absolute top-0 right-0 w-64 h-64 bg-sky-300/20 rounded-full blur-3xl pointer-events-none group-hover:scale-110 transition-transform duration-1000"></div>
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-teal-300/20 rounded-full blur-3xl pointer-events-none group-hover:scale-110 transition-transform duration-1000"></div>
        
        <div className="absolute top-0 right-0 p-4 opacity-10 text-indigo-500 transition-opacity group-hover:opacity-20">
          <Heart size={160} />
        </div>
        
        <div className="relative z-10">
          <div className="inline-flex glass/60 text-sky-700 border border-white/80 px-4 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-widest mb-6 mx-auto items-center gap-1 shadow-sm backdrop-blur-md">
            <MapPin size={12} />
            Warga RT 01 / RW 07
          </div>
          <h1 className="text-3xl md:text-4xl font-extrabold text-slate-700 tracking-tight mb-2">Transparansi Keuangan Warga</h1>
          <p className="text-sm md:text-base text-slate-500 mb-10 max-w-lg mx-auto font-medium">Laporan keuangan terbuka sebagai bentuk pertanggungjawaban nyata dari pengurus harian, memastikan transparansi dan menjaga kepercayaan seluruh warga.</p>
          
          <div className="inline-block relative w-full sm:w-auto mt-4 md:mt-0">
            <div className="absolute inset-0 bg-sky-400/20 blur-2xl rounded-full scale-150"></div>
            <p className="text-xs text-sky-700 font-bold uppercase tracking-widest mb-1 relative z-10">Saldo Kas RT Terkini</p>
            <h2 
              className={`text-4xl sm:text-5xl md:text-6xl font-black text-transparent bg-clip-text bg-gradient-to-r from-sky-600 to-teal-500 tracking-tighter drop-shadow-sm relative z-10 w-full px-1 transition-all ${showFullBalance ? 'break-all' : 'truncate'}`} 
              title={formatRp(totalBalance)}
              onPointerDown={() => setShowFullBalance(true)}
              onPointerUp={() => setShowFullBalance(false)}
              onPointerLeave={() => setShowFullBalance(false)}
            >
              {formatRp(totalBalance)}
            </h2>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 print:hidden">
        <button onClick={handleExportExcel} className="glass glass/50 border border-white text-slate-700 p-4 rounded-2xl flex items-center justify-center gap-3 font-bold hover:glass hover:shadow-lg transition-all active:scale-95 group">
          <div className="w-8 h-8 rounded-full bg-sky-50 flex items-center justify-center group-hover:bg-sky-100 transition-colors">
            <Sheet size={16} className="text-indigo-500" />
          </div>
          <span>Unduh Excel</span>
        </button>
        <button onClick={handleShareWA} className="btn-premium flex items-center justify-center gap-3 font-bold group active:scale-95">
          <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center group-hover:bg-white/30 transition-colors">
            <Share2 size={16} className="text-white" />
          </div>
          <span>Kirim Broadcast</span>
        </button>
      </div>

      <div className="glass p-4 sm:p-6 md:p-8 rounded-[24px] sm:rounded-[32px] float-shadow border border-slate-200 relative overflow-hidden">
        {/* Modern Filter Section */}
        <div className="mb-8 relative z-10 p-5 rounded-2xl glass/50 border border-white/60 shadow-sm flex flex-col gap-5">
           <div className="flex flex-col md:flex-row flex-wrap gap-4 items-center justify-between">
             <div className="relative w-full md:w-auto flex-1 max-w-sm">
               <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
               <input 
                 type="text" 
                 placeholder="Cari transaksi..." 
                 value={searchQuery}
                 onChange={(e) => setSearchQuery(e.target.value)}
                 className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-xl text-sm font-medium text-slate-700 outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20 bg-white/70"
               />
             </div>
             
             <div className="w-full md:w-auto min-w-[200px]">
               <select 
                 value={filterCategory}
                 onChange={(e) => setFilterCategory(e.target.value)}
                 className="w-full px-4 py-2 border border-slate-200 rounded-xl text-sm font-medium text-slate-700 outline-none focus:border-sky-500 bg-white/70"
               >
                 <option value="Semua">Semua Kategori</option>
                 {CATEGORIES.map(cat => (
                   <option key={cat} value={cat}>{cat}</option>
                 ))}
               </select>
             </div>
             
             <div className="flex flex-wrap gap-2 w-full md:w-auto">
                <button onClick={() => handlePreset('all_periods')} className={`px-4 py-2 text-xs font-bold rounded-xl transition-all active:scale-95 ${activePreset === 'all_periods' ? 'bg-sky-500 text-white shadow-md shadow-sky-500/20' : 'bg-white/80 text-slate-600 border border-slate-200 hover:bg-slate-50'}`}>Semua Periode</button>
                <button onClick={() => handlePreset('today')} className={`px-4 py-2 text-xs font-bold rounded-xl transition-all active:scale-95 ${activePreset === 'today' ? 'bg-sky-500 text-white shadow-md shadow-sky-500/20' : 'bg-white/80 text-slate-600 border border-slate-200 hover:bg-slate-50'}`}>Hari Ini</button>
                <button onClick={() => handlePreset('this_week')} className={`px-4 py-2 text-xs font-bold rounded-xl transition-all active:scale-95 ${activePreset === 'this_week' ? 'bg-sky-500 text-white shadow-md shadow-sky-500/20' : 'bg-white/80 text-slate-600 border border-slate-200 hover:bg-slate-50'}`}>Minggu Ini</button>
                <button onClick={() => handlePreset('this_month')} className={`px-4 py-2 text-xs font-bold rounded-xl transition-all active:scale-95 ${activePreset === 'this_month' ? 'bg-sky-500 text-white shadow-md shadow-sky-500/20' : 'bg-white/80 text-slate-600 border border-slate-200 hover:bg-slate-50'}`}>Bulan Ini</button>
                <button onClick={() => handlePreset('this_year')} className={`px-4 py-2 text-xs font-bold rounded-xl transition-all active:scale-95 ${activePreset === 'this_year' ? 'bg-sky-500 text-white shadow-md shadow-sky-500/20' : 'bg-white/80 text-slate-600 border border-slate-200 hover:bg-slate-50'}`}>Tahun Ini</button>
             </div>
           </div>

           <div className="flex flex-col md:flex-row gap-4 flex-wrap bg-white/60 p-4 rounded-xl border border-slate-100">
              <div className="flex flex-col sm:flex-row sm:items-center gap-3 flex-1 min-w-[200px]">
                <div className="flex flex-col w-full">
                  <label className="text-[10px] uppercase tracking-widest font-bold text-slate-500 mb-1">Tanggal Awal</label>
                  <input type="date" disabled={activePreset === 'all_periods'} value={startDate} onChange={(e) => {setStartDate(e.target.value); setActivePreset('custom');}} className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm text-slate-700 font-medium bg-white outline-none focus:border-sky-500 disabled:opacity-50" />
                </div>
                <div className="text-slate-300 font-bold hidden sm:block pt-4">-</div>
                <div className="flex flex-col w-full">
                  <label className="text-[10px] uppercase tracking-widest font-bold text-slate-500 mb-1">Tanggal Akhir</label>
                  <input type="date" disabled={activePreset === 'all_periods'} value={endDate} onChange={(e) => {setEndDate(e.target.value); setActivePreset('custom');}} className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm text-slate-700 font-medium bg-white outline-none focus:border-sky-500 disabled:opacity-50" />
                </div>
              </div>

              <div className="w-px bg-slate-200 hidden md:block"></div>

              <div className="flex items-center gap-3 flex-wrap">
                <div className="flex flex-col flex-1 min-w-[120px]">
                  <label className="text-[10px] uppercase tracking-widest font-bold text-slate-500 mb-1">Bulan</label>
                  <select disabled={activePreset === 'all_periods'} value={new Date(startDate).getMonth()} onChange={handleMonthChange} className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm text-slate-700 font-medium outline-none bg-white focus:border-sky-500 disabled:opacity-50">
                    <option value={0}>Januari</option>
                    <option value={1}>Februari</option>
                    <option value={2}>Maret</option>
                    <option value={3}>April</option>
                    <option value={4}>Mei</option>
                    <option value={5}>Juni</option>
                    <option value={6}>Juli</option>
                    <option value={7}>Agustus</option>
                    <option value={8}>September</option>
                    <option value={9}>Oktober</option>
                    <option value={10}>November</option>
                    <option value={11}>Desember</option>
                  </select>
                </div>
                <div className="flex flex-col w-24">
                  <label className="text-[10px] uppercase tracking-widest font-bold text-slate-500 mb-1">Tahun</label>
                  <select disabled={activePreset === 'all_periods'} value={new Date(startDate).getFullYear()} onChange={handleYearChange} className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm text-slate-700 font-medium outline-none bg-white focus:border-sky-500 disabled:opacity-50">
                    {uniqueYears.map((yr) => <option key={yr} value={yr}>{yr}</option>)}
                  </select>
                </div>
              </div>
           </div>
        </div>

        {/* Summary Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8 relative z-10 print:hidden">
          <div className="bg-emerald-500/10 p-5 rounded-2xl border border-emerald-500/20 flex flex-col justify-center">
            <p className="text-[10px] uppercase tracking-widest font-bold text-emerald-600 mb-1">Total Pemasukan</p>
            <p className="text-xl md:text-2xl font-black text-emerald-600 font-mono tracking-tight">{formatRp(totalIncome)}</p>
          </div>
          <div className="bg-rose-500/10 p-5 rounded-2xl border border-rose-500/20 flex flex-col justify-center">
            <p className="text-[10px] uppercase tracking-widest font-bold text-rose-600 mb-1">Total Pengeluaran</p>
            <p className="text-xl md:text-2xl font-black text-rose-600 font-mono tracking-tight">{formatRp(totalExpense)}</p>
          </div>
          <div className="bg-sky-500/10 p-5 rounded-2xl border border-sky-500/20 flex flex-col justify-center">
             <p className="text-[10px] uppercase tracking-widest font-bold text-sky-600 mb-1">Saldo Periode Ini</p>
             <p className={`text-xl md:text-2xl font-black font-mono tracking-tight ${periodBalance >= 0 ? 'text-sky-600' : 'text-rose-600'}`}>{formatRp(periodBalance)}</p>
          </div>
        </div>

        <div className="flex flex-col md:flex-row justify-between md:items-center gap-4 mb-6 relative z-10">
           <div className="flex items-center gap-3">
             <div className="w-10 h-10 glass/60 rounded-xl flex items-center justify-center shadow-inner border border-white">
               <FileText size={18} className="text-slate-500" />
             </div>
             <h3 className="font-bold text-lg text-slate-700">Laporan Transaksi Kas</h3>
           </div>
        </div>
        
        <div className="overflow-x-auto relative z-10 rounded-2xl border border-white/40 shadow-inner glass/30">
          <table className="w-full text-left text-sm whitespace-nowrap">
            <thead className="glass/40 backdrop-blur-md">
              <tr className="text-slate-500 text-[10px] font-bold uppercase tracking-widest">
                <th className="py-4 px-6 border-b border-white/40">Tanggal</th>
                <th className="py-4 px-6 border-b border-white/40">Kategori Kas</th>
                <th className="py-4 px-6 border-b border-white/40">Keterangan</th>
                <th className="py-4 px-6 border-b border-white/40 text-right">Jumlah Uang</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/40">
              {filteredTransactions.length > 0 ? filteredTransactions.map((trx) => (
                 <tr key={trx.id} className="hover:glass/50 transition-colors group">
                  <td className="py-4 px-6 text-slate-500 text-xs font-mono">
                    {format(new Date(trx.date), "dd MMMM yyyy", { locale: localeId })}
                  </td>
                  <td className="py-4 px-6 font-bold text-slate-700">
                    {trx.category}
                  </td>
                  <td className="py-4 px-6 text-xs text-slate-500 max-w-[200px] md:max-w-md truncate">
                    {trx.description || "Tanpa keterangan"}
                  </td>
                  <td className={`py-4 px-6 text-right font-black font-mono tracking-tight text-base ${trx.type === 'IN' ? 'text-indigo-500' : 'text-slate-700'}`}>
                     {trx.type === 'IN' ? '+' : '-'}{formatRp(trx.amount)}
                  </td>
                 </tr>
              )) : (
                <tr>
                  <td colSpan={4} className="py-12 text-center text-slate-500">Tidak ada data di periode ini.</td>
                </tr>
              )}
            </tbody>
            {filteredTransactions.length > 0 && (
              <tfoot className="glass/80 backdrop-blur-md border-t-2 border-white/60">
                <tr>
                  <td colSpan={3} className="py-4 px-6 font-bold text-slate-700 text-right uppercase tracking-widest text-xs">Total Mutasi Bersih</td>
                  <td className={`py-4 px-6 text-right font-black font-mono tracking-tight text-lg ${periodBalance >= 0 ? 'text-indigo-500' : 'text-rose-500'}`}>
                    {periodBalance >= 0 ? '+' : ''}{formatRp(periodBalance)}
                  </td>
                </tr>
              </tfoot>
            )}
          </table>
        </div>
        
        <div className="mt-6 pt-6 border-t border-white/40 text-center text-[10px] text-slate-500 font-bold uppercase tracking-widest relative z-10">
          Generated automatically by AMPARAN FINANCIAL OS
        </div>
      </div>
    </motion.div>
  );
}
