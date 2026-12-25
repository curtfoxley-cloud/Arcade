// Bundles everything (code, physics engine, fonts, styles) into one offline HTML file.
import { build } from 'esbuild';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
const r = p => new URL('../' + p, import.meta.url), text = p => readFile(r(p), 'utf8');
const font = async (family, weight, file) => `@font-face{font-family:${family};font-weight:${weight};src:url(data:font/woff2;base64,${(await readFile(r('node_modules/@fontsource/' + file))).toString('base64')}) format("woff2")}`;
const fonts = (await Promise.all([font('Shrikhand', 400, 'shrikhand/files/shrikhand-latin-400-normal.woff2'), ...[500, 600, 700].map(w => font('Rubik', w, `rubik/files/rubik-latin-${w}-normal.woff2`))])).join('\n');
const js = (await build({ entryPoints: [r('src/main.js').pathname], bundle: true, format: 'esm', minify: true, write: false, target: 'es2022', legalComments: 'none' })).outputFiles[0].text;
const css = await text('src/ui/style.css'), html = await text('src/index.html');
const out = html.replace('/*CSS*/', () => fonts + '\n' + css).replace('/*JS*/', () => js.replaceAll('</script', '<\\/script'));
await mkdir(r('dist/'), { recursive: true }); await writeFile(r('dist/index.html'), out); console.log(`dist/index.html ${(out.length / 1e6).toFixed(2)} MB`);
