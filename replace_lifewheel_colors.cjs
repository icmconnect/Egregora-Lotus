const fs = require('fs');

let content = fs.readFileSync('src/components/LifeWheel.tsx', 'utf8');

content = content.replace(/#121520/g, 'var(--color-quantum-card)');
content = content.replace(/#1E2436/g, 'var(--color-quantum-border)');
content = content.replace(/#00f2ff/g, 'var(--color-neon-cyan)');
content = content.replace(/#00F2FE/g, 'var(--color-neon-cyan)');
content = content.replace(/neon-cyan/g, '[var(--color-neon-cyan)]');
// revert the ones we just messed up
content = content.replace(/\[var\(--color-\[var\(--color-neon-cyan\)\]\)\]/g, '[var(--color-neon-cyan)]');

fs.writeFileSync('src/components/LifeWheel.tsx', content);
console.log('updated life wheel');
