# Contributing to design-system.vue

Thank you for considering contributing to **design-system.vue**! All contributions are welcome, from bug fixes and accessibility improvements to new components and documentation updates.

## Prerequisites

- **Node.js** >= 24 (see [`.nvmrc`](./.nvmrc))
- **npm** >= 11

## Getting Started

```bash
npm install
npm run dev
```

- Demo app: `http://localhost:8080`
- Storybook (with `@storybook/addon-a11y`): `http://localhost:6006`

## Repository Structure

```text
tokens/                # W3C DTCG 2025.10 design tokens (primitives & light/dark semantic)
src/
├── lib/               # Library entries, decoupled i18n, plugin, id, logger
├── libs/utils/        # Shared strictly-typed TypeScript utilities (0 `any`)
├── modules/ui/        # UI components (116 components + 164 SVG icons)
├── composables/       # Shared Vue composables
├── assets/style/      # @layer theme SCSS, opt-in fonts.scss, generated tokens
├── locales/           # Default i18n messages (EN/FR)
└── views/             # Demo application views
_resources/stories/    # Storybook stories
scripts/               # Contrast checker, Storybook & Vercel build helpers
docs/                  # Release & publishing documentation
```

## Development Conventions

1. **Direct imports inside `src/modules/ui/`**: Never import the barrel `@/modules/ui` from within `src/modules/ui/` (enforced by ESLint to preserve tree-shaking). Use relative file imports.
2. **Security first**: Never use `v-html` on untrusted or external content (enforced by ESLint in `src/modules/ui/`). Prefer slots or `<i18n-t>`.
3. **Accessibility (WCAG 2.2 AA)**: Prefer native semantic elements (`<button>`, `<input>`, `<nav>`, `<ol>`), support keyboard navigation, provide visible focus states (`:focus-visible` with `--ds-focus-ring`), and respect `prefers-reduced-motion`.
4. **TypeScript**: Use `<script setup lang="ts">` with explicit exported props/emits types. Avoid introducing new `any` types (`@typescript-eslint/no-explicit-any` is set to `warn` in `src/`).
5. **Commit messages**: Follow [Conventional Commits](https://www.conventionalcommits.org/) (`feat:`, `fix:`, `docs:`, `refactor:`, `style:`, `test:`, `chore:`).
6. **Generated files**: After editing `tokens/*.tokens.json`, run `npm run tokens:build` and `npm run validate:contrast`. Do not manually edit `src/assets/style/themes/generated/`.

## Adding or Updating a Component

1. Create/update the component under `src/modules/ui/<category>/`.
2. Export it from `src/modules/ui/<category>/index.ts`.
3. Add or update the corresponding Storybook story in `_resources/stories/<category>/`.
4. Add unit + `axe-core` accessibility tests (`__tests__/*.spec.ts`).
5. Update `src/modules/ui/README.md` and `CHANGELOG.md` if adding public API.
6. Run all quality checks before opening a PR.

## Quality Checks

```bash
npm run validate:contrast
npm run format:check
npm run lint
npm run type-check
npm run test:unit
npm run ci:verify-pkg
npm run build:app && npm run build-storybook
```

## License

By contributing, you agree that your contributions will be licensed under the [MIT License](./LICENSE).
