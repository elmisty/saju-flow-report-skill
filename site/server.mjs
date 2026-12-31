import { createServer } from 'node:http';
import { readFile, mkdtemp, writeFile, rm } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { tmpdir } from 'node:os';
import { spawnSync } from 'node:child_process';
import { generateReports } from './engine/scripts/fortune-engine.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const publicDir = join(here, 'public');
const pdfScript = join(here, 'engine/scripts/generate-pdf.mjs');
const port = Number(process.env.PORT || 8080);
const targetYear = Number(process.env.TARGET_YEAR || 2027);
const maxBodyBytes = Number(process.env.MAX_BODY_BYTES || 100_000);
const safeReportName = value => {
  const cleaned = String(value ?? '').normalize('NFKC').replace(/[\u0000-\u001f\u007f\\/:*?"<>|]/g, '').trim().replace(/\s+/g, ' ').slice(0, 25);
  return cleaned || '사용자';
};
let pdfBusy = false;
const securityHeaders = {
  'x-content-type-options': 'nosniff',
  'referrer-policy': 'no-referrer',
  'permissions-policy': 'camera=(), microphone=(), geolocation=()',
  'content-security-policy': "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; base-uri 'self'; frame-ancestors 'none'"
};

const json = (res, status, body) => {
  res.writeHead(status, { ...securityHeaders, 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' });
  res.end(JSON.stringify(body));
};

const readBody = request => new Promise((resolveBody, reject) => {
  let raw = '';
  request.setEncoding('utf8');
  request.on('data', chunk => {
    raw += chunk;
    if (raw.length > maxBodyBytes) reject(new Error('요청이 너무 큽니다.'));
  });
  request.on('end', () => {
    try { resolveBody(JSON.parse(raw || '{}')); }
    catch { reject(new Error('JSON 형식이 올바르지 않습니다.')); }
  });
  request.on('error', reject);
});

const normalizeInput = payload => ({
  name: String(payload.name || '').trim(),
  gender: payload.gender,
  calendarType: payload.calendarType || 'SOLAR',
  dateOfBirth: {
    year: Number(payload.year),
    month: Number(payload.month),
    day: Number(payload.day)
  },
  timeOfBirth: {
    hour: Number(payload.hour),
    minute: Number(payload.minute)
  },
  timeZone: payload.timeZone || 'Asia/Seoul',
  sect: 2,
  targetYear
});

const buildReport = payload => {
  const input = normalizeInput(payload);
  if (!input.name || !['M', 'F'].includes(input.gender)) throw new Error('이름과 성별을 확인해 주세요.');
  const { year, month, day } = input.dateOfBirth;
  const { hour, minute } = input.timeOfBirth;
  if (!Number.isInteger(year) || !Number.isInteger(month) || !Number.isInteger(day) || month < 1 || month > 12 || day < 1 || day > 31) throw new Error('생년월일을 확인해 주세요.');
  if (!Number.isInteger(hour) || !Number.isInteger(minute) || hour < 0 || hour > 23 || minute < 0 || minute > 59) throw new Error('출생 시각을 확인해 주세요.');
  return generateReports(input);
};

const sendPdf = async (res, payload) => {
  if (pdfBusy) throw new Error('PDF를 만드는 중입니다. 잠시 후 다시 시도해 주세요.');
  pdfBusy = true;
  let folder;
  try {
    const report = buildReport(payload);
    const downloadName = `${safeReportName(payload.name)}님의_사주리포트.pdf`;
    folder = await mkdtemp(join(tmpdir(), 'saju-flow-site-'));
    const reportPath = join(folder, 'report.json');
    const pdfPath = join(folder, 'report.pdf');
    await writeFile(reportPath, JSON.stringify(report, null, 2), 'utf8');
    const generated = spawnSync(process.execPath, [pdfScript, reportPath, pdfPath], { encoding: 'utf8', windowsHide: true });
    if (generated.status !== 0 || !existsSync(pdfPath)) throw new Error(generated.stderr || 'PDF 생성에 실패했습니다.');
    const bytes = await readFile(pdfPath);
    res.writeHead(200, {
      'content-type': 'application/pdf',
      'content-length': bytes.length,
      'content-disposition': `attachment; filename="saju-flow-report.pdf"; filename*=UTF-8''${encodeURIComponent(downloadName)}`,
      'cache-control': 'no-store'
    });
    res.end(bytes);
  } finally {
    if (folder) await rm(folder, { recursive: true, force: true });
    pdfBusy = false;
  }
};

const staticFiles = {
  '/': ['index.html', 'text/html; charset=utf-8'],
  '/index.html': ['index.html', 'text/html; charset=utf-8'],
  '/app.js': ['app.js', 'text/javascript; charset=utf-8'],
  '/styles.css': ['styles.css', 'text/css; charset=utf-8']
};

const server = createServer(async (request, response) => {
  try {
    const url = new URL(request.url, `http://${request.headers.host || 'localhost'}`);
    if (request.method === 'GET' && url.pathname === '/api/health') return json(response, 200, { ok: true, service: 'saju-flow-report' });
    if (request.method === 'POST' && url.pathname === '/api/report') {
      const payload = await readBody(request);
      return json(response, 200, { report: buildReport(payload) });
    }
    if (request.method === 'POST' && url.pathname === '/api/pdf') {
      const payload = await readBody(request);
      return await sendPdf(response, payload);
    }
    if (request.method === 'GET' && staticFiles[url.pathname]) {
      const [file, type] = staticFiles[url.pathname];
      const body = await readFile(join(publicDir, file));
      response.writeHead(200, { ...securityHeaders, 'content-type': type, 'cache-control': 'no-store' });
      return response.end(body);
    }
    return json(response, 404, { error: '찾을 수 없는 경로입니다.' });
  } catch (error) {
    return json(response, 400, { error: error?.message || '요청을 처리하지 못했습니다.' });
  }
});

server.listen(port, '0.0.0.0', () => console.log(`Saju Flow report site listening on ${port}`));


