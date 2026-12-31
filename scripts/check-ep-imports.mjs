import fs from 'node:fs';
import path from 'node:path';

const SRC_DIR = path.resolve('src');
const EXTENSIONS = new Set(['.ts', '.js', '.vue', '.scss', '.css']);
const IMPORT_PATTERN = /(?:from\s+['"]element-plus(?:\/[^'"]*)?['"]|@use\s+['"]element-plus\/[^'"]*['"])/;

function collectFiles(dir) {
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...collectFiles(fullPath));
    } else if (EXTENSIONS.has(path.extname(entry.name))) {
      results.push(fullPath);
    }
  }
  return results;
}

const maxArgIndex = process.argv.indexOf('--max');
const maxAllowed = maxArgIndex !== -1 ? Number(process.argv[maxArgIndex + 1]) : null;

const matches = [];
for (const filePath of collectFiles(SRC_DIR)) {
  const content = fs.readFileSync(filePath, 'utf8');
  if (IMPORT_PATTERN.test(content)) {
    matches.push(path.relative(process.cwd(), filePath));
  }
}

matches.sort();

const byGroup = new Map();
for (const rel of matches) {
  const parts = rel.split(path.sep);
  const group = parts[1] === 'modules' && parts[2] === 'ui' ? `ui/${parts[3]}` : parts[1];
  byGroup.set(group, (byGroup.get(group) ?? 0) + 1);
}

console.log(`Element Plus imports found: ${matches.length} file(s)`);
for (const [group, count] of [...byGroup.entries()].sort()) {
  console.log(`  - ${group}: ${count}`);
}

if (maxAllowed !== null && Number.isFinite(maxAllowed)) {
  if (matches.length > maxAllowed) {
    console.error(
      `\nFAIL: Element Plus import count (${matches.length}) exceeds budget (--max ${maxAllowed}).`
    );
    for (const file of matches) {
      console.error(`  ${file}`);
    }
    process.exit(1);
  }
  if (matches.length < maxAllowed) {
    console.log(
      `\nTIP: Count dropped from ${maxAllowed} to ${matches.length}. Update --max in package.json!`
    );
  }
}
