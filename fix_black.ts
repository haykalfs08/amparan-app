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

  // text-slate-900 on dark backgrounds
  content = content.replace(/from-emerald-(500|600) to-(teal|emerald)-(500|800)([^>]*)text-slate-900/g, 'from-emerald-$1 to-$2-$3$4text-white');
  content = content.replace(/bg-slate-900 text-slate-900/g, 'bg-emerald-600 text-white hover:bg-emerald-700 hover:scale-105 active:scale-95 transition-all');
  content = content.replace(/bg-emerald-(500|600|700)([^>]*)text-slate-900/g, 'bg-emerald-$1$2text-white');
  content = content.replace(/bg-gradient-to-br from-emerald-500 to-emerald-600([^>]*)text-slate-900/g, 'bg-gradient-to-br from-emerald-500 to-emerald-600$1text-white');
  
  // also change some random black elements found via grep before
  content = content.replace(/<span className="text-slate-900">/g, '<span className="text-slate-800">');
  content = content.replace(/text-slate-900/g, 'text-slate-800');

  // specific to login page
  content = content.replace(/bg-slate-900 hover:bg-slate-800 text-slate-800/g, 'bg-emerald-600 hover:bg-emerald-700 text-white');

  if (content !== original) {
    fs.writeFileSync(filepath, content, 'utf8');
    console.log(`Fixed black in ${filepath}`);
  }
});
