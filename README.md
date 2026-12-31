# design-system.vue

Modular, accessible, tree-shakeable **Vue 3** design system and UI component library with **W3C DTCG 2025.10** design tokens, CSS `@layer` encapsulation, **WCAG 2.2 AA** contrast compliance, and full TypeScript definitions.

![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)
![Vue.js](https://img.shields.io/badge/Vue-3.5+-brightgreen)
![TypeScript](https://img.shields.io/badge/TypeScript-5.x-blue)
![Vite](https://img.shields.io/badge/Vite-6.x-purple)
![Node](https://img.shields.io/badge/Node-%3E%3D24-green)

> **Status**: Preparing `v1.0.0` open-source release (MIT). See [`docs/RELEASE.md`](./docs/RELEASE.md) for the pre-publish checklist.

## Key Features

- **Rich component catalog**: **116** UI components across 10 categories + **164** tree-shakeable SVG icons, documented with **102** Storybook stories and covered by **27** Vitest + `axe-core` test suites.
- **Tree-shakeable ESM architecture**: `preserveModules` library build with conditional subpath exports (`.`, `./basic`, `./forms`, `./data`, `./layout`, `./navigation`, `./notice`, `./filter`, `./icons`, `./others`, `./utils`).
- **Heavy optional entries isolated**: ECharts (`./charts`) and CodeMirror (`./editor`) are never pulled into the root bundle.
- **Tree-shakeable icons**: Pass icon components directly (`:icon="IconEdit"`) or opt in to string lookup via `registerIcons()`.
- **Framework-friendly CSS**: Wrapped in `@layer ds.tokens, ds.base, ds.components;` with zero global typography hijacking and optional bundled fonts.
- **WCAG 2.2 AA & Dark Mode**: Verified light/dark token contrast (`>= 4.5:1` text / `>= 3.0:1` UI & focus rings), `:focus-visible`, `prefers-reduced-motion`, semantic buttons/ARIA, and automated `axe-core` tests.
- **Zero UI framework dependency**: Core components require **only `vue`** — no Element Plus, no `tinycolor2`, and native HTML/CSS/SCSS/TS primitives (`floating.ts`, `feedback.ts`, native `<table>`, calendar grid, comboboxes, cascaders).
- **Decoupled i18n & routing**: Works **with or without** `vue-i18n` and `vue-router`. Ships EN/FR defaults with override hooks (`$t`, `$te`, `$d`, `$n`).
- **Security first**: Zero `v-html` inside components (enforced by ESLint), defensive `StorageService`, CodeQL + `npm audit` CI checks, and npm Trusted Publishing (OIDC) with provenance.

## Quick Start (< 5 min)

### 1. Install

```bash
npm install design-system.vue vue
```

Optional peer dependencies (only install what you use):

- Charts (`./charts`): `echarts`, `vue-echarts`
- Code editor (`./editor`): `@codemirror/autocomplete`, `@codemirror/commands`, `@codemirror/lang-css`, `@codemirror/lang-html`, `@codemirror/lang-json`, `@codemirror/language`, `@codemirror/lint`, `@codemirror/search`, `@codemirror/state`, `@codemirror/theme-one-dark`, `@codemirror/view`
- Routing / i18n bridges: `vue-router`, `vue-i18n`

### 2. Import theme CSS & optionally register the plugin

```ts
// main.ts
import { createApp } from 'vue';
import 'design-system.vue/theme.css';
import { createDesignSystem } from 'design-system.vue';
import App from './App.vue';

const app = createApp(App);

// Optional: enables built-in EN/FR fallback ($t / $te / $d / $n) without vue-i18n.
// If vue-i18n is already installed, existing globals are preserved.
app.use(createDesignSystem({ i18n: { locale: 'en' } }));

app.mount('#app');
```

### 3. Use components (tree-shakeable)

```vue
<script setup lang="ts">
  import { UButton } from 'design-system.vue/basic';
  import { IconEdit } from 'design-system.vue/icons';
</script>

<template>
  <UButton type="primary" :icon="IconEdit" @click="onEdit"> Edit </UButton>
</template>
```

> Prefer passing icon components directly (`:icon="IconEdit"`). If you need string names (`icon="icon-edit"`), register only the icons you use with `registerIcons({ IconEdit })`.

### Subpath Exports

| Import path                    | Key exports                                                                                             |
| ------------------------------ | ------------------------------------------------------------------------------------------------------- |
| `design-system.vue`            | Core UI exports (excludes `charts` & `editor`), `createDesignSystem`, i18n/id/storage/logger helpers    |
| `design-system.vue/basic`      | `UButton`, `UMultiActionButton`, `USplitButton`, `ULottiePlayer`                                        |
| `design-system.vue/forms`      | `UField`, `UFormInput`, `UTextarea`, `URadio`, `UCheckboxGroup`, `USelectGroup`, pickers, `UUploader`   |
| `design-system.vue/data`       | `UList`, `UEmptyState`, `UStat`, `UTimeline`, KPI cards, pagination, data services                      |
| `design-system.vue/charts`     | Optional ECharts components (`UBar`, `UCategoryFunnel`, `UDonutChart`, `UDonutKpiCard`, `UFunnel`)      |
| `design-system.vue/editor`     | Optional CodeMirror 6 editor (`UCodeEditor`)                                                            |
| `design-system.vue/icons`      | 164 individual SVG Vue icons, `IconBase`, and opt-in `registerIcons` helpers                            |
| `design-system.vue/layout`     | `UCard`, `UDivider`, `UGrid`, `UNavBar`, `UPill`, `UContentWrapper`, `USectionsWithMenu`                |
| `design-system.vue/navigation` | `UBreadcrumb`, `UDropdown`, `UTabs`, `UContextualMenu`, `UExplorer`, steppers, `UWizardNav`             |
| `design-system.vue/notice`     | `UBanner`, `UCallout`, `UMessage`, `UMessageBox`, `UConfirm`, `UConfirmDelete`, `UPrompt`               |
| `design-system.vue/filter`     | `UFilter`, `UFilterItem`, `UFilterResume`, `UTagListFilter`, filter item types                          |
| `design-system.vue/others`     | `UAvatar`, `UAvatarGroup`, `UChip`, `UCodeBlock`, `UDialog`, `UDrawer`, `UKbd`, `USkeleton`, `USpinner` |
| `design-system.vue/utils`      | Strict TypeScript utilities (`Array`, `Color`, `Date`, `Debounce`, `Filter`, `Object`, `Sort`, …)       |
| `design-system.vue/theme.css`  | Layered design tokens, light/dark themes, focus rings, and `prefers-reduced-motion` rules               |

## Theming, Dark Mode & Tailwind v4

- Switch dark mode by adding `.dark` or `data-theme="dark"` on `<html>`.
- Override any token CSS variable (`--color-primary-button-bg`, `--ds-focus-color`, `--color-background-white`, etc.) in your app stylesheet.
- Because `theme.css` wraps styles in `@layer ds.tokens, ds.base, ds.components;`, unlayered app CSS and Tailwind v4 utilities override cleanly without `!important`.
- Regenerate CSS tokens from W3C DTCG JSON sources (`tokens/*.tokens.json` → `src/assets/style/themes/generated/`) and verify contrast ratios:

```bash
npm run tokens:build
npm run validate:contrast
```

## Project Structure

```text
tokens/                # W3C DTCG 2025.10 primitive & light/dark semantic tokens
src/
├── lib/               # Library entries, decoupled i18n, plugin, id, logger
├── libs/utils/        # Shared strictly-typed utilities (0 `any`)
├── modules/ui/        # 116 UI components + 164 SVG icons across 11 subpaths
├── composables/       # Shared Vue composables (theme, layout, notifications)
├── assets/style/      # @layer theme SCSS, opt-in fonts.scss, generated tokens
├── locales/           # Default EN/FR messages
└── views/             # Demo application views
_resources/stories/    # 102 Storybook stories
scripts/               # Contrast checker, Storybook & Vercel build helpers
docs/                  # Release & publishing guide
```

## Local Development

Prerequisites: **Node.js >= 24** (`.nvmrc`) and **npm >= 11**.

```bash
npm install
npm run dev
```

- Demo app: `http://localhost:8080`
- Storybook (with `@storybook/addon-a11y`): `http://localhost:6006`

## Scripts

| Script                                  | Description                                                   |
| --------------------------------------- | ------------------------------------------------------------- |
| `npm run dev`                           | Run Vite demo + Storybook                                     |
| `npm run build:lib`                     | Build ESM library, `.d.ts` declarations, and `dist/theme.css` |
| `npm run tokens:build`                  | Compile W3C DTCG tokens with Style Dictionary v5              |
| `npm run validate:contrast`             | Check WCAG 2.2 AA contrast ratios (light & dark)              |
| `npm run check:ep-imports`              | Ensure zero `element-plus` imports remain (`--max 0`)         |
| `npm run validate:publint`              | Validate `package.json` exports and package layout            |
| `npm run validate:types`                | Validate TypeScript module resolution (`attw`)                |
| `npm run validate:size`                 | Check bundle size budgets (`size-limit`)                      |
| `npm run ci:verify-pkg`                 | Run full library build + `publint` + `attw` + `size-limit`    |
| `npm run analyze`                       | Build library with `rollup-plugin-visualizer` report          |
| `npm run test:unit`                     | Run Vitest unit, component & `axe-core` tests (27 suites)     |
| `npm run test:coverage`                 | Run tests with V8 coverage report                             |
| `npm run type-check`                    | TypeScript check (`vue-tsc`)                                  |
| `npm run lint` / `npm run format:check` | ESLint & Prettier verification                                |

## Verifying Package Integrity

After installing from npm, consumers can verify package provenance signatures:

```bash
npm audit signatures
```

## Contributing & Governance

- [UI Component Documentation](./src/modules/ui/README.md)
- [CONTRIBUTING.md](./CONTRIBUTING.md)
- [CODE_OF_CONDUCT.md](./CODE_OF_CONDUCT.md)
- [SECURITY.md](./SECURITY.md)
- [CHANGELOG.md](./CHANGELOG.md)
- [THIRD_PARTY_LICENSES.md](./THIRD_PARTY_LICENSES.md)
- [Release & First Publish Guide](./docs/RELEASE.md)
- [GitHub Actions Documentation](./.github/workflows/README.md)

## Author

- **Adams** ([@adamsbarry18](https://github.com/adamsbarry18))

## License

[MIT](./LICENSE) © 2026 Adams (@adamsbarry18)
