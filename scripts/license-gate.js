#!/usr/bin/env node
/**
 * License Compliance Gate
 * - Fails if any dependency license matches denylist
 * - Prints suggestions and a compact summary
 *
 * Usage:
 *   node scripts/license-gate.js --report <file.json> --allow license-allowlist.txt --deny license-denylist.txt
 */

const fs = require('fs');
const path = require('path');

function readList(filePath) {
  if (!fs.existsSync(filePath)) return [];
  return fs.readFileSync(filePath, 'utf8')
    .split(/\r?\n/)
    .map(s => s.trim())
    .filter(Boolean);
}

function normalizeLicense(lic) {
  // Flatten common formats like "(MIT OR Apache-2.0)" -> ["MIT","Apache-2.0"]
  if (!lic) return [];
  const cleaned = lic.replace(/[()]/g, '').replace(/\s+/g, ' ').trim();
  return cleaned
    .split(/\s+(?:AND|OR|\|\||\&\&)\s+/i)
    .map(s => s.trim())
    .filter(Boolean);
}

function parseArgs(argv) {
  const args = {};
  for (let i = 2; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--report') args.report = argv[++i];
    else if (a === '--allow') args.allow = argv[++i];
    else if (a === '--deny') args.deny = argv[++i];
  }
  if (!args.report || !args.deny) {
    console.error('Usage: node scripts/license-gate.js --report <file.json> --allow <allow.txt> --deny <deny.txt>');
    process.exit(2);
  }
  return args;
}

function loadReport(file) {
  if (!fs.existsSync(file)) {
    console.error(`Report not found: ${file}`);
    process.exit(2);
  }
  const raw = fs.readFileSync(file, 'utf8');
  try {
    return JSON.parse(raw);
  } catch (e) {
    console.error(`Failed to parse JSON report at ${file}: ${e.message}`);
    process.exit(2);
  }
}

function suggestionFor(license) {
  // Lightweight, license-based hints to satisfy "suggest a safe replacement dependency"
  const hints = {
    'GPL-3.0': 'Prefer MIT/Apache-2.0 alternatives (e.g., date-fns, lodash, axios).',
    'GPL-3.0-only': 'Prefer MIT/Apache-2.0 alternatives.',
    'AGPL-3.0': 'Avoid AGPL in distributed apps; seek MIT/Apache-2.0 alternative.',
    'AGPL-3.0-only': 'Avoid AGPL in distributed apps; seek MIT/Apache-2.0 alternative.',
    'LGPL-3.0': 'Consider a permissive alternative (MIT/Apache-2.0) to simplify distribution.',
    'LGPL-3.0-only': 'Consider a permissive alternative (MIT/Apache-2.0) to simplify distribution.',
    'SSPL-1.0': 'SSPL is not OSI-approved; pick an MIT/Apache-2.0 alternative.'
  };
  return hints[license] || 'Select an alternative under MIT/Apache-2.0/BSD/ISC where possible.';
}

(function main() {
  const { report, allow, deny } = parseArgs(process.argv);
  const allowlist = new Set(readList(allow)); // currently informational
  const denylist = new Set(readList(deny));
  const data = loadReport(report);

  const violations = [];

  for (const [pkg, info] of Object.entries(data)) {
    const licField = info.licenses || info.license || '';
    const licenses = normalizeLicense(licField);
    if (licenses.length === 0) {
      // Unknown license -> treat as violation unless explicitly allowed as "UNLICENSED"
      violations.push({ pkg, license: 'UNKNOWN', why: 'Unknown/No license detected' });
      continue;
    }

    for (const lic of licenses) {
      if (denylist.has(lic)) {
        violations.push({ pkg, license: lic, why: 'License on deny list' });
      }
    }
  }

  if (violations.length > 0) {
    console.error('❌ License Compliance Gate FAILED — disallowed licenses detected:\n');
    for (const v of violations) {
      console.error(` - ${v.pkg} → ${v.license} (${v.why})`);
      console.error(`   Suggestion: ${suggestionFor(v.license)}`);
    }
    console.error('\nTo fix: replace offending dependencies with permissive-license alternatives (MIT/Apache-2.0/BSD/ISC).');
    process.exit(1);
  }

  console.log('✅ License Compliance Gate PASSED — no disallowed licenses found.');
})();
