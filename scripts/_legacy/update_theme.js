const fs = require('fs');

function updateCSS() {
    let css = fs.readFileSync('src/index.css', 'utf8');
    
    css = css.replace(/--color-quantum-bg: .*/, '--color-quantum-bg: #0f1c18;');
    css = css.replace(/--color-quantum-card: .*/, '--color-quantum-card: #172a24;');
    css = css.replace(/--color-quantum-border: .*/, '--color-quantum-border: #26423a;');
    css = css.replace(/--color-neon-cyan: .*/, '--color-neon-cyan: #d4af37;');
    css = css.replace(/--color-gold-amber: .*/, '--color-gold-amber: #f3e5ab;');
    css = css.replace(/--color-violet-purple: .*/, '--color-violet-purple: #4e9f3d;'); // using success color here or we can just keep the structure and change the hex
    css = css.replace(/--color-text-main: .*/, '--color-text-main: #f4f4f1;');
    css = css.replace(/--color-text-muted: .*/, '--color-text-muted: #b0bfc0;');
    
    fs.writeFileSync('src/index.css', css);
}

updateCSS();
console.log('CSS updated');
