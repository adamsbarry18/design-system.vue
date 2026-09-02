<template>
  <div class="demo-showcase">
    <header class="demo-showcase__intro">
      <h1>{{ $t('ds.showcase.title') }}</h1>
      <p>{{ $t('ds.showcase.subtitle') }}</p>
    </header>

    <u-tabs v-model="activeTab" type="border-card">
      <u-tab-pane index="color" :label="$t('ds.cat.color')" icon="icon-color-theme">
        <div class="panel">
          <demo-colors />
        </div>
      </u-tab-pane>

      <u-tab-pane index="typography" :label="$t('ds.cat.typography')" icon="icon-creative-html">
        <div class="panel">
          <demo-typography />
        </div>
      </u-tab-pane>

      <u-tab-pane index="icons" :label="$t('ds.cat.icons')" icon="icon-pixel">
        <div class="panel">
          <demo-icons />
        </div>
      </u-tab-pane>

      <u-tab-pane index="basic" :label="$t('ds.cat.basic')" icon="icon-action">
        <div class="panel">
          <u-card :title="$t('ds.showcase.buttons')">
            <p class="comp-names">UButton</p>
            <div class="row">
              <u-button type="default">Default</u-button>
              <u-button type="primary">Primary</u-button>
              <u-button type="secondary">Secondary</u-button>
              <u-button type="tertiary">Tertiary</u-button>
              <u-button type="warning">Warning</u-button>
              <u-button type="primary" icon="icon-edit" :aria-label="$t('ds.showcase.edit')" />
              <u-button type="primary" disabled>Disabled</u-button>
            </div>
          </u-card>
          <u-card :title="$t('ds.showcase.split')">
            <p class="comp-names">USplitButton · UMultiActionButton</p>
            <div class="row">
              <u-split-button type="primary" :items="splitItems" @click="showMessage">
                {{ $t('ds.showcase.split-export') }}
              </u-split-button>
              <u-multi-action-button :items="multiActionItems" />
            </div>
          </u-card>
          <u-card :title="$t('ds.showcase.status')">
            <p class="comp-names">UTag · ULoader</p>
            <div class="row">
              <u-tag icon="icon-success" background-color="var(--color-green-200)">Success</u-tag>
              <u-tag icon="icon-warning" background-color="var(--color-orange-200)">Warning</u-tag>
              <u-tag>Tag</u-tag>
              <u-loader size="24px" />
            </div>
          </u-card>
        </div>
      </u-tab-pane>

      <u-tab-pane index="forms" :label="$t('ds.cat.forms')" icon="icon-edit">
        <div class="panel forms-grid">
          <u-card :title="$t('ds.showcase.inputs')">
            <p class="comp-names">UFormInput · USwitch · UNumberInput · USearchBar</p>
            <div class="form-stack">
              <u-form-input v-model="name" :label="$t('ds.showcase.name')" placeholder="Jane Doe" />
              <u-switch v-model="enabled" :true-label="$t('ds.showcase.enabled')" />
              <div>
                <p class="field-label">{{ $t('ds.showcase.number') }}</p>
                <u-number-input
                  :model-value="quantity"
                  :step="1"
                  :min="0"
                  :max="100"
                  @update:value="onQuantityChange"
                />
              </div>
              <u-search-bar
                v-model="searchQuery"
                :placeholder="$t('commons.searchbar.default-placeholder')"
              />
            </div>
          </u-card>
          <u-card :title="$t('ds.showcase.select')">
            <p class="comp-names">USelectGroup · URadio · UCheckboxGroup · UToggleButton</p>
            <div class="form-stack">
              <u-select-group
                v-model="role"
                :options="roleOptions"
                :placeholder="$t('ds.showcase.role')"
                clearable
              />
              <u-radio v-model="plan" :options="planOptions" />
              <u-checkbox-group
                :model-value="channels"
                :options="channelOptions"
                @change="channels = $event"
              />
              <u-toggle-button v-model="viewMode" :options="viewOptions" />
            </div>
          </u-card>
          <u-card :title="$t('ds.showcase.slider')">
            <p class="comp-names">USlider · UDatePicker</p>
            <div class="form-stack form-stack--wide">
              <u-slider v-model="sliderValue" :min="0" :max="100" />
              <u-date-picker v-model="selectedDate" type="date" shortcuts="around" />
            </div>
          </u-card>
        </div>
      </u-tab-pane>

      <u-tab-pane index="data" :label="$t('ds.cat.data')" icon="icon-data">
        <div class="panel">
          <div class="kpi-row">
            <u-kpi-card
              :value="1280"
              :title="$t('ds.showcase.users')"
              trend-value="+12%"
              trend-type="increase"
              arrow
            />
            <u-kpi-card
              :value="86"
              value-label="%"
              :title="$t('ds.showcase.completion')"
              trend-value="+4%"
              trend-type="increase"
              arrow
            />
          </div>
          <u-card :title="$t('ds.showcase.figures')">
            <p class="comp-names">UFigure · UDateDisplay</p>
            <div class="row figures">
              <u-figure :model-value="248" icon="icon-users" size="medium" :label="$t('ds.showcase.users')" />
              <u-figure
                :model-value="86"
                icon="icon-goal"
                size="medium"
                :label="$t('ds.showcase.figure-orders')"
              />
              <div class="date-block">
                <p class="field-label">{{ $t('ds.showcase.date-label') }}</p>
                <u-date-display :date="now" />
              </div>
            </div>
          </u-card>
          <u-list list-key="demo-list" :data="listData" :page-size="5" show-pagination has-border>
            <u-list-column column-key="name" :label="$t('ds.showcase.name')" sortable sort-prop="name">
              <template #default="{ row }">{{ row.name }}</template>
            </u-list-column>
            <u-list-column column-key="role" :label="$t('ds.showcase.role')" sortable sort-prop="role">
              <template #default="{ row }">{{ row.role }}</template>
            </u-list-column>
            <u-list-column column-key="status" :label="$t('ds.showcase.status-col')">
              <template #default="{ row }">
                <u-tag
                  :icon="row.active ? 'icon-success' : 'icon-paused'"
                  :background-color="row.active ? 'var(--color-green-200)' : 'var(--color-neutral-200)'"
                >
                  {{ row.active ? $t('commons.active') : $t('ds.showcase.paused') }}
                </u-tag>
              </template>
            </u-list-column>
          </u-list>
          <u-card :title="$t('ds.showcase.chart')">
            <p class="comp-names">UBar</p>
            <div class="chart-box">
              <u-bar :data="barData" />
            </div>
          </u-card>
        </div>
      </u-tab-pane>

      <u-tab-pane index="navigation" :label="$t('ds.cat.navigation')" icon="icon-explore">
        <div class="panel nav-grid">
          <u-card :title="$t('ds.showcase.stepper')">
            <p class="comp-names">UVerticalStepper · UTabs</p>
            <u-vertical-stepper
              :steps="stepperSteps"
              :active-step-id="activeStepId"
              @step-change="onStepChange"
            />
          </u-card>
          <div class="stack">
            <u-card :title="$t('ds.showcase.wizard')">
              <p class="comp-names">UWizardNav</p>
              <p class="wizard-step-label">{{ wizardStep }} / {{ wizardCount }}</p>
              <u-wizard-nav
                :active-step="wizardStep"
                :steps-count="wizardCount"
                @back="onWizardBack"
                @next="onWizardNext"
                @submit="showMessage"
              />
            </u-card>
            <u-card :title="$t('ds.showcase.menu')">
              <p class="comp-names">UContextualMenu</p>
              <u-button type="secondary" icon="icon-contextual-menu" @click="openMenu">
                {{ $t('ds.showcase.menu-open') }}
              </u-button>
              <u-contextual-menu ref="menuRef" :list="menuItems" />
            </u-card>
          </div>
        </div>
      </u-tab-pane>

      <u-tab-pane index="layout" :label="$t('ds.cat.layout')" icon="icon-dashboard">
        <div class="panel">
          <u-dashboard-header-card :title="$t('ds.showcase.dashboard')" icon="icon-dashboard">
            <template #description>{{ $t('ds.showcase.dashboard-desc') }}</template>
          </u-dashboard-header-card>
          <u-card :title="$t('ds.showcase.pills')">
            <p class="comp-names">UPill</p>
            <div class="row">
              <u-pill icon="icon-tag">Tag</u-pill>
              <u-pill icon="icon-users" clickable>{{ $t('ds.showcase.users') }}</u-pill>
              <u-pill is-closable @close="showMessage">{{ $t('ds.showcase.close') }}</u-pill>
              <u-pill disabled>{{ $t('ds.showcase.paused') }}</u-pill>
            </div>
          </u-card>
          <u-card :title="$t('ds.showcase.cards')">
            <p class="comp-names">UGrid · UCatalogueCard · UCard</p>
            <u-grid>
              <u-catalogue-card>
                <template #title>
                  <icon-base icon="icon-list" :size="22" />
                  <span>{{ $t('ds.showcase.catalogue-a') }}</span>
                </template>
                <p>{{ $t('ds.cat.data.desc') }}</p>
              </u-catalogue-card>
              <u-catalogue-card>
                <template #title>
                  <icon-base icon="icon-edit" :size="22" />
                  <span>{{ $t('ds.showcase.catalogue-b') }}</span>
                </template>
                <p>{{ $t('ds.cat.forms.desc') }}</p>
              </u-catalogue-card>
              <u-catalogue-card>
                <template #title>
                  <icon-base icon="icon-statistic" :size="22" />
                  <span>{{ $t('ds.showcase.catalogue-c') }}</span>
                </template>
                <p>{{ $t('ds.cat.data.desc') }}</p>
              </u-catalogue-card>
            </u-grid>
          </u-card>
        </div>
      </u-tab-pane>

      <u-tab-pane index="filter" :label="$t('ds.cat.filter')" icon="icon-filter">
        <div class="panel">
          <u-card :title="$t('ds.showcase.filter')">
            <p class="comp-names">UFilter · USearchBar</p>
            <u-filter
              :model-value="activeFilter"
              v-model:search="filterSearch"
              :config="filterConfig"
              :data-count="12"
              @change="activeFilter = $event"
            />
          </u-card>
        </div>
      </u-tab-pane>

      <u-tab-pane index="notice" :label="$t('ds.cat.notice')" icon="icon-info">
        <div class="panel">
          <u-card :title="$t('ds.showcase.feedback')">
            <p class="comp-names">UDialog · UMessage · UConfirm</p>
            <div class="row">
              <u-button type="primary" @click="showMessage">{{ $t('ds.showcase.toast') }}</u-button>
              <u-button type="secondary" @click="dialogVisible = true">
                {{ $t('ds.showcase.dialog') }}
              </u-button>
              <u-button type="warning" @click="showConfirm">{{ $t('ds.showcase.confirm') }}</u-button>
            </div>
            <u-dialog :visible="dialogVisible" closable @close="dialogVisible = false">
              <template #title>
                <h2>{{ $t('ds.showcase.dialog-title') }}</h2>
              </template>
              <p>{{ $t('ds.showcase.dialog-body') }}</p>
              <template #footer>
                <u-button @click="dialogVisible = false">{{ $t('ds.showcase.close') }}</u-button>
              </template>
            </u-dialog>
          </u-card>
          <u-card :title="$t('ds.showcase.alerts')">
            <p class="comp-names">UAlertCard</p>
            <div class="alerts">
              <u-alert-card type="info">
                <template #title>{{ $t('ds.showcase.alert-info') }}</template>
                <p>{{ $t('ds.showcase.alert-info-body') }}</p>
              </u-alert-card>
              <u-alert-card type="success">
                <template #title>{{ $t('ds.showcase.alert-success') }}</template>
                <p>{{ $t('ds.showcase.alert-success-body') }}</p>
              </u-alert-card>
              <u-alert-card type="warning">
                <template #title>{{ $t('ds.showcase.alert-warning') }}</template>
                <p>{{ $t('ds.showcase.alert-warning-body') }}</p>
              </u-alert-card>
              <u-alert-card type="danger">
                <template #title>{{ $t('ds.showcase.alert-danger') }}</template>
                <p>{{ $t('ds.showcase.alert-danger-body') }}</p>
              </u-alert-card>
            </div>
          </u-card>
        </div>
      </u-tab-pane>

      <u-tab-pane index="others" :label="$t('ds.cat.others')" icon="icon-settings">
        <div class="panel others-grid">
          <u-card :title="$t('ds.showcase.badge')">
            <p class="comp-names">UBadge · UProgressBar · URate</p>
            <div class="row">
              <u-badge icon="icon-notif-active" :count="3" />
              <u-rate v-model="rating" show-score />
            </div>
            <u-progress-bar :percent="64" />
          </u-card>
          <u-card :title="$t('ds.showcase.accordion')">
            <p class="comp-names">UAccordion · UAccordionItem</p>
            <u-accordion v-model="accordionPanel">
              <u-accordion-item name="a">
                <template #title>{{ $t('ds.showcase.accordion-a') }}</template>
                <p>{{ $t('ds.showcase.accordion-a-body') }}</p>
              </u-accordion-item>
              <u-accordion-item name="b">
                <template #title>{{ $t('ds.showcase.accordion-b') }}</template>
                <p>{{ $t('ds.showcase.accordion-b-body') }}</p>
              </u-accordion-item>
            </u-accordion>
          </u-card>
          <u-card :title="$t('ds.showcase.copy')">
            <p class="comp-names">UCopyToClipboardButton · UColorInitials · UTooltip · UInfo</p>
            <div class="row">
              <u-color-initials initial="DS" color="#0ea5e9" />
              <u-color-initials initial="AM" color="#7dd3fc" />
              <u-tooltip>
                <u-button type="secondary">{{ $t('ds.showcase.hover') }}</u-button>
                <template #content>{{ $t('ds.showcase.tooltip-body') }}</template>
              </u-tooltip>
              <span class="info-inline">
                {{ $t('ds.showcase.tooltip') }}
                <u-info>{{ $t('ds.showcase.tooltip-body') }}</u-info>
              </span>
            </div>
            <u-copy-to-clipboard-button snippet="npm run storybook" />
          </u-card>
        </div>
      </u-tab-pane>
    </u-tabs>
  </div>
