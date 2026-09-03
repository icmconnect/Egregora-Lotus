const fs = require('fs');

let content = fs.readFileSync('src/pages/Module2.tsx', 'utf8');
let content1 = fs.readFileSync('src/pages/Module1.tsx', 'utf8');

content = content.replace(/bg-violet-purple text-white/g, 'bg-[var(--color-neon-cyan)] text-[var(--color-quantum-bg)]');
content = content.replace(/shadow-\[0_0_20px_rgba\(121,40,202,0\.4\)\]/g, 'shadow-[0_0_20px_rgba(212,175,55,0.4)]');

content1 = content1.replace(/bg-violet-purple text-white/g, 'bg-[var(--color-neon-cyan)] text-[var(--color-quantum-bg)]');
content1 = content1.replace(/shadow-\[0_0_20px_rgba\(121,40,202,0\.4\)\]/g, 'shadow-[0_0_20px_rgba(212,175,55,0.4)]');


fs.writeFileSync('src/pages/Module2.tsx', content);
fs.writeFileSync('src/pages/Module1.tsx', content1);
console.log('updated module 1 and 2 buttons');
