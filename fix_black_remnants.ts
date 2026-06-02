import fs from 'fs';
import path from 'path';

function walkDir(dir: string, callback: (filepath: string) => void) {
  fs.readdirSync(dir).forEach(f => {
    const dirPath = path.join(dir, f);
    if (fs.statSync(dirPath).isDirectory()) {
      walkDir(dirPath, callback);
    } else {
      if (dirPath.endsWith('.tsx') || dirPath.endsWith('.css')) {
        callback(dirPath);
      }
    }
  });
}

walkDir('./src', (filepath) => {
  let content = fs.readFileSync(filepath, 'utf8');
  let original = content;

  // KasManagementPage fix duplicated hover classes
  content = content.replace(/className="bg-emerald-600 text-white hover:bg-emerald-700 hover:scale-105 active:scale-95 transition-all p-3 rounded-2xl float-shadow hover:bg-slate-800 hover:scale-105 active:scale-95 transition-all"/g, 'className="bg-emerald-500 text-white hover:bg-emerald-600 p-3 rounded-2xl float-shadow hover:scale-105 active:scale-95 transition-all"');

  // RoleSelectionPage black gradient icon
  content = content.replace(/from-slate-800 to-slate-900/g, 'from-amber-400 to-amber-600');
  content = content.replace(/shadow-slate-900\/20/g, 'shadow-amber-500/20');
  
  // RiwayatTransaksiPage black gradient icon
  content = content.replace(/from-slate-700 to-slate-900/g, 'from-blue-500 to-indigo-600');
  content = content.replace(/shadow-slate-900\/30/g, 'shadow-blue-500/30');

  // App.tsx user profile box
  content = content.replace(/bg-slate-800 border border-slate-600 flex items-center justify-center font-bold shadow-inner/g, 'bg-emerald-100 border border-emerald-200 text-emerald-700 flex items-center justify-center font-bold shadow-inner');
  content = content.replace(/hover:bg-slate-800/g, 'hover:bg-rose-50');
  content = content.replace(/glass-dark/g, 'glass');

  if (content !== original) {
    fs.writeFileSync(filepath, content, 'utf8');
    console.log(`Cleaned up black in ${filepath}`);
  }
});
