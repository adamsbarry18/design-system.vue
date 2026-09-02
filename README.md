# design-system.vue

Design system Vue 3 (composants UI + démo) documenté avec Storybook.

![Vue.js](https://img.shields.io/badge/Vue.js-3.x-brightgreen)
![TypeScript](https://img.shields.io/badge/TypeScript-~5.5.0-blue)
![Vite](https://img.shields.io/badge/Vite-^6.1.0-purple)
![Storybook](https://img.shields.io/badge/Storybook-8.6.18-ff69b4)

## Contenu

- **Démo UI** : application Vite (`/` et `/showcase`)
- **Storybook** : documentation interactive (`src/modules/ui`)

En production :

- Démo : `/`
- Storybook : `/storybook/`

## Prérequis

- Node.js 22 (voir `.nvmrc`)
- npm >= 10

## Démarrage

```bash
npm install
npm run dev
```

- Démo : [http://localhost:8080](http://localhost:8080) (8081 / 8082 si le port est pris)
- Storybook : [http://localhost:6006](http://localhost:6006)

`npm run dev` lance la démo **et** Storybook. `npm run dev:demo` lance uniquement Vite. `npm run storybook` lance uniquement Storybook.

## Scripts

| Script                 | Description                    |
| ---------------------- | ------------------------------ |
| `npm run dev`          | Démo Vite + Storybook          |
| `npm run dev:demo`     | Démo seule                     |
| `npm run storybook`    | Storybook seul                 |
| `npm run build:static` | Démo + Storybook dans `dist/`  |
| `npm run build:vercel` | Idem + sortie `.vercel/output` |
| `npm run preview`      | Prévisualise le build Vite     |
| `npm run type-check`   | Vérification TypeScript        |
| `npm run lint`         | ESLint (sans `--fix`)          |
| `npm run test:unit`    | Tests unitaires                |

## Déploiement Vercel

`vercel.json` construit la démo **et** Storybook (`dist/storybook/`), puis réécrit :

- `/storybook/` → Storybook
- les autres routes (`/showcase`, …) → `index.html` (SPA)

Un push sur `main` déclenche ce build côté Vercel Git. Déploiement manuel GitHub Actions :

1. Fusionner dans `main`.
2. GitHub → **Actions** → **CI/CD Pipeline** → **Run workflow** (branche `main`).
3. Les checks passent, puis le job deploy lie le projet Vercel, construit, et déploie `--prebuilt --prod`.

Secrets GitHub : `VERCEL_TOKEN`, `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID`.

## Structure

```
src/
├── modules/ui/          # Bibliothèque de composants
├── views/               # Pages de démo
├── composables/         # Thème, Storybook URL
├── assets/style/        # Thème SCSS
└── locales/             # i18n EN/FR
_resources/stories/      # Stories Storybook
.storybook/              # Config Storybook
.github/workflows/       # Checks + deploy manuel
```

Catégories UI : basic, forms, data, charts, navigation, layout, notice, filter, icons, others.

Imports internes du design system : fichier du composant, pas le barrel `@/modules/ui` (tree-shaking). Les graphes ECharts sont isolés dans `@/modules/ui/charts`.

## Documentation composants

Voir `src/modules/ui/README.md` et [`.github/workflows/README.md`](.github/workflows/README.md).
