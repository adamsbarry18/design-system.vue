---
name: update-tokens
description: >-
  Use this skill when adding, modifying, or removing W3C DTCG 2025.10 design
  tokens under tokens/ or updating theme CSS under src/assets/style/themes/.
  Ensures light/dark parity, Style Dictionary rebuild, WCAG 2.2 AA contrast
  checks, and theme stylesheet size-limit verification.
---

# Update Design Tokens (`design-system.vue`)

Follow these steps whenever changing tokens or theme styles.

## Steps

1. **Edit source token JSON files** (never edit `src/assets/style/themes/generated/`):
   - Primitives: `tokens/primitives.tokens.json`
   - Light semantic tokens: `tokens/semantic.light.tokens.json`
   - Dark semantic tokens: `tokens/semantic.dark.tokens.json`
   - Keep `$value` / `$type` valid W3C DTCG 2025.10 syntax and maintain **light + dark parity** for every semantic token.

2. **Compile tokens**:

   ```bash
   npm run tokens:build
   ```

   Confirms `src/assets/style/themes/generated/tokens-light.css` and `tokens-dark.css` regenerate cleanly.

3. **Register & verify WCAG 2.2 AA contrast**:
   - If you added a new text/surface, status, or focus token pair, add it to `checks` in `scripts/check-contrast.mjs` (`min: 4.5` for normal text, `min: 3.0` for UI/placeholders/focus rings).
   - Run:
     ```bash
     npm run validate:contrast
     ```
   - Never lower contrast thresholds to force a pass.

4. **Update Sass theme wrappers (only if needed)**:
   - Keep styles inside `@layer ds.tokens, ds.base, ds.components;`.
   - Use `@use 'sass:meta';` + `@include meta.load-css(...)` — never `@use` inside `@layer`.

5. **Verify library CSS & size budget**:

   ```bash
   npm run build:lib:styles
   npm run ci:verify-pkg
   ```

   Confirm `dist/theme.css` compiles without errors and stays within `.size-limit.json`.

6. **Document** (if breaking or adding public CSS variables):
   - Mention token changes in `CHANGELOG.md` (and `README.md` if theming instructions changed).
