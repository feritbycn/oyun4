// Tek dosyalık oyunu üretir: npm install && node derle.mjs
import { build } from 'esbuild'; import { readFileSync, writeFileSync } from 'fs';
const test = process.argv.includes('--test');
const r = await build({ entryPoints: ['main.js'], bundle: true, minify: !test, format: 'iife', target: 'es2021', write: false, legalComments: 'inline', define: { HATA_AYIKLA: String(test) } });
const html = readFileSync('sablon.html', 'utf8').replace('/*KOD*/', () => r.outputFiles[0].text.replaceAll('</script', '<\\/script'));
for (const y of test ? ['test.html'] : process.argv.slice(2).length ? process.argv.slice(2) : ['../index.html']) writeFileSync(y, html);
console.log((html.length / 1024).toFixed(0) + ' KB');
