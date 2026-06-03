#!/usr/bin/env node
// Installs the i18n pre-push guard into .git/hooks. Runs automatically via the
// npm `prepare` lifecycle. No-ops outside a git checkout (e.g. CI tarballs).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const hooksDir = path.join(repoRoot, '.git', 'hooks');
const hookPath = path.join(hooksDir, 'pre-push');
const MARKER = '# >>> swi-605 i18n guard >>>';

if (!fs.existsSync(path.join(repoRoot, '.git'))) process.exit(0);
fs.mkdirSync(hooksDir, { recursive: true });

const block = `${MARKER}\nnpm run lint:i18n || exit 1\n# <<< swi-605 i18n guard <<<\n`;

let contents = fs.existsSync(hookPath) ? fs.readFileSync(hookPath, 'utf8') : '';
if (contents.includes(MARKER)) process.exit(0);
if (!contents.startsWith('#!')) contents = '#!/bin/sh\n' + contents;
if (contents && !contents.endsWith('\n')) contents += '\n';
fs.writeFileSync(hookPath, contents + block);
fs.chmodSync(hookPath, 0o755);
console.log('i18n guard: installed pre-push hook.');
