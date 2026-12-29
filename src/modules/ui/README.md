# UI Component Library (`src/modules/ui`)

Modular Vue 3 component library designed for tree-shaking, accessibility (WCAG 2.2 AA), and zero framework lock-in beyond Vue 3 + Element Plus.

## Importing Components

For external consumers, import from the package subpaths:

```ts
import { UButton } from 'design-system.vue/basic';
import { URadio, UFormInput } from 'design-system.vue/forms';
import { UList, UListColumn } from 'design-system.vue/data';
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

All UI components use the decoupled i18n layer (`src/lib/i18n.ts`) with built-in EN/FR defaults:

- **Without `vue-i18n`**: call `app.use(createDesignSystem({ i18n: { locale: 'en' } }))`.
- **With `vue-i18n`**: bridge your host instance with `configureDsI18n({ t, d, n })`, `bindDsLocaleGetter(...)`, and `bindDsLocaleSetter(...)`.

## Component Categories

- **basic**: `UButton`, `UMultiActionButton`, `USplitButton`, `ULottiePlayer`
- **forms**: `UField`, `UFormInput`, `UTextarea`, `UDatePicker`, `UTimePicker`, `USelectGroup`, `UCheckboxGroup`, `URadio`, `USwitch`, `USlider`, `UColorPicker`, `UTagInput`, `UUploader`, schedule inputs
- **data**: `UList`, `UListColumn`, `UListPagination`, `UListSelectionActions`, `UEmptyState`, `UStat`, `UTimeline`, `UKpiCard`, `UDataKpiCard`, `URatioKpiCard`, `UDateDisplay`, `UFigure`, `UGridList`, `USortableList`, data services
- **charts** _(separate subpath, optional ECharts)_: `UBar`, `UCategoryFunnel`, `UDonutChart`, `UDonutKpiCard`, `UFunnel`, `ChartNoData`
- **editor** _(separate subpath, optional CodeMirror)_: `UCodeEditor`
- **filter**: `UFilter`, `UFilterItem`, `UFilterResume`, `UTagListFilter`, filter item types
- **icons**: 160+ individual SVG Vue components + `IconBase` + opt-in registry helpers
- **layout**: `UCard`, `UCatalogueCard`, `UContentWrapper`, `UDashboardHeaderCard`, `UDivider`, `UGrid`, `UNavBar`, `UPill`, `UPrinterLayout`, `USectionsWithMenu`
- **navigation**: `UBreadcrumb`, `UDropdown`, `UTabs`, `UTabPane`, `UContextualMenu`, `UExplorer`, `UVerticalStepper`, `UVerticalSubStepper`, `UWiredVerticalStepper`, `UWizardNav`
- **notice**: `UBanner`, `UCallout`, `UMessage`, `UMessageBox`, `UConfirm`, `UConfirmDelete`, `UPrompt`
- **others**: `UAvatar`, `UAvatarGroup`, `UChip`, `UCodeBlock`, `UDialog`, `UDrawer`, `UKbd`, `UAccordion`, `UAccordionItem`, `USkeleton`, `USpinner`, `UTooltip`, `UBadge`, `UTag`, `UAlertCard`, `UInfo`, `ULoader`, `UPopper`, `UProgressBar`, `USearchBar`, `UCopyToClipboardButton`, `UHelpButton`

## Security & Accessibility Guidelines

- **No `v-html`**: enforced by ESLint (`vue/no-v-html: 'error'`). Use named slots (e.g. `#option-info` on `URadio`) or `<i18n-t>`.
- **Semantic HTML & ARIA**: use native `<button type="button">` for actions, provide `aria-label` on icon-only controls, and use `:focus-visible` with `--ds-focus-ring`.
- **Theme layers**: custom styles should reference semantic CSS custom properties from `src/assets/style/themes/colors.scss` (generated from W3C DTCG tokens in `tokens/`).
