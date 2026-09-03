const fs = require('fs');

let content = fs.readFileSync('src/pages/Module1.tsx', 'utf8');

content = content.replace(/bg-neon-cyan text-white/g, 'bg-[var(--color-neon-cyan)] text-quantum-bg font-bold');

fs.writeFileSync('src/pages/Module1.tsx', content);
console.log('updated module 1 color');
