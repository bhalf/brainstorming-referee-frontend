#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { findHardcodedLiterals } from './find-literals.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, '..', '..');
const baselinePath = path.join(__dirname, 'baseline.json');

/** Directories whose JSX is enforced. Extend this list as more areas adopt i18n. */
const SCOPE_DIRS = ['app/admin', 'components'];
const SKIP = /\.(test|spec|stories)\.[jt]sx?$/;

function listTsxFiles(dir) {
  const abs = path.join(repoRoot, dir);
  if (!fs.existsSync(abs)) return [];
  return fs
    .readdirSync(abs, { recursive: true })
    .map((entry) => path.join(dir, entry.toString()))
    .filter((rel) => rel.endsWith('.tsx') && !SKIP.test(rel))
    .sort();
}

function scanRepo() {
  const byFile = {};
  for (const dir of SCOPE_DIRS) {
    for (const rel of listTsxFiles(dir)) {
      const source = fs.readFileSync(path.join(repoRoot, rel), 'utf8');
      const literals = findHardcodedLiterals(source, rel);
      if (literals.length) byFile[rel] = literals;
    }
  }
  return byFile;
}

function uniqueTexts(literals) {
  return [...new Set(literals.map((l) => l.text))].sort();
}

function loadBaseline() {
  if (!fs.existsSync(baselinePath)) return { files: {} };
  return JSON.parse(fs.readFileSync(baselinePath, 'utf8'));
}

function writeBaseline(scan) {
  const files = {};
  for (const [rel, literals] of Object.entries(scan)) files[rel] = uniqueTexts(literals);
  const baseline = {
    description:
      'Allowed pre-existing hardcoded UI literals in admin scope. New entries here require justification; the SWI-605 guard fails on any literal NOT listed here. Regenerate with `npm run lint:i18n -- --update`.',
    generatedAt: new Date().toISOString().slice(0, 10),
    files,
  };
  fs.writeFileSync(baselinePath, JSON.stringify(baseline, null, 2) + '\n');
  const count = Object.values(files).reduce((n, arr) => n + arr.length, 0);
  console.log(`i18n guard: baseline updated — ${count} literal(s) across ${Object.keys(files).length} file(s).`);
}

function check(scan) {
  const baseline = loadBaseline();
  const violations = [];
  for (const [rel, literals] of Object.entries(scan)) {
    const allowed = new Set(baseline.files[rel] ?? []);
    for (const literal of literals) {
      if (!allowed.has(literal.text)) violations.push({ rel, ...literal });
    }
  }

  if (violations.length === 0) {
    console.log('i18n guard: OK — no new hardcoded UI text in admin scope.');
    return 0;
  }

  console.error(`i18n guard: found ${violations.length} new hardcoded UI literal(s):\n`);
  for (const v of violations) {
    const where = v.kind === 'attribute' ? `${v.attribute}=` : 'text';
    console.error(`  ${v.rel}:${v.line}  [${where}]  "${v.text}"`);
  }
  console.error(
    '\nUse a translation lookup (e.g. formCopy/t) instead of literal text.\n' +
      'For an intentional non-UI literal, add `// i18n-ignore` on the line.\n' +
      'If this is pre-existing code being moved, run `npm run lint:i18n -- --update` to refresh the baseline.',
  );
  return 1;
}

const scan = scanRepo();
if (process.argv.includes('--update')) {
  writeBaseline(scan);
  process.exit(0);
}
process.exit(check(scan));
