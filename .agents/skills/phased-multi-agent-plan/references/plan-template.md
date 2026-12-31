# <Feature title>

## Principles

- Zero UI framework dependency (`vue` only required peerDependency).
- Non-breaking public APIs (props, emits, slots, exposed methods) unless explicitly approved.
- Every UI change preserves WCAG 2.2 AA contrast, `:focus-visible`, dark mode, and zero `v-html`.

## Locked architecture

- Durable doc updated in the last phase: `<README.md | src/modules/ui/README.md | docs/RELEASE.md | CHANGELOG.md>`
- Affected subpaths: `<./basic | ./forms | ./data | ...>`
- Key constraints:
  - Do not introduce `element-plus`, `tinycolor2`, or `sortablejs`.
  - Do not weaken `check:ep-imports --max 0`, ESLint rules, contrast gates, or `.size-limit.json`.

## Orchestration

| Rule                     | Detail                        |
| ------------------------ | ----------------------------- |
| 1 agent = 1 phase = 1 PR |                               |
| Order                    | P0 → review → P1 → review → … |

---

## Phase P0 — <title>

**Goal.** …

**Agent brief.** …

### Scope

- …

### Out of scope

- …

### Files

- …

### Done when

- [ ] …

### Handoff

```text
PR: (ask user before commit/PR)
Commands run:
  …
Checks:
  npm run check:ep-imports && npm run format:check && npm run lint && npm run type-check && npm run test:unit
Follow-ups P1: …
```

---

## Progress

| Phase        | Status  | PR  | Notes |
| ------------ | ------- | --- | ----- |
| P0 — <title> | Pending | —   |       |

## Usage

Active plan: `.agents/phased-plans/<feature>.md`

Order: P0 → review → P1 → review → …

```text
Implement P0 of <feature>.md using .agents/agents/phase-implementer.md
Review P0 of <feature>.md using .agents/agents/phase-reviewer.md
```
