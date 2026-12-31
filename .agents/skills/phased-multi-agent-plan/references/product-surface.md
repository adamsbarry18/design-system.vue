# Product surface hygiene

Shared rules for plan authors, `@phase-implementer`, and `@phase-reviewer`.
Durable product artifacts must not absorb temporary process scaffolding.

## Boundary

| Belongs in product (`src/**`, `_resources/**`, `tokens/**`, tracked docs) | Belongs only in `.agents/phased-plans/`               |
| ------------------------------------------------------------------------- | ----------------------------------------------------- |
| Semantic component / token / API vocabulary                               | Phase IDs (`P0`, `P1a`, …), plan filenames            |
| Stable props, emits, slots, CSS variable names                            | Decision / ticket shorthand as runtime keys           |
| Current contracts and accessibility/security gates                        | Migration diaries ("we decided…", "Phase B removed…") |
| English code, comments, and durable docs                                  | Links into `.agents/phased-plans/`                    |

## Durable invariants (owned by `AGENTS.md`)

Do not duplicate standing invariants into every plan unless the phase modifies that contract.

## Reviewer signal (`Request changes`)

Fail the phase when product diffs introduce:

- Phase / plan references (`Pn`, `.agents/phased-plans/…`) in `src/`, `_resources/`, `tokens/`, or durable docs
- Process narratives in durable docs
- Silent legacy alias maps forbidden by Locked architecture
- New `element-plus`, `tinycolor2`, `sortablejs`, `v-html`, or `@/modules/ui` barrel imports inside `src/modules/ui/**`