</template>

<script setup lang="ts">
  import { computed, ref, watch } from 'vue';
  import { useRoute, useRouter } from 'vue-router';
  import { useI18n } from 'vue-i18n';
  import UButton from '@/modules/ui/basic/UButton.vue';
  import USplitButton from '@/modules/ui/basic/USplitButton.vue';
  import UMultiActionButton from '@/modules/ui/basic/UMultiActionButton.vue';
  import UFormInput from '@/modules/ui/forms/UFormInput.vue';
  import USwitch from '@/modules/ui/forms/USwitch.vue';
  import USelectGroup from '@/modules/ui/forms/USelectGroup.vue';
  import URadio from '@/modules/ui/forms/URadio.vue';
  import UCheckboxGroup from '@/modules/ui/forms/UCheckboxGroup.vue';
  import USlider from '@/modules/ui/forms/USlider.vue';
  import UNumberInput from '@/modules/ui/forms/UNumberInput.vue';
  import UToggleButton from '@/modules/ui/forms/UToggleButton.vue';
  import UDatePicker from '@/modules/ui/forms/UDatePicker.vue';
  import UKpiCard from '@/modules/ui/data/UKpiCard.vue';
  import UList from '@/modules/ui/data/UList.vue';
  import UListColumn from '@/modules/ui/data/UListColumn.vue';
  import UFigure from '@/modules/ui/data/UFigure.vue';
  import UDateDisplay from '@/modules/ui/data/UDateDisplay.vue';
  import UBar from '@/modules/ui/data/UBar.vue';
  import UCard from '@/modules/ui/layout/UCard.vue';
  import UGrid from '@/modules/ui/layout/UGrid.vue';
  import UCatalogueCard from '@/modules/ui/layout/UCatalogueCard.vue';
  import UPill from '@/modules/ui/layout/UPill.vue';
  import UDashboardHeaderCard from '@/modules/ui/layout/UDashboardHeaderCard.vue';
  import UTabs from '@/modules/ui/navigation/UTabs.vue';
  import UTabPane from '@/modules/ui/navigation/UTabPane.vue';
  import UVerticalStepper from '@/modules/ui/navigation/UVerticalStepper.vue';
  import UWizardNav from '@/modules/ui/navigation/UWizardNav.vue';
  import UContextualMenu from '@/modules/ui/navigation/UContextualMenu.vue';
  import type { Step } from '@/modules/ui/navigation/step-interfaces';
  import UTag from '@/modules/ui/others/UTag.vue';
  import ULoader from '@/modules/ui/others/ULoader.vue';
  import UDialog from '@/modules/ui/others/UDialog.vue';
  import UAlertCard from '@/modules/ui/others/UAlertCard.vue';
  import UBadge from '@/modules/ui/others/UBadge.vue';
  import UProgressBar from '@/modules/ui/others/UProgressBar.vue';
  import UAccordion from '@/modules/ui/others/UAccordion.vue';
  import UAccordionItem from '@/modules/ui/others/UAccordionItem.vue';
  import USearchBar from '@/modules/ui/others/USearchBar.vue';
  import URate from '@/modules/ui/others/URate.vue';
  import UCopyToClipboardButton from '@/modules/ui/others/UCopyToClipboardButton.vue';
  import UColorInitials from '@/modules/ui/others/UColorInitials.vue';
  import UTooltip from '@/modules/ui/others/UTooltip.vue';
  import UInfo from '@/modules/ui/others/UInfo.vue';
  import UFilter from '@/modules/ui/filter/UFilter.vue';
  import IconBase from '@/modules/ui/icons/IconBase.vue';
  import { useNotification } from '@/composables/notification';
  import DemoColors from '@/views/foundations/DemoColors.vue';
  import DemoTypography from '@/views/foundations/DemoTypography.vue';
  import DemoIcons from '@/views/foundations/DemoIcons.vue';

  const SHOWCASE_TABS = [
    'color',
    'typography',
    'icons',
    'basic',
    'forms',
    'data',
    'navigation',
    'layout',
    'filter',
    'notice',
    'others',
  ] as const;
  type ShowcaseTab = (typeof SHOWCASE_TABS)[number];

  const { t } = useI18n();
  const { $message, $confirm } = useNotification();
  const route = useRoute();
  const router = useRouter();

  function tabFromQuery(value: unknown): ShowcaseTab {
    return SHOWCASE_TABS.includes(value as ShowcaseTab) ? (value as ShowcaseTab) : 'basic';
  }

  const activeTab = ref<ShowcaseTab>(tabFromQuery(route.query.tab));
  const name = ref('Jane Doe');
  const enabled = ref(true);
  const quantity = ref(4);
  const searchQuery = ref('');
  const role = ref('design');
  const plan = ref('pro');
  const channels = ref(['email']);
  const viewMode = ref('list');
  const sliderValue = ref(42);
  const selectedDate = ref<Date | null>(new Date());
  const dialogVisible = ref(false);
  const wizardStep = ref(1);
  const wizardCount = 3;
  const activeStepId = ref<string | number>('review');
  const accordionPanel = ref('a');
  const rating = ref(4);
  const filterSearch = ref('');
  const now = new Date();
  const menuRef = ref<InstanceType<typeof UContextualMenu> | null>(null);

  const listData = [
    { id: 1, name: 'Marie', role: 'Design', active: true },
    { id: 2, name: 'Mamadou', role: 'Frontend', active: true },
    { id: 3, name: 'Oumou', role: 'Product', active: false },
    { id: 4, name: 'Jean', role: 'QA', active: true },
  ];

  const barData = [
    ['Nouveaux', 55, 33],
    ['Réactivés', 12, 23],
    ['Fidèles', 24, 78],
    ['Tièdes', 14, 72],
    ['Endormis', 24, 78],
    ['Inactifs', 75, 45],
  ];

  const roleOptions = computed(() => [
    { label: t('ds.showcase.role-design'), value: 'design' },
    { label: t('ds.showcase.role-dev'), value: 'dev' },
    { label: t('ds.showcase.role-product'), value: 'product' },
  ]);

  const planOptions = computed(() => [
    { label: t('ds.showcase.plan-starter'), value: 'starter' },
    { label: t('ds.showcase.plan-pro'), value: 'pro' },
    { label: t('ds.showcase.plan-scale'), value: 'scale' },
  ]);

  const channelOptions = computed(() => [
    { label: t('ds.showcase.channel-email'), value: 'email', icon: 'icon-email' },
    { label: t('ds.showcase.channel-sms'), value: 'sms', icon: 'icon-sms' },
  ]);

  const viewOptions = computed(() => [
    { value: 'list', label: t('ds.showcase.view-list'), icon: 'icon-list' },
    { value: 'grid', label: t('ds.showcase.view-grid'), icon: 'icon-dashboard' },
  ]);

  const splitItems = computed(() => [
    { label: t('ds.showcase.split-csv'), icon: 'icon-export', onClick: showMessage },
    { label: t('ds.showcase.split-xlsx'), icon: 'icon-export-download', onClick: showMessage },
  ]);

  const multiActionItems = computed(() => [
    { label: t('ds.showcase.multi-duplicate'), icon: 'icon-duplicate', onClick: showMessage },
    { label: t('ds.showcase.multi-archive'), icon: 'icon-folder', onClick: showMessage },
    { label: t('ds.showcase.edit'), icon: 'icon-edit', onClick: showMessage },
  ]);

  const stepperSteps = computed<Step[]>(() => [
    { id: 'setup', label: t('ds.showcase.step-setup'), status: 'SUCCESS', icon: 'icon-completed' },
    {
      id: 'review',
      label: t('ds.showcase.step-review'),
      status: 'WARNING',
      icon: 'icon-warning',
      message: t('ds.showcase.step-review-hint'),
    },
    { id: 'publish', label: t('ds.showcase.step-publish'), status: 'TODO', icon: 'icon-play' },
  ]);

  const menuItems = computed(() => [
    { label: t('ds.showcase.edit'), icon: 'icon-edit', onClick: showMessage },
    { label: t('ds.showcase.multi-duplicate'), icon: 'icon-duplicate', onClick: showMessage },
    { label: t('ds.showcase.multi-archive'), icon: 'icon-folder', onClick: showMessage },
  ]);

  const filterConfig = computed(() => ({
    theme: {
      label: t('ds.showcase.filter-theme'),
      type: 'enum',
      options: [
        { value: 1, label: t('ds.showcase.filter-loyalty') },
        { value: 2, label: t('ds.showcase.filter-convert') },
        { value: 3, label: t('ds.showcase.filter-activate') },
      ],
    },
    recurring: {
      label: t('ds.showcase.filter-recurring'),
      prompt: t('ds.showcase.filter-prompt'),
      type: 'bool',
      trueLabel: t('ds.showcase.filter-yes'),
      falseLabel: t('ds.showcase.filter-no'),
    },
    control_group: {
      label: t('ds.showcase.filter-range'),
      type: 'numberrange',
      min: 0,
      max: 100,
      defaultMax: 100,
      unit: '%',
    },
  }));

  const activeFilter = ref<Record<string, unknown>>({
    theme: [1],
    control_group: [13, 37],
  });

  watch(activeTab, (tab) => {
    if (route.query.tab === tab) {
      return;
    }
    router.replace({ query: { ...route.query, tab } });
  });

  watch(
    () => route.query.tab,
    (tab) => {
      const next = tabFromQuery(tab);
      if (activeTab.value !== next) {
        activeTab.value = next;
      }
    }
  );

  function showMessage() {
    $message({
      type: 'success',
      message: t('ds.showcase.toast-message'),
    });
  }

  async function showConfirm() {
    try {
      await $confirm(t('ds.showcase.confirm-body'), t('ds.showcase.confirm-title'), {
        type: 'warning',
      });
      showMessage();
    } catch {
      // Annulation utilisateur
    }
  }

  function onQuantityChange(value: number | null) {
    quantity.value = value ?? 0;
  }

  function onStepChange(step: Step) {
    activeStepId.value = step.id;
  }

  function onWizardBack() {
    if (wizardStep.value > 1) {
      wizardStep.value -= 1;
    }
  }

  function onWizardNext() {
    if (wizardStep.value < wizardCount) {
      wizardStep.value += 1;
    }
  }

  function openMenu(event: MouseEvent) {
    menuRef.value?.showMenu({ x: event.clientX, y: event.clientY });
  }
