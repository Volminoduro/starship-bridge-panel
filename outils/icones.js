// Regroupe les seules icônes utilisées dans public/icones.js. À relancer après une modification de textes.js.
import fs from 'node:fs';
import { TEXTES } from '../public/textes.js';
const noms = [...new Set([...Object.values(TEXTES).map(x => x.icone), 'layout-grid', 'chevron-left', 'monitor'])].filter(Boolean).sort();
const lire = n => fs.readFileSync(`node_modules/lucide-static/icons/${n}.svg`, 'utf8').replace(/<!--.*?-->/gs, '').match(/<svg[^>]*>([\s\S]*)<\/svg>/)[1].replace(/\s*\n\s*/g, '');
fs.writeFileSync('public/icones.js', `// Généré par outils/icones.js. Icônes Lucide, licence ISC : icones-licence.txt\nexport const ICONES = ${JSON.stringify(Object.fromEntries(noms.map(n => [n, lire(n)])), null, 1)};\n`);
fs.copyFileSync('node_modules/lucide-static/LICENSE', 'public/icones-licence.txt');
console.log(noms.length, 'icônes');
