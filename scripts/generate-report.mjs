import { readFile, writeFile } from 'node:fs/promises';
import { generateReports } from './fortune-engine.mjs';
const [inputPath, outputPath] = process.argv.slice(2);
if (!inputPath) { console.error('Usage: node scripts/generate-report.mjs INPUT.json [OUTPUT.json]'); process.exit(2); }
const input = JSON.parse(await readFile(inputPath, 'utf8'));
const result = generateReports(input);
const json = JSON.stringify(result, null, 2);
if (outputPath) await writeFile(outputPath, json + '\n', 'utf8'); else console.log(json);
