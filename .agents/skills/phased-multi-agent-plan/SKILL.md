---
name: phased-multi-agent-plan
description: >-
  Authors phased P0/P1 implementation plans under .agents/phased-plans/ for
  design-system.vue multi-agent execution (1 phase = 1 implementer = 1 reviewer
  = 1 PR). Use when the user asks for a phased plan before implementing a
  large or risky refactor or feature set.
---

# Phased Multi-Agent Plan

Author a scoped, phase-by-phase plan under `.agents/phased-plans/<feature>.md`.

| Role            | Path                                  | Purpose                              |
| --------------- | ------------------------------------- | ------------------------------------ |
| **Plan output** | `.agents/phased-plans/<feature>.md`   | Active scratch plan (**gitignored**) |
| **Skeleton**    | `references/plan-template.md`         | Copy sections into the active plan   |
| **Implementer** | `.agents/agents/phase-implementer.md` | Implements one phase                 |
| **Reviewer**    | `.agents/agents/phase-reviewer.md`    | Reviews one phase                    |

## Sizing

| Complexity | Phases                                                |
| ---------- | ----------------------------------------------------- |
| Small      | 2–3 sequential                                        |
| Medium     | 3–4                                                   |
| Large      | 5–7 (optional parallel `PNa ∥ PNb` after shared base) |

## Required sections

Follow [references/plan-template.md](references/plan-template.md):

1. Principles
2. Locked architecture (name the durable doc updated on the last phase)
3. Orchestration
4. Phases (`Goal`, `Agent brief`, `Scope`, `Out of scope`, `Files`, `Done when`, `Handoff` stub)
5. Progress
6. **Usage** — short copy-paste instructions

## Rules

- Write only to `.agents/phased-plans/<feature>.md`.
- One agent = one phase = one PR.
- Keep process scaffolding out of `src/`, `_resources/`, `tokens/`, and durable docs.
  See [references/product-surface.md](references/product-surface.md).
- Implementers run the matching checks from `AGENTS.md`; reviewers treat a missing
  or red check as a blocker when product code changed.
- Do not relax ESLint, `check:ep-imports --max 0`, contrast, or `.size-limit.json` gates.
- End authoring by outputting a concise `## Usage` block showing:
  ```text
  Implement P0 of <feature>.md using .agents/agents/phase-implementer.md
  Review P0 of <feature>.md using .agents/agents/phase-reviewer.md
  ```

## References

- Skeleton: [references/plan-template.md](references/plan-template.md)
- Product vs process boundary: [references/product-surface.md](references/product-surface.md)
- Review checklist: [references/review-checklist.md](references/review-checklist.md)
