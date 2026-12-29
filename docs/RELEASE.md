# Release & First Publish Guide (MIT / npm)

This guide walks through publishing **design-system.vue** to npm securely using **OIDC Trusted Publishing** and **Sigstore Provenance** (no long-lived `NPM_TOKEN` secret required).

## Pre-Publish Checklist

1. **Confirm package identity** in `package.json`:
   - Choose the final `name` (e.g. `@your-org/design-system-vue` or `design-system-vue`).
   - Confirm copyright holder in `LICENSE`.
   - Set `"private": false` in `package.json` when ready to publish.
   - Verify `repository.url` matches the GitHub repository URL exactly (required for npm provenance).
2. **Optional asset & scope cleanup**:
   - Convert `src/fonts/*.ttf` to `.woff2` (`woff2_compress src/fonts/*.ttf`) and update `src/assets/style/themes/fonts.scss`.
   - Review domain-specific icon names (`IconCampaignPlanAction`, `IconDidWhat`, `IconLoyaltyCard`) and `ULottiePlayer`.
3. **Enable GitHub Code Scanning** (for public repos / GHAS):
   - Go to **Settings → Code security → Code scanning** and enable it so `.github/workflows/codeql.yml` can upload SARIF results (avoid enabling "Default" CodeQL simultaneously to prevent duplicate runs).
4. **Run full local verification**:
   ```bash
   npm install
   npm run tokens:build
   npm run validate:contrast
   npm run format:check && npm run lint && npm run type-check && npm run test:unit
   npm run ci:verify-pkg
   npm pack --dry-run
   ```
5. **Smoke-test in a fresh consumer app**:
   - Pack locally (`npm pack`), install the `.tgz` in a blank Vite + Vue 3 + TypeScript project.
   - Verify importing `UButton` works **without** `vue-i18n`, `vue-router`, `echarts`, or `@codemirror/*`.
   - Verify importing `design-system.vue/theme.css` does not override host app typography.
   - Verify dark mode toggling and keyboard navigation (`Tab`, `Enter`, `Space`, `Escape`).

## Configure npm Trusted Publishing (OIDC)

1. Publish the initial version once (e.g. `0.1.0-alpha.1`) or create the package on `npmjs.com`.
2. Go to **npmjs.com → Package Settings → Trusted Publisher → GitHub Actions**:
   - **Repository owner**: `adamsbarry18`
   - **Repository name**: `design-system.vue`
   - **Workflow filename**: `release.yml`
3. From then on, creating a **GitHub Release** triggers `.github/workflows/release.yml` automatically, running all checks and publishing with Sigstore provenance.

## Post-Publish Verification

```bash
npm audit signatures
```
