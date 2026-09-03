const fs = require('fs');

function replaceColors(filePath) {
    let content = fs.readFileSync(filePath, 'utf8');
    
    // Replace hardcoded colors with tailwind variables or semantic colors
    content = content.replace(/bg-white\/5/g, 'bg-quantum-border/50');
    content = content.replace(/border-white\/10/g, 'border-quantum-border');
    content = content.replace(/text-white\/60/g, 'text-text-muted');
    content = content.replace(/text-white\/40/g, 'text-text-muted/60');
    content = content.replace(/text-white/g, 'text-text-main');
    
    // We need to be careful with text-white if it's on a dark background (like a button)
    
    // For Dashboard.tsx specifically, it uses #00f2ff, #bc13fe, etc.
    content = content.replace(/#00f2ff/g, 'var(--color-neon-cyan)');
    content = content.replace(/#bc13fe/g, 'var(--color-violet-purple)');
    content = content.replace(/#ffd54f/g, 'var(--color-gold-amber)');
    content = content.replace(/#fb923c/g, 'var(--color-violet-purple)'); // fallback
    
    // Update routes
    content = content.replace(/'\/app\/identidade'/g, "'/app/modulo-2'");
    content = content.replace(/'\/app\/sabedoria'/g, "'/app/modulo-3'");
    
    fs.writeFileSync(filePath, content);
}

replaceColors('src/pages/Dashboard.tsx');
replaceColors('src/components/OnboardingGuide.tsx');
console.log('Colors and routes updated.');
