# Phase review checklist

Used by `@phase-reviewer`. Mark each item **Pass / Fail** with `file:line` evidence.

Full product-vs-process rules: [product-surface.md](product-surface.md).

1. Goal / `Done when` for this phase accomplished
2. Principles and Locked architecture respected
3. No unauthorized fallback / dual path / legacy alias
4. **Product surface clean** — no phase IDs, plan links, or migration diaries leaked into product files
5. No bugs, edge-case regressions, or Vue SFC compile issues (e.g. `defineProps` referencing `<script setup>` locals)
6. Alignment code ↔ plan (no scope creep)
7. Zero `v-html`, zero new `any`, zero `@/modules/ui` barrel imports inside `src/modules/ui/**`, zero `element-plus` / `tinycolor2` / `sortablejs`
8. Accessibility & theming preserved (`:focus-visible`, `--ds-focus-ring`, dark-mode tokens, `prefers-reduced-motion`, `runAxe` in specs)
9. Out of scope **not** modified
10. Quality gates not relaxed (`check:ep-imports --max 0`, ESLint, contrast, `.size-limit.json`)
11. **Verification** — `Handoff` records passing checks matching touched files (`AGENTS.md`)
12. **Durable doc** — on the last phase, named doc reflects current state with no phase IDs

**Verdict:** `Approve` | `Request changes` (prioritized blockers).

Blocking Fails on items **1–5**, **7–12** → `Request changes`.

## Persist into the plan (mandatory)

Update `.agents/phased-plans/<feature>.md`:

- `Progress` status and a one-line review note
- `### Review findings` with Verdict, date, checklist, and prioritized blockers
- On `Approve`, add `**Proposed commit:**`
