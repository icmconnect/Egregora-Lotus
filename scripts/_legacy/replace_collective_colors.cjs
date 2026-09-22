const fs = require('fs');

let content = fs.readFileSync('src/components/CollectiveFieldWidget.tsx', 'utf8');

// replace purples and cyans with golds and greens
content = content.replace(/from-purple-900\/30 via-black to-cyan-900\/30/g, 'from-[var(--color-quantum-border)]\/40 to-[var(--color-quantum-bg)]\/80');
content = content.replace(/bg-cyan-500\/10 border border-cyan-500\/30/g, 'bg-[var(--color-gold-amber)]\/10 border border-[var(--color-gold-amber)]\/30');
content = content.replace(/text-neon-cyan/g, 'text-[var(--color-neon-cyan)]');
content = content.replace(/bg-emerald-400/g, 'bg-[var(--color-violet-purple)]');
content = content.replace(/bg-emerald-500\/20 text-emerald-300 border border-emerald-500\/40/g, 'bg-[var(--color-violet-purple)]\/20 text-[var(--color-violet-purple)] border border-[var(--color-violet-purple)]\/40');
content = content.replace(/from-cyan-500 to-purple-600 hover:from-cyan-400 hover:to-purple-500/g, 'bg-[var(--color-neon-cyan)] hover:bg-[var(--color-gold-amber)]');
content = content.replace(/shadow-cyan-500\/20/g, 'shadow-[var(--color-neon-cyan)]\/20');
content = content.replace(/text-purple-300/g, 'text-[var(--color-text-main)]');
content = content.replace(/text-purple-400/g, 'text-[var(--color-text-main)]');
content = content.replace(/text-gold-amber/g, 'text-[var(--color-neon-cyan)]');


fs.writeFileSync('src/components/CollectiveFieldWidget.tsx', content);
console.log('updated collective widget');
