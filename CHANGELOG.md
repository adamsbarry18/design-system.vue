# Changelog

All notable changes to **design-system.vue** are documented in this file.
Format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added

- Open-source MIT governance files: `LICENSE`, `THIRD_PARTY_LICENSES.md`, `CODE_OF_CONDUCT.md`, `CONTRIBUTING.md`, `SECURITY.md`, PR & issue templates.
- Library packaging & ESM build: `vite.lib.config.ts` (`preserveModules`), `tsconfig.lib.json`, `package.json` conditional `exports`, `sideEffects`, `peerDependencies` / `peerDependenciesMeta`, `publint`, `@arethetypeswrong/cli`, `size-limit`, and `rollup-plugin-visualizer`.
- Decoupled core layer under `src/lib/`: autonomous EN/FR i18n (`i18n.ts`), optional Vue plugin (`plugin.ts`), dev-only logger (`logger.ts`), native ID helper (`id.ts`), and isolated subpaths (`index.ts`, `editor.ts`, `utils.ts`).
- Opt-in tree-shakeable icon registry (`src/modules/ui/icons/registry.ts`).
- W3C DTCG 2025.10 design tokens (`tokens/*.tokens.json`), Style Dictionary v5 config (`style-dictionary.config.mjs`), and automated WCAG 2.2 AA contrast checker (`scripts/check-contrast.mjs`).
- CSS `@layer ds.tokens, ds.base, ds.components;` encapsulation and `motion.scss` (`--ds-focus-ring`, `prefers-reduced-motion`).
- Component & `axe-core` accessibility tests (`UButton`, `URadio`, `UListSelectionActions`), `lib/i18n`, `lib/id`, `StorageService`, and icon registry tests, plus `@storybook/addon-a11y`.
- CI security & release workflows: `codeql.yml`, `release.yml` (npm OIDC Trusted Publishing + provenance), `npm audit` in `checks.yml`, and Changesets config (`.changeset/config.json`).
- New accessible, zero-`any`, tree-shakeable components with Storybook stories and `axe-core` tests: `UAvatar`, `UAvatarGroup`, `UBanner`, `UBreadcrumb`, `UCallout`, `UChip`, `UCodeBlock`, `UDivider`, `UDrawer`, `UDropdown`, `UEmptyState`, `UField`, `UKbd`, `USkeleton`, `USpinner`, `UStat`, `UTextarea`, and `UTimeline`.

### Changed

- `UButton`: runs collapsable preview timer only when `collapsable` is enabled (with cleanup), defaults `nativeType` to `'button'`, adds `loading` / `aria-busy`, allows click bubbling by default (`stopPropagation` opt-in), supports direct icon components, and uses WCAG AA contrast + `:focus-visible`.
- `URadio` & `UListSelectionActions`: full TypeScript props/emits without `any`, semantic controls (`<button type="button">`, `role="checkbox"`, `aria-checked`, `aria-live`), and safe rendering without `v-html`.
- `UDialog`: accessible `<button type="button">` close/back controls with `aria-label`, `:focus-visible`, and dark-mode-safe surface token.
- `UList`: decoupled from `vue-router` and `uuid`; replaced `v-html` filter reset link with `<i18n-t>` and `<button>`.
- `UNavBar`: replaced `@element-plus/icons-vue` `Menu` import with inline accessible SVG.
- `colors.scss` & fonts: WCAG 2.2 AA status/primary contrast ratios, complete dark theme semantic tokens, split `@font-face` into opt-in `fonts.scss` with corrected `font-weight` mappings (`400` Regular, `500` Medium).
- `StorageService`: added `createStorageService({ prefix, storage })` factory, `try/catch` guards, and automatic cleanup of invalid JSON.
- ESLint: enabled `vue/no-v-html: 'error'` in `src/modules/ui/` and bumped `@typescript-eslint/no-explicit-any` to `'warn'` (disabled in `_resources/stories/`).
- Strict typing: eliminated all `any` usage across `src/libs/utils/`, `src/i18n.ts`, `navbar.types.ts`, and multiple UI components (`UDataKpiCard`, `UDonutGauge`, `UDonutKpiCard`, `UListColumn`, `USortableList`, `UConfirm`, `UConfirmDelete`, `UDatePicker`, `UCascaderMenu`, `UFilterItemEnum`, `UFilterItemDatePicker`, `UFilterResume`, `UVerticalStepper`).

### Fixed

- Renamed `urlFiterService.ts` → `urlFiltersService.ts` and persisted constructor settings.
- Renamed `UfilterItemBool.vue` → `UFilterItemBool.vue` (keeping deprecated barrel alias).
- Removed product-specific `--stonly-banner-top-*` CSS variables in `UMessage.ts` and `Notification.ts` in favor of `--ds-top-offset`.
- Fixed missing space in `UMessageBox.ts` `customClass` concatenation.
- Fixed crash when `action.filterFunc` is undefined in `UListSelectionActions.vue`.
- Fixed `UListColumn.vue` passing a Vue `Ref` instead of locale string to `localeCompare`.
- Fixed `u-message.scss` setting `color: var(--color-white)` on a white surface.

### Removed

- Removed `element-plus` completely (0 imports across `src/` and stories, enforced by `npm run check:ep-imports --max 0`). Replaced with native accessible HTML/CSS/SCSS/TS components and lightweight internal helpers (`src/lib/floating.ts`, `src/lib/feedback.ts`).
- Removed `tinycolor2` and `@types/tinycolor2` (replaced with pure TypeScript color helpers in `src/libs/utils/Color.ts`).
- Removed dead `ElLoading` registration from `src/plugins/global.ts`.
- Removed `sortablejs` and `@types/sortablejs` (replaced in `USortableList` with native HTML5 Drag & Drop and accessible keyboard reordering).
