const fs = require('fs');

let content = fs.readFileSync('src/pages/Dashboard.tsx', 'utf8');

content = content.replace(/#8C99B2/g, 'var(--color-text-muted)');
content = content.replace(/#121520/g, 'var(--color-quantum-card)');
content = content.replace(/#1E2436/g, 'var(--color-quantum-border)');

fs.writeFileSync('src/pages/Dashboard.tsx', content);
console.log('updated chart colors');
