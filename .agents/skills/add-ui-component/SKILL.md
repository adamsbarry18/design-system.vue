---
name: add-ui-component
description: >-
  Use this skill when adding or refactoring a Vue 3 UI component in
  design-system.vue. Ensures zero external UI dependencies, tree-shakeable
  subpath exports, WCAG 2.2 AA accessibility, dark-mode tokens, Storybook
  story, Vitest + runAxe test suite, and full verification.
---

# Add UI Component (`design-system.vue`)

Follow these steps whenever creating a new component under `src/modules/ui/<category>/`.

## Steps

1. **Choose the right category** under `src/modules/ui/`:
   `basic`, `forms`, `data`, `charts` (optional ECharts), `editor` (optional CodeMirror),
   `filter`, `layout`, `navigation`, `notice`, or `others`.
   - Confirm no existing component already covers the need.

2. **Author `src/modules/ui/<category>/U<Name>.vue`**:
   - **Zero UI framework dependency**: native HTML/CSS/SCSS/TS only. Reuse
     `@/lib/floating` (`useFloating`), `@/lib/feedback`, `@/lib/i18n` (`dsT`, `dsTe`),
     `@/lib/id` (`generateId`), and `@/lib/logger` (`dsLogger`) when needed.
   - **No barrel imports**: import sibling components with relative paths (e.g.
     `import IconBase from '../icons/IconBase.vue'`), never from `@/modules/ui`.
   - **No `v-html`**: use named slots or `<i18n-t>`.
   - **Strict TypeScript**: no explicit `any` (and avoid `no-useless-assignment` — declare
     uninitialized locals as `let top: number;` instead of `let top = 0;` when every branch
     assigns). Avoid `PropType<unknown>` on `modelValue` props (use an explicit union so
     `vue-tsc` does not collapse it to `undefined`), and avoid `[key: string]: unknown` on
     exported option interfaces so caller interfaces without index signatures stay assignable.
     Export `InjectionKey` constants or module-scope arrays used in `defineProps` validators
     from a companion `<script lang="ts">` block (never `<script setup>`).
   - **Fragment / `<teleport>` roots**: add `defineOptions({ inheritAttrs: false })` and
     forward `v-bind="$attrs"` to the interactive trigger element so `class` / ARIA attrs
     never trigger Vue extraneous-attr warnings.
   - **i18n copy**: add any user-facing strings to both `src/locales/en.json` and
     `src/locales/fr.json` in lockstep, and read them via `dsT` / `dsTe` (never require
     `vue-i18n` directly).
   - **Icons**: accept `string | Component` when exposing an icon prop; use inline SVG
     with `aria-hidden="true"` for internal component chrome. If referencing a string icon
     name, verify it exists under `src/modules/ui/icons/` first.
   - **Styling**: scoped SCSS using semantic tokens (dark-mode safe via `.dark` /
     `data-theme="dark"`), `:focus-visible` with `--ds-focus-ring` / `--ds-focus-offset`,
     and `@media (prefers-reduced-motion: reduce)`. Respect Prettier `printWidth: 110`.
   - **Accessibility**: semantic HTML (`<button type="button">`, `<label>`, `<nav>`,
     `<dialog>`), ARIA roles/states (`aria-expanded`, `aria-selected`, `aria-label`,
     `role="status"` / `role="alert"`), and full keyboard support (`Enter`, `Space`,
     `Escape`, arrow keys as appropriate).

3. **Export from the category barrel**:
   - Add `export { default as U<Name> } from './U<Name>.vue';` to
     `src/modules/ui/<category>/index.ts` (keep alphabetical order).
   - Core categories are automatically re-exported by `src/lib/index.ts`. Do **not**
     add `charts` or `editor` exports to the root entry.

4. **Add Storybook story**:
   - Create `_resources/stories/<category>/<kebab-name>.stories.ts` showcasing default,
     variants, sizes, disabled/error states, and keyboard/accessibility usage.

5. **Add Vitest + `axe-core` tests**:
   - Create `src/modules/ui/<category>/__tests__/U<Name>.spec.ts`.
   - Cover core behavior, emitted events, disabled/edge states, and accessibility:
     ```ts
     import { runAxe as axe } from '@/test/runAxe';
     ```
   - Never call raw `axe(wrapper.element)` from `vitest-axe` (breaks page-level
     `region` rule on standalone components).

6. **Update documentation if part of public catalog**:
   - Update component list/count in `src/modules/ui/README.md` (and `README.md` if
     counts or subpath exports changed).

7. **Verify** (from repo root):
   ```bash
   npm run check:ep-imports
   npm run format:check
   npm run lint
   npm run type-check
   npm run test:unit
   npm run ci:verify-pkg
   ```
