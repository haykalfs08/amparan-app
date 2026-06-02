import fs from 'fs';
import path from 'path';

function walkDir(dir: string, callback: (filepath: string) => void) {
  fs.readdirSync(dir).forEach(f => {
    const dirPath = path.join(dir, f);
    if (fs.statSync(dirPath).isDirectory()) {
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

  // Let's change standard colors to soft blue (sky-500) and soft indigo/purple (indigo-400)
  // Instead of teal/cyan gradients, let's use sky to indigo for that elegant touch, exactly matching btn-premium.
  content = content.replace(/from-teal-400 to-cyan-500/g, 'from-sky-400 to-indigo-400');
  content = content.replace(/from-sky-500 to-sky-600/g, 'from-sky-400 to-indigo-500'); // Some remnants possibly
  
  // Update bg variants
  content = content.replace(/bg-teal-500/g, 'bg-sky-500');
  content = content.replace(/bg-teal-600/g, 'bg-indigo-500');
  
  // text variants
  content = content.replace(/text-teal-500/g, 'text-sky-500');
  content = content.replace(/text-teal-600/g, 'text-indigo-500');
  
  // shadows
  content = content.replace(/shadow-teal-500/g, 'shadow-indigo-500');
  content = content.replace(/shadow-teal-900/g, 'shadow-indigo-900');

  // Some components had bg-emerald-100 or text-emerald-700
  content = content.replace(/bg-emerald-100/g, 'bg-sky-100');
  content = content.replace(/text-emerald-700/g, 'text-indigo-600');
  content = content.replace(/border-emerald-200/g, 'border-sky-200');
  content = content.replace(/bg-emerald-50/g, 'bg-sky-50');

  // For focus outlines
  content = content.replace(/focus:ring-emerald-500\/10/g, 'focus:ring-indigo-500/10');
  content = content.replace(/focus:border-emerald-500/g, 'focus:border-indigo-400');
  content = content.replace(/focus:border-teal-500/g, 'focus:border-indigo-400');
  content = content.replace(/group-hover:text-emerald-600/g, 'group-hover:text-indigo-500');

  // Active menu hover:bg-rose-50 can become hover:bg-sky-50
  content = content.replace(/hover:bg-rose-50/g, 'hover:bg-sky-50');
  
  if (content !== original) {
    fs.writeFileSync(filepath, content, 'utf8');
    console.log(`Soft premium colors updated in ${filepath}`);
  }
});
