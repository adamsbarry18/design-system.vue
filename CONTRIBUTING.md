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
- Storybook: `http://localhost:6006`

## Repository Structure

```text
src/
├── modules/ui/        # UI components (basic, forms, data, charts, navigation, layout, notice, filter, icons, others)
├── composables/       # Shared Vue composables
├── libs/utils/        # Shared TypeScript utilities
├── assets/style/      # Theme variables & SCSS stylesheets
├── locales/           # i18n messages (EN/FR)
└── views/             # Demo application views
_resources/stories/    # Storybook stories
```

## Development Conventions

1. **Direct imports inside `src/modules/ui/`**: Never import the barrel `@/modules/ui` from within `src/modules/ui/` (enforced by ESLint to preserve tree-shaking). Use relative file imports.
2. **Security first**: Never use `v-html` on untrusted or external content (enforced by ESLint in `src/modules/ui/`). Prefer slots or `<i18n-t>`.
3. **Accessibility**: Prefer native semantic elements (`<button>`, `<input>`, etc.), support keyboard navigation, and provide visible focus states (`:focus-visible`).
4. **TypeScript**: Use `<script setup lang="ts">` with explicit props/emits types. Avoid introducing new `any` types.
5. **Commit messages**: Follow [Conventional Commits](https://www.conventionalcommits.org/) (`feat:`, `fix:`, `docs:`, `refactor:`, `test:`, `chore:`).

## Adding or Updating a Component

1. Create/update the component under `src/modules/ui/<category>/`.
2. Export it from `src/modules/ui/<category>/index.ts`.
3. Add or update the corresponding Storybook story in `_resources/stories/<category>/`.
4. Add unit tests (`__tests__/*.spec.ts`) for non-trivial logic and interactions.
5. Run all quality checks before opening a PR.

## Quality Checks

```bash
npm run format:check
npm run lint
npm run type-check
npm run test:unit
npm run build:app && npm run build-storybook
```

## License

By contributing, you agree that your contributions will be licensed under the [MIT License](./LICENSE).
