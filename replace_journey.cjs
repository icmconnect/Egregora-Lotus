const fs = require('fs');

let content = fs.readFileSync('src/components/JourneyFunnel.tsx', 'utf8');

content = content.replace(/text-emerald-400/g, 'text-[var(--color-violet-purple)]');
content = content.replace(/text-emerald-500/g, 'text-[var(--color-violet-purple)]');
content = content.replace(/bg-emerald-500/g, 'bg-[var(--color-violet-purple)]');
content = content.replace(/border-emerald-500/g, 'border-[var(--color-violet-purple)]');

fs.writeFileSync('src/components/JourneyFunnel.tsx', content);
console.log('updated journey');
