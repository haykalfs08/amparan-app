const fs = require('fs');

let css = fs.readFileSync('src/index.css', 'utf8');

css = css.replace(/8px 8px 18px rgba\(0,0,0,0\.10\)/g, '8px 8px 18px rgba(0,0,0,0.08)');
css = css.replace(/inset 4px 4px 8px rgba\(0,0,0,0\.08\)/g, 'inset 4px 4px 8px rgba(0,0,0,0.06)');

css = css.replace(/12px 12px 24px rgba\(0, 0, 0, 0\.12\)/g, '12px 12px 24px rgba(0,0,0,0.10)');
css = css.replace(/inset 4px 4px 8px rgba\(0,0,0,0\.10\)/g, 'inset 4px 4px 8px rgba(0,0,0,0.08)');

// btn-premium
css = css.replace(/6px 6px 12px rgba\(16, 185, 129, 0\.3\)/g, '4px 4px 10px rgba(16,185,129,0.25)');
css = css.replace(/-6px -6px 12px rgba\(255, 255, 255, 0\.95\)/g, '-4px -4px 10px rgba(255,255,255,0.95)');

// specific fix for inputs to be very soft inset
css = css.replace(/inset 4px 4px 8px rgba\(0, 0, 0, 0\.05\)/g, 'inset 4px 4px 8px rgba(0, 0, 0, 0.04)');

fs.writeFileSync('src/index.css', css, 'utf8');
