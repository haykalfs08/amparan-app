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

  content = content.replace(/text-slate-800/g, 'text-slate-700');
  content = content.replace(/#0f172a/g, '#334155');

  if (content !== original) {
    fs.writeFileSync(filepath, content, 'utf8');
    console.log(`Replaced in ${filepath}`);
  }
});
