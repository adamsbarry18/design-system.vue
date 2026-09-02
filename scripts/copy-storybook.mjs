import { cpSync, existsSync, mkdirSync } from 'node:fs';
import { resolve } from 'node:path';

const source = resolve('storybook-static');
const dest = resolve('dist/storybook');

if (!existsSync(source)) {
  console.error('storybook-static introuvable. Lancez d’abord npm run build-storybook.');
  process.exit(1);
}

mkdirSync(resolve('dist'), { recursive: true });
cpSync(source, dest, { recursive: true, force: true });
console.log('Storybook copié vers dist/storybook');
