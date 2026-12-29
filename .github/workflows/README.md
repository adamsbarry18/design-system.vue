# GitHub Actions

| Workflow                    | Déclencheur                                      | Rôle                                                                           |
| --------------------------- | ------------------------------------------------ | ------------------------------------------------------------------------------ |
| `pr-validation.yml`         | PR vers `main` (hors brouillon), dispatch manuel | format, lint, typecheck, tests, build démo + Storybook (sans packaging Vercel) |
| `dependabot-auto-merge.yml` | `PR validation` réussi                           | Squash-merge auto des PRs Dependabot du groupe `minor-and-patch`               |
| `ci-cd.yml`                 | Push sur `main`, dispatch manuel                 | Mêmes checks ; **deploy Vercel** uniquement via dispatch depuis `main`         |
| `checks.yml`                | Réutilisable (`workflow_call`)                   | Pipeline Node/npm (audit prod, contraste WCAG, format, lint, typecheck, tests) |
| `codeql.yml`                | Push/PR vers `main`, cron hebdomadaire           | Analyse statique de sécurité CodeQL (JS/TS ; requiert Code scanning activé)    |
| `release.yml`               | GitHub Release publiée, dispatch manuel          | Vérification complète + `ci:verify-pkg` + `npm publish --provenance` (OIDC)    |

## Déploiement

La prod Vercel n’est **pas** déployée au push sur `main` (`git.deploymentEnabled.main: false` dans `vercel.json`). Les PRs gardent les Preview.

1. Fusionner dans `main`.
2. Actions → **CI/CD Pipeline** → **Run workflow** (branche `main`).
3. Les checks passent, puis le job deploy construit `.vercel/output` et lance `vercel deploy --prebuilt --prod` (sans `vercel pull` : incompatible avec un token Project).

Secrets : `VERCEL_TOKEN`, `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID`.

Le build CI génère `.vercel/output` (Build Output API) : démo SPA + Storybook sous `/storybook/`.
Le déploiement Git Vercel utilise `vercel.json` (`npm run build:static`).
