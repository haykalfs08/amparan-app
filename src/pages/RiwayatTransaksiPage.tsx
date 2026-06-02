import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Trash2, Search, Printer, ListFilter } from "lucide-react";
import { format } from "date-fns";
import { id as localeId } from "date-fns/locale";
import { supabase } from "../lib/supabase";

const formatRp = (amount: number) => {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(amount);
};

export default function RiwayatTransaksiPage({ role }: { role: string }) {
  const [transactions, setTransactions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  const fetchTransactions = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('transactions')
        .select('*')
        .order('date', { ascending: false });
        
      if (error) throw error;
      setTransactions(data || []);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTransactions();
  }, []);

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

  const handleExportPDF = () => {
    window.print();
  };

  const filtered = transactions.filter(t => 
    t.category.toLowerCase().includes(searchTerm.toLowerCase()) || 
    (t.description || "").toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6 md:space-y-8 relative z-10 print:m-0 print:pb-0 p-4 md:p-6 lg:p-8">
      <header className="flex justify-between items-center glass/40 backdrop-blur-xl p-6 rounded-[32px] float-shadow border border-slate-200 print:hidden">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl flex items-center justify-center shadow-lg shadow-blue-500/30">
             <ListFilter className="text-white" size={24} />
          </div>
          <div>
            <h1 className="text-xl md:text-2xl font-extrabold text-slate-700 tracking-tight">Riwayat Transaksi</h1>
            <p className="text-slate-500 text-xs md:text-sm font-medium">Log lengkap seluruh aktivitas dana</p>
          </div>
        </div>
        
        {role === 'admin' && (
           <button onClick={handleExportPDF} className="glass text-slate-700 p-3 rounded-2xl float-shadow hover:bg-white/60 hover:scale-105 active:scale-95 transition-all outline-none border border-white/80 shrink-0">
            <Printer size={20} />
          </button>
        )}
      </header>

      <div className="relative group print:hidden">
        <div className="absolute inset-y-0 left-0 pl-5 flex items-center pointer-events-none">
          <Search className="text-slate-500 group-focus-within:text-sky-500 transition-colors" size={20} />
        </div>
        <input 
          type="text" 
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full pl-14 pr-5 py-4 glass border border-slate-200 rounded-[24px] focus:border-sky-500 focus:ring-4 focus:ring-sky-500/10 transition-all text-slate-700 font-medium placeholder-slate-400 shadow-sm text-sm md:text-base"
          placeholder="Cari berdasarkan kategori, keterangan, atau sumber dana..."
        />
      </div>

      <div className="space-y-4">
        {loading ? (
           <div className="h-64 glass border border-slate-200 rounded-[32px] animate-pulse"></div>
        ) : filtered.length > 0 ? (
          <div className="glass rounded-[32px] p-2 md:p-6 float-shadow border border-slate-200 flex flex-col space-y-2 relative overflow-hidden">
             {/* Print Header inside the list (only visible on print) */}
             <div className="hidden print:block text-center mb-8 border-b pb-4">
               <h2 className="text-2xl font-bold">Laporan Riwayat Transaksi Kas Warga</h2>
               <p className="text-sm">Dicetak pada {format(new Date(), "dd MMMM yyyy HH:mm", { locale: localeId })}</p>
             </div>

            {filtered.map((trx) => (
              <div key={trx.id} className="flex items-center justify-between p-4 rounded-2xl glass/40 border border-white/40 hover:glass/60 transition-colors group">
                <div className="flex items-center gap-3 overflow-hidden">
                  <div className={`w-10 h-10 md:w-12 md:h-12 rounded-2xl flex-shrink-0 flex items-center justify-center font-black text-lg md:text-xl shadow-inner ${
                    trx.type === 'IN' ? 'bg-sky-100 text-indigo-500' : 'bg-rose-100 text-rose-500'
                  }`}>
                    {trx.type === 'IN' ? '+' : '-'}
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
                  <p className={`font-black font-mono tracking-tight text-sm md:text-base whitespace-nowrap ${trx.type === 'IN' ? 'text-indigo-500' : 'text-slate-700'}`}>
                    {trx.type === 'IN' ? '+' : '-'} {formatRp(trx.amount)}
                  </p>
                  {role === 'bendahara' && (
                    <>
                      <button onClick={() => handleDelete(trx.id)} className="text-[10px] text-red-500 font-bold hover:bg-red-50 px-2 py-1 rounded-lg opacity-0 -translate-x-2 md:group-hover:opacity-100 md:group-hover:translate-x-0 transition-all active:scale-95 uppercase tracking-widest mt-1 hidden md:flex items-center gap-1 print:hidden">
                        <Trash2 size={12} /> Hapus
                      </button>
                      <button onClick={() => handleDelete(trx.id)} className="text-[10px] text-red-500 font-bold px-2 py-1 md:hidden mt-1 opacity-70 flex items-center gap-1 print:hidden active:scale-95 transition-all">
                        <Trash2 size={12} />
                      </button>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="glass p-12 rounded-[32px] text-center float-shadow border border-slate-200 flex flex-col items-center justify-center">
             <div className="w-16 h-16 glass/50 rounded-2xl flex items-center justify-center shadow-inner mb-4">
               <Search className="text-slate-500" size={32} />
             </div>
            <p className="text-slate-700 font-bold text-lg mb-1">Data tidak ditemukan.</p>
            <p className="text-slate-500 text-sm">Coba gunakan kata kunci pencarian lain.</p>
          </div>
        )}
      </div>
    </motion.div>
  );
}
