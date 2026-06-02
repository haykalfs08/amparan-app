import fs from 'fs';
import path from 'path';

function walkDir(dir: string, callback: (filepath: string) => void) {
  fs.readdirSync(dir).forEach(f => {
    const dirPath = path.join(dir, f);
    const isDirectory = fs.statSync(dirPath).isDirectory();
    if (isDirectory) {
      walkDir(dirPath, callback);
    } else {
      if (dirPath.endsWith('.tsx')) {
        callback(dirPath);
      }
    }
  });
}

walkDir('./src', (filepath) => {
  let content = fs.readFileSync(filepath, 'utf8');
  let original = content;

  content = content.replace(/text-slate-800/g, 'text-slate-100');
  content = content.replace(/text-slate-900/g, 'text-white');
  content = content.replace(/text-slate-700/g, 'text-slate-300');
  content = content.replace(/text-slate-600/g, 'text-slate-400');
  content = content.replace(/text-slate-500/g, 'text-slate-400');
  content = content.replace(/text-slate-400/g, 'text-slate-500');
  
  content = content.replace(/\bbg-white\b/g, 'glass');
  // Avoid duplicating glass if it was already glass, though bg-white shouldn't be glass yet.
  
  // Handling bg-white/XX since it changes
  content = content.replace(/bg-white\/[0-9]+/g, 'bg-white/5');
  
  content = content.replace(/bg-slate-50/g, 'bg-white/5');
  content = content.replace(/bg-slate-100/g, 'bg-white/10');
  content = content.replace(/border-slate-100/g, 'border-white/10');
  content = content.replace(/border-slate-200/g, 'border-white/10');
  content = content.replace(/border-white\/60/g, 'border-white/10');

  // Some extra enhancements
  content = content.replace(/bg-white\/40/g, 'bg-white/5');
  content = content.replace(/bg-white\/30/g, 'bg-white/5');

  if (content !== original) {
    fs.writeFileSync(filepath, content, 'utf8');
    console.log(`Updated ${filepath}`);
  }
});
