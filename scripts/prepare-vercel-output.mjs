import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const dist = resolve('dist');
const outputDir = resolve('.vercel/output');
const outputStatic = resolve(outputDir, 'static');

if (!existsSync(dist)) {
  console.error('dist/ introuvable. Lancez d’abord le build (npm run build:app + Storybook).');
  process.exit(1);
}

rmSync(outputDir, { recursive: true, force: true });
mkdirSync(outputStatic, { recursive: true });
cpSync(dist, outputStatic, { recursive: true, force: true });

const config = {
  version: 3,
  routes: [
    {
      src: '^/storybook$',
      status: 308,
      headers: { Location: '/storybook/' },
    },
    { handle: 'filesystem' },
    {
      src: '^/storybook(?:/.*)?$',
      dest: '/storybook/index.html',
    },
    {
      src: '^/(.*)$',
      dest: '/index.html',
    },
  ],
};

writeFileSync(resolve(outputDir, 'config.json'), `${JSON.stringify(config, null, 2)}\n`);
console.log('Sortie Vercel prête : .vercel/output');