</script>

<style scoped lang="scss">
  .demo-showcase {
    max-width: 1120px;
    margin: 0 auto;
    padding: 32px 24px 72px;

    &__intro {
      margin-bottom: 24px;

      h1 {
        margin: 0 0 8px;
      }

      p {
        margin: 0;
        color: var(--color-neutral-700);
      }
    }

    :deep(.el-tabs__nav-wrap) {
      overflow-x: auto;
    }
  }

  .panel {
    display: flex;
    flex-direction: column;
    gap: 20px;
    padding: 16px 0 8px;
  }

  .comp-names {
    margin: 0 0 12px;
    color: var(--color-neutral-500);
    font-size: var(--paragraph-03);
  }

  .field-label {
    margin: 0 0 6px;
    color: var(--color-neutral-700);
    font-size: var(--paragraph-03);
  }

  .row,
  .kpi-row {
    display: flex;
    flex-wrap: wrap;
    gap: 12px;
    align-items: center;
  }

  .kpi-row {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  }

  .form-stack {
    display: flex;
    flex-direction: column;
    gap: 16px;
    max-width: 420px;

    &--wide {
      max-width: none;
    }

    :deep(.el-select),
    :deep(.u-select-group),
    :deep(.u-search-bar),
    :deep(.u-date-picker) {
      width: 100%;
    }
  }

  .forms-grid,
  .nav-grid,
  .others-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
    gap: 20px;
  }

  .stack {
    display: flex;
    flex-direction: column;
    gap: 20px;
  }

  .figures {
    align-items: flex-end;
  }

  .date-block {
    padding: 8px 0;
  }

  .chart-box {
    width: 100%;
    height: 320px;
  }

  .alerts {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  .wizard-step-label {
    margin: 0 0 12px;
    color: var(--color-neutral-700);
  }

  .info-inline {
    display: inline-flex;
    align-items: center;
    gap: 6px;
  }
</style>
