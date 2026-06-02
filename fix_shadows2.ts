import fs from 'fs';

let css = fs.readFileSync('src/index.css', 'utf8');

// Update variables
css = css.replace(/--shadow-sm: 2px 2px 5px rgba\(0,0,0,0\.04\), -2px -2px 5px rgba\(255,255,255,0\.95\);/g, '--shadow-sm: 4px 4px 8px rgba(0,0,0,0.04), -4px -4px 8px rgba(255,255,255,0.92);');
css = css.replace(/--shadow: 4px 4px 10px rgba\(0,0,0,0\.06\), -4px -4px 10px rgba\(255,255,255,0\.95\);/g, '--shadow: 6px 6px 14px rgba(0,0,0,0.05), -6px -6px 14px rgba(255,255,255,0.92);');
css = css.replace(/--shadow-md: 4px 4px 10px rgba\(0,0,0,0\.06\), -4px -4px 10px rgba\(255,255,255,0\.95\);/g, '--shadow-md: 8px 8px 18px rgba(0,0,0,0.06), -8px -8px 18px rgba(255,255,255,0.92);');
css = css.replace(/--shadow-lg: 8px 8px 18px rgba\(0,0,0,0\.08\), -8px -8px 18px rgba\(255,255,255,0\.95\);/g, '--shadow-lg: 10px 10px 22px rgba(0,0,0,0.07), -10px -10px 22px rgba(255,255,255,0.92);');
css = css.replace(/--shadow-xl: 12px 12px 24px rgba\(0,0,0,0\.08\), -12px -12px 24px rgba\(255,255,255,1\);/g, '--shadow-xl: 14px 14px 28px rgba(0,0,0,0.08), -14px -14px 28px rgba(255,255,255,0.95);');
css = css.replace(/--shadow-2xl: 16px 16px 32px rgba\(0,0,0,0\.08\), -16px -16px 32px rgba\(255,255,255,1\);/g, '--shadow-2xl: 18px 18px 36px rgba(0,0,0,0.09), -18px -18px 36px rgba(255,255,255,0.95);');
css = css.replace(/--shadow-inner: inset 4px 4px 8px rgba\(0,0,0,0\.06\), inset -4px -4px 8px rgba\(255,255,255,0\.95\);/g, '--shadow-inner: inset 4px 4px 8px rgba(0,0,0,0.06), inset -4px -4px 8px rgba(255,255,255,0.95);');


css = css.replace(/8px 8px 18px rgba\(0,0,0,0\.08\)/g, '10px 10px 20px rgba(0,0,0,0.08)');
css = css.replace(/-8px -8px 18px rgba\(255,255,255,0\.95\)/g, '-10px -10px 20px rgba(255,255,255,0.92)');

css = css.replace(/12px 12px 24px rgba\(0,0,0,0\.10\)/g, '14px 14px 28px rgba(0,0,0,0.1)');
css = css.replace(/-12px -12px 24px rgba\(255, 255, 255, 1\)/g, '-14px -14px 28px rgba(255, 255, 255, 0.95)');

fs.writeFileSync('src/index.css', css, 'utf8');
