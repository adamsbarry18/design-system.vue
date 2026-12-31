# Phased plans (local scratch)

```text
.agents/phased-plans/<feature>.md
```

- **Active plans** — agents write `Handoff` / `Progress` here (the user does not maintain them).
- **Gitignored** except this `README.md`.
- **Close** — the last phase updates the durable doc named in the plan (`README.md`, `src/modules/ui/README.md`, `docs/RELEASE.md`, or `CHANGELOG.md`). That doc is committed; the plan file is not.
- Skeleton: `.agents/skills/phased-multi-agent-plan/references/plan-template.md`.
- Process-vs-product rules: `.agents/skills/phased-multi-agent-plan/references/product-surface.md`.

## Run a phase

New chat each time:

```text
Implement P0 of <feature>.md using .agents/agents/phase-implementer.md
Review P0 of <feature>.md using .agents/agents/phase-reviewer.md
```

Filename resolves under `.agents/phased-plans/`.
In Cursor, `/phase-implementer` and `/phase-reviewer` take the same phase id and filename.
Checks to record in `Handoff` are the matching commands from `AGENTS.md`.
