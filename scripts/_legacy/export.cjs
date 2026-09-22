const fs = require('fs');
const path = require('path');

const output = 'public/project-export.txt';
const ignoreDirs = ['node_modules', 'dist', '.git', '.aistudio', 'assets'];
const includeExts = ['.ts', '.tsx', '.html', '.css', '.json', '.md', '.rules'];
const ignoreFiles = ['package-lock.json', 'bun.lock', 'project-export.txt'];

let content = '# Egrégora Quinto Caminho - Full Project Codebase\nGenerated for AI Context Analysis\n\n';

function walkDir(dir, callback) {
    fs.readdirSync(dir).forEach(f => {
        let dirPath = path.join(dir, f);
        let isDirectory = fs.statSync(dirPath).isDirectory();
        if (isDirectory) {
            if (!ignoreDirs.includes(f)) {
                walkDir(dirPath, callback);
            }
        } else {
            callback(path.join(dir, f));
        }
    });
}

const filesToInclude = [];
walkDir('.', function(filePath) {
    if (ignoreFiles.includes(path.basename(filePath))) return;
    if (includeExts.includes(path.extname(filePath)) || path.basename(filePath) === 'firestore.rules') {
        filesToInclude.push(filePath);
    }
});

content += `## File Tree\n\`\`\`\n${filesToInclude.join('\n')}\n\`\`\`\n\n`;
content += '## File Contents\n\n';

filesToInclude.forEach(f => {
    content += `### File: ${f}\n\`\`\`\n`;
    try {
        content += fs.readFileSync(f, 'utf8');
    } catch(e) {}
    content += `\n\`\`\`\n\n`;
});

fs.writeFileSync(output, content);
console.log('Export successful');
