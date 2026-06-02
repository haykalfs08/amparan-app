import { motion } from "framer-motion";
import { ShieldCheck, UserCog, Wallet, ArrowRight } from "lucide-react";

export default function RoleSelectionPage({ onSelectRole }: { onSelectRole: (role: string) => void }) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-transparent p-4 relative overflow-hidden">
      {/* Dynamic Background Blurs */}
      <div className="absolute top-[20%] left-[20%] w-[40vw] h-[40vw] bg-sky-300/20 blur-[120px] rounded-full pointer-events-none"></div>
      <div className="absolute bottom-[20%] right-[20%] w-[30vw] h-[30vw] bg-blue-300/20 blur-[120px] rounded-full pointer-events-none"></div>

      <div className="w-full max-w-4xl relative z-10">
        <header className="text-center mb-12">
          <motion.div initial={{ y: -20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="inline-flex items-center justify-center p-3 glass rounded-2xl mb-6 float-shadow">
            <ShieldCheck className="text-sky-500" size={32} />
          </motion.div>
          <motion.h1 initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.1 }} className="text-3xl md:text-4xl font-extrabold text-slate-700 tracking-tight mb-4">
            Pilih Akses Menu Anda
          </motion.h1>
          <motion.p initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.2 }} className="text-slate-500 text-lg">
            Sistem Keuangan Warga
          </motion.p>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8 px-4">
          <motion.button
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.3 }}
            onClick={() => onSelectRole("admin")}
            className="group w-full glass p-8 md:p-10 rounded-[32px] text-left float-shadow hover:glow-sky transition-all duration-300 border border-slate-200 relative overflow-hidden"
          >
            <div className="absolute top-0 right-0 p-8 opacity-0 group-hover:opacity-100 transition-opacity duration-300 translate-x-4 group-hover:translate-x-0">
              <ArrowRight className="text-sky-500" size={32} />
            </div>
            
            <div className="w-16 h-16 bg-gradient-to-br from-amber-400 to-amber-600 rounded-2xl flex items-center justify-center mb-8 shadow-xl shadow-amber-500/20 group-hover:scale-110 transition-transform duration-300">
               <UserCog className="text-indigo-500" size={32} />
            </div>
            
            <h2 className="text-2xl font-bold text-slate-700 mb-3 group-hover:text-indigo-500 transition-colors">Masuk Sebagai Admin</h2>
            <p className="text-slate-500 leading-relaxed font-medium">
              Akses analitik penuh, grafik transparansi, ekspor laporan, dan manajemen sistem tingkat lanjut.
            </p>
          </motion.button>

          <motion.button
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.4 }}
            onClick={() => onSelectRole("bendahara")}
            className="group w-full glass p-8 md:p-10 rounded-[32px] text-left float-shadow hover:glow-sky transition-all duration-300 border border-slate-200 relative overflow-hidden"
          >
            <div className="absolute top-0 right-0 p-8 opacity-0 group-hover:opacity-100 transition-opacity duration-300 translate-x-4 group-hover:translate-x-0">
              <ArrowRight className="text-sky-500" size={32} />
            </div>
            
            <div className="w-16 h-16 bg-gradient-to-br from-sky-400 to-indigo-400 rounded-2xl flex items-center justify-center mb-8 shadow-xl shadow-sky-600/20 group-hover:scale-110 transition-transform duration-300">
               <Wallet className="text-slate-700" size={32} />
            </div>
            
            <h2 className="text-2xl font-bold text-slate-700 mb-3 group-hover:text-indigo-500 transition-colors">Masuk Sebagai Bendahara</h2>
            <p className="text-slate-500 leading-relaxed font-medium">
              Akses khusus untuk pencatatan uang masuk, pengeluaran kas, dan rekap harian warga.
            </p>
          </motion.button>
        </div>
      </div>
    </div>
  );
}
