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

// 1. Fix CSS
let cssPath = './src/index.css';
let css = fs.readFileSync(cssPath, 'utf8');

css = css.replace(/rgba\(255, 255, 255, 0\.05\)/g, 'rgba(255, 255, 255, 0.7)');
css = css.replace(/bg-white\/5 backdrop-blur-xl border border-white\/5/g, 'bg-white/70 backdrop-blur-xl border border-white/60');
css = css.replace(/--bg: #030712;/g, '--bg: #f8fafc;');
css = css.replace(/--text: #f8fafc;/g, '--text: #0f172a;');
css = css.replace(/--muted: #94a3b8;/g, '--muted: #64748b;');
css = css.replace(/bg-\[\#030712\] text-slate-100/g, 'bg-[#f8fafc] text-slate-900');

css = css.replace(/rgba\(16,185,129,0\.12\)/g, 'rgba(16,185,129,0.08)');
css = css.replace(/rgba\(56,189,248,0\.1\)/g, 'rgba(56,189,248,0.05)');
css = css.replace(/rgba\(255,255,255,0\.02\)/g, 'rgba(255,255,255,0.7)');
css = css.replace(/#050505/g, '#f8fafc');

// Float Card
css = css.replace(/background: rgba\(255, 255, 255, 0\.04\);/g, 'background: rgba(255, 255, 255, 0.7);');
css = css.replace(/border: 1px solid rgba\(255, 255, 255, 0\.08\);/g, 'border: 1px solid rgba(255, 255, 255, 0.45);');
// Neon glass
css = css.replace(/background: rgba\(255, 255, 255, 0\.02\);/g, 'background: rgba(255, 255, 255, 0.6);');
css = css.replace(/border: 1px solid rgba\(255, 255, 255, 0\.05\);/g, 'border: 1px solid rgba(255, 255, 255, 0.5);');

css = css.replace(/background: rgba\(5, 5, 5, 0\.4\);/g, 'background: rgba(255, 255, 255, 0.55);');
css = css.replace(/background: rgba\(255, 255, 255, 0\.03\);/g, 'background: rgba(255, 255, 255, 0.65);');

fs.writeFileSync(cssPath, css);

walkDir('./src', (filepath) => {
  if (!filepath.endsWith('.tsx')) return;
  let content = fs.readFileSync(filepath, 'utf8');
  let original = content;

  // text colors
  content = content.replace(/text-slate-100/g, 'text-slate-800');
  content = content.replace(/text-slate-300/g, 'text-slate-700');
  content = content.replace(/text-slate-400/g, 'text-slate-600');
  content = content.replace(/text-white/g, 'text-slate-900'); // Careful but generally ok in titles
  
  // Need to fix btn-premium text-white back (since btn usually has text-white instead of slate-900)
  // Or just leave it as text-slate-900? Button with green bg should be text-white!
  // We can fix buttons below
  
  // some other values
  content = content.replace(/bg-white\/5/g, 'bg-white/60');
  content = content.replace(/bg-white\/10/g, 'bg-slate-50');
  content = content.replace(/border-white\/10/g, 'border-slate-200');
  content = content.replace(/border-white\/5/g, 'border-white/60');
  
  content = content.replace(/bg-\[\#030712\]/g, 'bg-[#f8fafc]');
  
  // tooltip and axis colors back to light
  content = content.replace(/rgba\(5,5,5,0\.85\)/g, 'rgba(255,255,255,0.85)');
  content = content.replace(/#f8fafc/g, '#0f172a');
  content = content.replace(/#94a3b8/g, '#64748b');

  // Specific fix for btn-premium text
  content = content.replace(/btn-premium([^>]+)text-slate-900/g, 'btn-premium$1text-white');
  content = content.replace(/bg-amber-500\/10 hover:bg-amber-500\/20 text-amber-400/g, 'bg-amber-500 text-white');
  content = content.replace(/bg-emerald-500\/20 text-emerald-400/g, 'bg-emerald-100 text-emerald-600');
  content = content.replace(/bg-rose-500\/20 text-rose-400/g, 'bg-red-100 text-red-600');
  content = content.replace(/text-emerald-400/g, 'text-emerald-600');
  content = content.replace(/text-rose-400/g, 'text-red-500');

  if (content !== original) {
    fs.writeFileSync(filepath, content, 'utf8');
    console.log(`Reverted ${filepath}`);
  }
});
