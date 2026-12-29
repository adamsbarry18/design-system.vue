# UI Component Library (`src/modules/ui`)

Modular Vue 3 component library (**116** UI components + **164** tree-shakeable SVG icons) designed for tree-shaking, accessibility (WCAG 2.2 AA), and zero framework lock-in beyond Vue 3 + Element Plus.

## Importing Components

For external consumers, import from the package subpaths:

```ts
import { UButton } from 'design-system.vue/basic';
import { UField, URadio, UTextarea } from 'design-system.vue/forms';
import { UList, UEmptyState, UStat, UTimeline } from 'design-system.vue/data';
import { UBreadcrumb, UDropdown } from 'design-system.vue/navigation';
import { UBanner, UCallout } from 'design-system.vue/notice';
import { UAvatar, UChip, UCodeBlock, UDrawer, USkeleton, USpinner } from 'design-system.vue/others';
import { UBar, UDonutChart } from 'design-system.vue/charts'; // Optional (ECharts)
import { UCodeEditor } from 'design-system.vue/editor'; // Optional (CodeMirror)
import { IconEdit } from 'design-system.vue/icons';
```

Inside this repository (`src/modules/ui/**`), **never import the barrel `@/modules/ui`** (enforced by ESLint). Use relative file imports to preserve tree-shaking.

## Icons (Tree-shakeable vs Opt-in Registry)

Recommended (tree-shakeable):

```vue
<script setup lang="ts">
  import { UButton } from 'design-system.vue/basic';
  import { IconEdit } from 'design-system.vue/icons';
</script>

<template>
  <UButton type="primary" :icon="IconEdit">Edit</UButton>
</template>
```

Optional string lookup:

```ts
import { registerIcons, IconEdit } from 'design-system.vue/icons';

registerIcons({ IconEdit });
```

## Optional i18n Setup

All UI components use the decoupled i18n layer (`src/lib/i18n.ts`) with built-in EN/FR defaults (`$t`, `$te`, `$d`, `$n`):

- **Without `vue-i18n`**: call `app.use(createDesignSystem({ i18n: { locale: 'en' } }))`.
- **With `vue-i18n`**: bridge your host instance with `configureDsI18n({ t, te, d, n })`, `bindDsLocaleGetter(...)`, and `bindDsLocaleSetter(...)`.

## Component Categories

- **basic**: `UButton`, `UMultiActionButton`, `USplitButton`, `ULottiePlayer`
- **forms**: `UField`, `UFormInput`, `UTextarea`, `UDatePicker`, `UTimePicker`, `USelectGroup`, `UCheckboxGroup`, `URadio`, `USwitch`, `USlider`, `UColorPicker`, `UTagInput`, `UUploader`, `UCascaderInput`, `UNumberInput`, `UNumberEnumInput`, `UPasswordInput`, `UToggleButton`, schedule inputs
- **data**: `UList`, `UListColumn`, `UListColumnSettings`, `UListPagination`, `UListRowButtons`, `UListSelectionActions`, `BaseList`, `BaseListHeader`, `BaseListSearchBar`, `UEmptyState`, `UStat`, `UTimeline`, `UKpiCard`, `UDataKpiCard`, `URatioKpiCard`, `UConfidenceIndicator`, `UDateDisplay`, `UDonutGauge`, `UFigure`, `UGridList`, `USortableList`, data services
- **charts** _(separate subpath, optional ECharts)_: `UBar`, `UCategoryFunnel`, `UDonutChart`, `UDonutKpiCard`, `UFunnel`, `ChartNoData`
- **editor** _(separate subpath, optional CodeMirror)_: `UCodeEditor`
- **filter**: `UFilter`, `UFilterItem`, `UFilterItemBool`, `UFilterItemDatePicker`, `UFilterItemEnum`, `UFilterItemNumberrange`, `UFilterResume`, `UTagListFilter`
- **icons**: 164 individual SVG Vue components + `IconBase` + opt-in registry helpers (`registerIcon`, `registerIcons`, `resolveIcon`, `hasIcon`, `clearIconRegistry`, `normalizeIconName`)
- **layout**: `UCard`, `UCatalogueCard`, `UContentWrapper`, `UDashboardHeaderCard`, `UDivider`, `UGrid`, `UIndexedSection`, `UNavBar`, `UPill`, `UPrinterLayout`, `USectionsWithMenu`
- **navigation**: `UBreadcrumb`, `UDropdown`, `UTabs`, `UTabPane`, `UContextualMenu`, `UExplorer`, `UVerticalStepper`, `UVerticalSubStepper`, `UWiredVerticalStepper`, `UWizardNav`
- **notice**: `UBanner`, `UCallout`, `UMessage`, `UMessageBox`, `UConfirm`, `UConfirmDelete`, `UPrompt`
- **others**: `UAvatar`, `UAvatarGroup`, `UChip`, `UCodeBlock`, `UDialog`, `UDrawer`, `UKbd`, `UAccordion`, `UAccordionItem`, `UActionButtonBar`, `UAlertCard`, `UBadge`, `UCascaderMenu`, `UColorInitials`, `UCopyToClipboardButton`, `UDismissable`, `UEntityTagSummary`, `UHelpButton`, `UInfo`, `ULoader`, `UPopper`, `UProgressBar`, `UPulser`, `URate`, `USearchBar`, `UShortcutSubscriber`, `USkeleton`, `USpinner`, `UTag`, `UTooltip`

## Design Tokens & Styling

- Source tokens live in `tokens/*.tokens.json` (W3C DTCG 2025.10).
- Run `npm run tokens:build` to regenerate `src/assets/style/themes/generated/tokens-{light,dark}.css` (ignored by Prettier).
- Run `npm run validate:contrast` to verify all WCAG 2.2 AA contrast pairs in light and dark modes.
- Styles are encapsulated with `@layer ds.tokens, ds.base, ds.components;` via Sass `meta.load-css`.

## Security & Accessibility Guidelines

- **No `v-html`**: enforced by ESLint (`vue/no-v-html: 'error'`). Use named slots (e.g. `#option-info` on `URadio`) or `<i18n-t>`.
- **Semantic HTML & ARIA**: use native `<button type="button">` for actions, provide `aria-label` on icon-only controls, manage focus on dialogs/drawers/menus, and use `:focus-visible` with `--ds-focus-ring`.
- **Reduced motion**: respect `@media (prefers-reduced-motion: reduce)` for animations and transitions.
- **Automated testing**: cover new components with Vitest + `@vue/test-utils` + `vitest-axe` (`toHaveNoViolations()`).
