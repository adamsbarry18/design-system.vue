# Agents (`design-system.vue`)

Skills, rules, agents, and phased plans for AI assistants (**Antigravity**, **Cursor**, **GitHub Copilot**, etc.). Standing commands and invariants live in [`AGENTS.md`](../AGENTS.md) at the repo root.

```text
.agents/
├── agents/                 # Canonical phase-implementer, phase-reviewer
├── phased-plans/           # Active plans (gitignored except README.md)
├── rules/                  # Reusable project rules (mirrored in .cursor/rules/)
└── skills/
    ├── add-ui-component/
    ├── phased-multi-agent-plan/
    └── update-tokens/
```

| Need                           | Go to                                                            |
| ------------------------------ | ---------------------------------------------------------------- |
| Commands and invariants        | `AGENTS.md`                                                      |
| Add a new UI component         | skill `add-ui-component`                                         |
| Update W3C DTCG tokens / theme | skill `update-tokens`                                            |
| Write a P0/P1 plan             | skill `phased-multi-agent-plan`, file in `phased-plans/`         |
| Component / token / test rules | `rules/{components,tokens-and-styles,testing,documentation}.mdc` |
| Implement a phase              | `agents/phase-implementer.md` (Cursor: `/phase-implementer`)     |
| Review a phase                 | `agents/phase-reviewer.md` (Cursor: `/phase-reviewer`)           |
| GitHub Copilot config          | `.github/copilot-instructions.md`                                |
| UI catalog & guidelines        | `src/modules/ui/README.md`                                       |
| Release checklist              | `docs/RELEASE.md`                                                |
| CI workflows                   | `.github/workflows/README.md`                                    |

Cursor loads the same subagents from `.cursor/agents/` and scoped rules from `.cursor/rules/`. The files under `.agents/` remain the canonical source of instructions.

Process notes stay in `phased-plans/`. Do not put phase IDs or plan links in `src/`, `_resources/`, `tokens/`, or durable docs. The last phase of a plan updates the durable doc named in the plan.

```text
Implement P0 of <feature>.md using .agents/agents/phase-implementer.md
Review P0 of <feature>.md using .agents/agents/phase-reviewer.md
```
