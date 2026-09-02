# GitHub Actions

| Workflow            | Déclencheur                                      | Rôle                                                                           |
| ------------------- | ------------------------------------------------ | ------------------------------------------------------------------------------ |
| `pr-validation.yml` | PR vers `main` (hors brouillon), dispatch manuel | format, lint, typecheck, tests, build démo + Storybook (sans packaging Vercel) |
| `ci-cd.yml`         | Push sur `main`, dispatch manuel                 | Mêmes checks ; **deploy Vercel** uniquement via dispatch depuis `main`         |
| `checks.yml`        | Réutilisable (`workflow_call`)                   | Pipeline Node/npm                                                              |

## Déploiement

1. Fusionner dans `main`.
2. Actions → **CI/CD Pipeline** → **Run workflow** (branche `main`).
3. Les checks passent, puis le job deploy : `vercel pull` → `npm run build:vercel` → `vercel deploy --prebuilt --prod`.

Secrets : `VERCEL_TOKEN`, `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID`.

Le build CI génère `.vercel/output` (Build Output API) : démo SPA + Storybook sous `/storybook/`.
Le déploiement Git Vercel utilise `vercel.json` (`npm run build:static`).
