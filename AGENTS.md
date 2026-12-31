# design-system.vue

MIT open-source Vue 3.5 + TypeScript + Vite 6 + Storybook 8.6 + Vitest 3 design system and UI component library.
Reply to the user in French. Code, comments, commit messages, and durable docs in English. User-facing copy goes through the decoupled i18n layer (`src/lib/i18n.ts`, `en` / `fr`).

## Verification

Prerequisites: **Node.js >= 24** (`.nvmrc`) and **npm >= 11**. Run only the checks that match the files you touched:

```bash
npm run check:ep-imports    # Enforce 0 element-plus imports (--max 0)
npm run tokens:build        # Compile tokens/*.tokens.json -> generated CSS
npm run validate:contrast   # Check WCAG 2.2 AA contrast (light & dark)
npm run format:check        # Prettier (printWidth: 110)
npm run lint                # ESLint (vue/no-v-html: error, no barrel imports)
npm run type-check          # vue-tsc --noEmit --skipLibCheck
npm run test:unit           # Vitest + @vue/test-utils + vitest-axe
npm run ci:verify-pkg       # build:lib + publint + attw + size-limit
npm run build:app           # Demo app production build
npm run build-storybook     # Storybook production build
```

For token changes under `tokens/`, run `npm run tokens:build && npm run validate:contrast`.
For library export/packaging changes, run `npm run ci:verify-pkg`.

## Boundaries

- Ask before running `git commit`, `git push`, opening a PR, publishing to npm, or deleting files/data.
- Do not commit `.env`, secrets, `*.tgz`, `dist/`, `storybook-static/`, or `.agents/phased-plans/*` (except `README.md`).
- Do not reintroduce `element-plus`, `tinycolor2`, or `sortablejs`. Required `peerDependencies` stays **`vue` only**; keep heavy libraries (`echarts`, `vue-echarts`, `@codemirror/*`, `vue-i18n`, `vue-router`) optional in dedicated subpaths (`./charts`, `./editor`).
- Do not weaken ESLint rules, `check:ep-imports --max 0`, contrast gates, or `.size-limit.json` budgets just to make a check pass.
- Agent plans stay in `.agents/phased-plans/` (gitignored). The last phase of a plan updates the durable doc named in that plan (`README.md`, `src/modules/ui/README.md`, `docs/RELEASE.md`, or `CHANGELOG.md`) with no phase IDs.

## Architecture & Component Invariants

- **Zero `v-html`** inside `src/modules/ui/**` (enforced by ESLint `vue/no-v-html: 'error'`). Use slots or `<i18n-t>`.
- **No barrel imports inside UI**: never import `@/modules/ui` inside `src/modules/ui/**`; use relative file imports for tree-shaking.
- **Zero new `any`** in `src/` (ESLint warns on `any`; disabled only in `_resources/stories/**`).
- **Decoupled core**: use `src/lib/i18n.ts` (`dsT`, `dsTe`, `getDsLocale`), `src/lib/id.ts` (`generateId`), `src/lib/logger.ts` (`dsLogger`), `src/lib/floating.ts` (`useFloating`), and `src/lib/feedback.ts`. Never require `vue-i18n` or `vue-router` directly inside `src/modules/ui/`.
- **Vue SFC exports & fragments**: declare `InjectionKey` constants or module-scope arrays referenced by `defineProps` validators in a companion `<script lang="ts">` block, never `<script setup>`. For fragment / `<teleport>` roots, set `defineOptions({ inheritAttrs: false })` and forward `v-bind="$attrs"` to the trigger.
- **TypeScript traps**: avoid bare `PropType<unknown>` on `modelValue` (use explicit unions), avoid `[key: string]: unknown` on exported option interfaces, and avoid `no-useless-assignment`.
- **i18n parity**: keep `src/locales/en.json` and `src/locales/fr.json` in sync when adding user-facing copy.
- **Tokens & generated CSS**: edit only `tokens/*.tokens.json` (light + dark parity); never hand-edit `src/assets/style/themes/generated/`. Use `@use 'sass:meta'` + `@include meta.load-css(...)` inside `@layer`, never `@use` inside `@layer`.
- **Icons**: prefer passing icon components directly (`:icon="IconEdit"`). Use inline SVG for internal UI chrome so components work without registering icons.
- **CSS & theming**: styles use `@layer ds.tokens, ds.base, ds.components;`, semantic CSS variables (dark-mode safe via `.dark` / `data-theme="dark"`), `:focus-visible` with `--ds-focus-ring`, and `@media (prefers-reduced-motion: reduce)`.
- **Accessibility & tests**: use semantic HTML (`<button type="button">`, ARIA roles/labels, keyboard navigation) and wrap standalone components with `runAxe` from `@/test/runAxe` in Vitest specs.
- **Formatting**: Prettier `printWidth: 110`, `singleQuote: true`, `trailingComma: 'es5'`, `vueIndentScriptAndStyle: true`.

## Agents & Skills

- Canonical hub: `.agents/README.md`
- Cursor mirror: `.cursor/agents/` and `.cursor/rules/`
- GitHub Copilot: `.github/copilot-instructions.md`
- Skills:
  - `phased-multi-agent-plan` — author P0/P1 plans under `.agents/phased-plans/`
  - `add-ui-component` — scaffold a zero-dependency, accessible, tested UI component
  - `update-tokens` — update W3C DTCG tokens with light/dark parity and WCAG contrast checks
