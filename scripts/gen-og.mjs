// Renders scripts/og/og.html to public/og-image.png (1200×630) with headless Chrome.
// Run: npm run og   (needs Google Chrome installed; override path with CHROME=/path/to/chrome)
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const chrome = process.env.CHROME ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const html = new URL('./og/og.html', import.meta.url).href;
const out = fileURLToPath(new URL('../public/og-image.png', import.meta.url));

execFileSync(chrome, [
  '--headless=new',
  '--disable-gpu',
  '--hide-scrollbars',
  '--force-device-scale-factor=1',
  '--allow-file-access-from-files',
  '--virtual-time-budget=2000',
  '--window-size=1200,630',
  `--screenshot=${out}`,
  html,
], { stdio: 'inherit' });
console.log('wrote', out);
