# GitHub Copilot Instructions

Follow [`AGENTS.md`](../AGENTS.md) as the single source of truth for commands, boundaries, and architecture invariants.

## Quick Rules

- Reply in French; write code, comments, commit messages, and durable docs in English.
- Zero `element-plus`, `tinycolor2`, or `sortablejs` imports (`npm run check:ep-imports` must report `0` files).
- Required `peerDependencies` is `vue` only. Heavy libraries (`echarts`, `@codemirror/*`) stay optional under `./charts` and `./editor`.
- Inside `src/modules/ui/**`:
  - Never use `v-html` (use slots or `<i18n-t>`).
  - Never import the `@/modules/ui` barrel (use relative imports).
  - Avoid explicit `any`.
  - Use `src/lib/i18n.ts`, `src/lib/floating.ts`, `src/lib/feedback.ts`, `src/lib/id.ts`, and `src/lib/logger.ts`.
  - Export `InjectionKey` / validator constants from a companion `<script lang="ts">` block, not `<script setup>`.
  - Use `:focus-visible` with `--ds-focus-ring`, dark-mode-safe CSS variables, and `prefers-reduced-motion`.
- For component tests, use `import { runAxe as axe } from '@/test/runAxe'` instead of raw `vitest-axe` so page-level landmark checks work cleanly.
- New UI component workflow: follow `.agents/skills/add-ui-component/SKILL.md`.
- Token / theme workflow: follow `.agents/skills/update-tokens/SKILL.md` (never hand-edit `generated/`).
- Phased multi-agent work: follow `.agents/README.md`.
