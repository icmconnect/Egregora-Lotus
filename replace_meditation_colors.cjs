const fs = require('fs');

let content = fs.readFileSync('src/pages/Meditation.tsx', 'utf8');

// #00f2ff -> var(--color-neon-cyan) which is gold
// #bc13fe -> var(--color-violet-purple) which is green completion
content = content.replace(/#00f2ff/g, 'var(--color-neon-cyan)');
content = content.replace(/#bc13fe/g, 'var(--color-violet-purple)');

fs.writeFileSync('src/pages/Meditation.tsx', content);
console.log('updated meditation colors');
