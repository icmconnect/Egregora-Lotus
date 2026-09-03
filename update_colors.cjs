const fs = require('fs');

function replaceColors(filePath) {
    let content = fs.readFileSync(filePath, 'utf8');
    
    // Replace hardcoded colors with tailwind variables or semantic colors
    content = content.replace(/bg-white\/5/g, 'bg-quantum-border/50');
    content = content.replace(/border-white\/10/g, 'border-quantum-border');
    content = content.replace(/text-white\/60/g, 'text-text-muted');
    content = content.replace(/text-white\/40/g, 'text-text-muted/60');
    // content = content.replace(/text-white/g, 'text-text-main'); // too broad, might break buttons
    
    // For Dashboard.tsx specifically, it uses #00f2ff, #bc13fe, etc.
    content = content.replace(/#00f2ff/g, 'var(--color-neon-cyan)');
    content = content.replace(/text-\[\#00f2ff\]/g, 'text-neon-cyan');
    content = content.replace(/bg-\[\#00f2ff\]/g, 'bg-neon-cyan');
    content = content.replace(/#bc13fe/g, 'var(--color-violet-purple)');
    content = content.replace(/text-\[\#bc13fe\]/g, 'text-violet-purple');
    content = content.replace(/bg-\[\#bc13fe\]/g, 'bg-violet-purple');
    content = content.replace(/#ffd54f/g, 'var(--color-gold-amber)');
    content = content.replace(/text-\[\#ffd54f\]/g, 'text-gold-amber');
    
    // Update routes
    content = content.replace(/'\/app\/identidade'/g, "'/app/modulo-2'");
    content = content.replace(/'\/app\/sabedoria'/g, "'/app/modulo-3'");
    
    fs.writeFileSync(filePath, content);
}

replaceColors('src/pages/Dashboard.tsx');
console.log('Colors and routes updated.');
