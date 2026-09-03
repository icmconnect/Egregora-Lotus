const fs = require('fs');

let content = fs.readFileSync('src/pages/Wisdom.tsx', 'utf8');

// replace neon-cyan with [var(--color-neon-cyan)] EXCEPT when it's already inside [var(--color-neon-cyan)]
// easiest is just replacing neon-cyan with var(--color-neon-cyan) in the whole file and then deduplicating var(--color-var(--color-neon-cyan))
content = content.replace(/neon-cyan/g, '[var(--color-neon-cyan)]');
content = content.replace(/\[var\(--color-\[var\(--color-neon-cyan\)\]\)\]/g, '[var(--color-neon-cyan)]');

fs.writeFileSync('src/pages/Wisdom.tsx', content);
console.log('updated wisdom colors 3');
