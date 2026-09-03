const fs = require('fs');

let content = fs.readFileSync('src/pages/Wisdom.tsx', 'utf8');

// #ff5a5f -> var(--color-neon-cyan)
content = content.replace(/#ff5a5f/g, 'var(--color-neon-cyan)');
content = content.replace(/bg-gradient-to-r from-violet-purple\/20 to-neon-cyan\/20/g, 'bg-gradient-to-r from-[var(--color-quantum-border)]\/40 to-[var(--color-quantum-bg)]\/80');


fs.writeFileSync('src/pages/Wisdom.tsx', content);
console.log('updated wisdom colors');
