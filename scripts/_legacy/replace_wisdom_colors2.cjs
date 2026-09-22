const fs = require('fs');

let content = fs.readFileSync('src/pages/Wisdom.tsx', 'utf8');

// replace text-gold-amber with text-[var(--color-neon-cyan)]
content = content.replace(/text-gold-amber/g, 'text-[var(--color-neon-cyan)]');
// replace bg-gold-amber with bg-[var(--color-neon-cyan)]
content = content.replace(/bg-gold-amber/g, 'bg-[var(--color-neon-cyan)]');
// replace border-gold-amber with border-[var(--color-neon-cyan)]
content = content.replace(/border-gold-amber/g, 'border-[var(--color-neon-cyan)]');


fs.writeFileSync('src/pages/Wisdom.tsx', content);
console.log('updated wisdom colors 2');
