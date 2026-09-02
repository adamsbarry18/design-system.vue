import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const orgId = process.env.VERCEL_ORG_ID?.trim();
const projectId = process.env.VERCEL_PROJECT_ID?.trim();

if (!orgId || !projectId) {
  console.error('VERCEL_ORG_ID et VERCEL_PROJECT_ID sont requis pour lier le projet.');
  process.exit(1);
}

const vercelDir = resolve('.vercel');
mkdirSync(vercelDir, { recursive: true });
writeFileSync(resolve(vercelDir, 'project.json'), `${JSON.stringify({ orgId, projectId }, null, 2)}\n`);
console.log('Projet Vercel lié (.vercel/project.json).');
