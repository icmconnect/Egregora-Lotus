const fs = require('fs');

let content = fs.readFileSync('src/components/Layout.tsx', 'utf8');

const newNav = `const MOBILE_NAV_ITEMS = [
  { path: '/app', icon: Compass, label: 'Jornada' },
  { path: '/app/modulo-1', icon: Sparkles, label: 'Oráculo' },
  { path: '/app/meditacao', icon: Headphones, label: 'Meditação' },
];`;

const replacementNav = `const MOBILE_NAV_ITEMS = [
  { path: '/app', icon: Target, label: 'Início' },
  { path: '/app/modulo-1', icon: Compass, label: 'Módulos' },
  { path: '/app/meditacao', icon: Headphones, label: 'Meditações' },
];`;

content = content.replace(newNav, replacementNav);

if (!content.includes('import { Target')) {
  content = content.replace("import { \n  Activity,", "import { \n  Activity,\n  Target,");
}


fs.writeFileSync('src/components/Layout.tsx', content);
console.log('updated layout');
