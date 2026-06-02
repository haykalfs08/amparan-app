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

  // Make green gradients more modern and blueish/cyan
  content = content.replace(/from-emerald-500 to-emerald-600/g, 'from-teal-400 to-cyan-500');
  content = content.replace(/from-emerald-500 to-teal-500/g, 'from-teal-400 to-cyan-500');
  content = content.replace(/bg-emerald-500/g, 'bg-teal-500');
  content = content.replace(/bg-emerald-600/g, 'bg-teal-600');
  content = content.replace(/text-emerald-500/g, 'text-teal-500');
  content = content.replace(/text-emerald-600/g, 'text-teal-600');
  content = content.replace(/shadow-emerald-500/g, 'shadow-teal-500');
  content = content.replace(/shadow-emerald-900/g, 'shadow-teal-900');
  
  if (content !== original) {
    fs.writeFileSync(filepath, content, 'utf8');
    console.log(`Enhanced in ${filepath}`);
  }
});
