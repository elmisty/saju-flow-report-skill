import { existsSync } from 'node:fs';
import { mkdir, unlink } from 'node:fs/promises';
import { dirname, resolve, join } from 'node:path';
import { tmpdir } from 'node:os';
import { spawnSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';

const [reportArg, pdfArg, htmlArg] = process.argv.slice(2);
if (!reportArg || !pdfArg) {
  console.error('Usage: node scripts/generate-pdf.mjs REPORT.json OUTPUT.pdf [TEMP.html]');
  process.exit(2);
}

const here = dirname(fileURLToPath(import.meta.url));
const buildScript = resolve(here, 'build-saju-flow-pdf.mjs');
const reportPath = resolve(reportArg);
const pdfPath = resolve(pdfArg);
const htmlPath = resolve(htmlArg || join(tmpdir(), `saju-flow-report-${Date.now()}.html`));
await mkdir(dirname(pdfPath), { recursive: true });
await mkdir(dirname(htmlPath), { recursive: true });

const built = spawnSync(process.execPath, [buildScript, reportPath, htmlPath], { encoding: 'utf8', windowsHide: true });
if (built.status !== 0) {
  process.stderr.write(built.stderr || 'HTML generation failed.\n');
  process.exit(built.status || 1);
}

const chromeCandidates = process.platform === 'win32'
  ? [
      process.env['PROGRAMFILES'] && `${process.env['PROGRAMFILES']}\\Google\\Chrome\\Application\\chrome.exe`,
      process.env['PROGRAMFILES(X86)'] && `${process.env['PROGRAMFILES(X86)']}\\Google\\Chrome\\Application\\chrome.exe`,
      process.env.LOCALAPPDATA && `${process.env.LOCALAPPDATA}\\Google\\Chrome\\Application\\chrome.exe`
    ].filter(Boolean)
  : ['google-chrome', 'chromium', 'chromium-browser'];
const configuredChrome = process.env.CHROME_BIN;
let chrome = configuredChrome || chromeCandidates.find(candidate => {
  if (process.platform === 'win32') return existsSync(candidate);
  return spawnSync('which', [candidate], { stdio: 'ignore' }).status === 0;
});
if (!chrome) {
  console.error('Google Chrome or Chromium is required to render the PDF. The intermediate HTML is available at ' + htmlPath);
  process.exit(3);
}

const profile = resolve(join(tmpdir(), `saju-flow-pdf-profile-${Date.now()}`));
const fileUrl = pathToFileURL(htmlPath).href;
const printed = spawnSync(chrome, [
  '--headless=new', '--disable-gpu', '--no-sandbox', '--no-pdf-header-footer',
  `--user-data-dir=${profile}`, `--print-to-pdf=${pdfPath}`, fileUrl
], { encoding: 'utf8', windowsHide: true });
if (printed.status !== 0) {
  process.stderr.write(printed.stderr || 'Chrome PDF rendering failed.\n');
  process.exit(printed.status || 1);
}
if (!htmlArg) await unlink(htmlPath).catch(() => {});
console.log(pdfPath);
