// Turns the built web page into the app's page: page.mjs <dist/index.html> <out.html>
import { readFile, writeFile } from 'node:fs/promises';
const [from, to] = process.argv.slice(2), html = await readFile(from, 'utf8'), shell = await readFile(new URL('shell.js', import.meta.url), 'utf8');
if (!html.includes('</head>') || !html.includes('id="sFull"')) throw new Error('The game page changed. Check page.mjs.');
// The app is always full screen, so that button has nothing to do.
await writeFile(to, html.replace('</head>', () => `<style>#sFull{display:none}</style><script>${shell}</script></head>`));
