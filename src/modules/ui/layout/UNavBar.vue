<template>
  <header :class="['u-navbar', `-${type}`]">
    <div v-if="type === 'top'" class="container">
      <div v-if="!logo?.hidden" class="logo-container">
        <slot name="logo">
          <icon-base
            v-if="logo?.icon"
            :icon="logo.icon"
            :size="30"
            color="var(--color-primary-button-bg, var(--color-blue-700))"
          />
          <span v-if="logo?.text" class="logo-text">{{ logo.text }}</span>
        </slot>
      </div>

      <nav class="desktop-nav" aria-label="Main navigation">
        <ul class="nav-list">
          <template v-for="item in leftItems" :key="item.id">
            <li v-if="!item.hidden" class="nav-item">
              <button
                v-if="item.type === 'link'"
                type="button"
                class="nav-link"
                @click="handleNavSelect(item.id)"
              >
                <icon-base v-if="item.icon" :icon="item.icon" class="menu-icon" />
                <span>{{ item.label }}</span>
              </button>
              <u-dropdown
                v-else-if="item.type === 'submenu'"
                :label="item.label"
                :items="toDropdownItems(item.children)"
                @select="(selected) => handleNavSelect(selected.id)"
              />
            </li>
          </template>
        </ul>
      </nav>

      <div class="actions-container">
        <template v-for="item in rightItems" :key="item.id">
          <template v-if="!item.hidden">
            <u-button
              v-if="item.type === 'button'"
              type="primary"
              :class="['action-item', `action-${item.id}`]"
              @click="handleActionClick(item.action)"
            >
              <icon-base v-if="item.icon" :icon="item.icon" class="action-icon" />
              <span v-if="item.label" class="action-label">{{ item.label }}</span>
            </u-button>
            <u-search-bar
              v-else-if="item.type === 'search'"
              v-bind="item.props"
              :overflow-side-show="Boolean(item.props?.overflowSideShow)"
              class="top-nav-search-bar"
              @search="handleActionClick(item.action, $event)"
              @update:model-value="handleActionClick(item.action + '-update', $event)"
            />
            <u-badge
              v-else-if="item.type === 'badge'"
              :icon="item.icon ?? ''"
              :count="item.count ?? 0"
              v-bind="item.props"
              class="action-item"
              @click="handleActionClick(item.action)"
            >
              <span v-if="item.label">{{ item.label }}</span>
            </u-badge>
          </template>
        </template>
        <button type="button" class="mobile-menu-btn" aria-label="Menu" @click="drawer = true">
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            aria-hidden="true"
          >
            <line x1="3" y1="6" x2="21" y2="6" />
            <line x1="3" y1="12" x2="21" y2="12" />
            <line x1="3" y1="18" x2="21" y2="18" />
          </svg>
        </button>
      </div>
    </div>

    <u-drawer v-if="type === 'top'" v-model="drawer" title="Menu" placement="top" size="auto">
      <nav aria-label="Mobile navigation">
        <ul class="drawer-nav-list">
          <template v-for="item in items" :key="item.id">
            <template v-if="!item.hidden && item.type !== 'divider'">
              <li v-if="item.type === 'submenu'">
                <p class="drawer-group-label">{{ item.label }}</p>
                <ul class="drawer-sub-list">
                  <li v-for="child in item.children" :key="child.id">
                    <button type="button" class="drawer-nav-btn" @click="handleNavSelect(child.id)">
                      <icon-base v-if="child.icon" :icon="child.icon" class="menu-icon" />
                      <span>{{ child.label }}</span>
                    </button>
                  </li>
                </ul>
              </li>
              <li v-else>
                <button
                  type="button"
                  class="drawer-nav-btn"
                  @click="item.type === 'link' ? handleNavSelect(item.id) : handleActionClick(item.action)"
                >
                  <icon-base v-if="item.icon" :icon="item.icon" class="menu-icon" />
                  <span>{{ item.label }}</span>
                </button>
              </li>
            </template>
          </template>
        </ul>
      </nav>
    </u-drawer>

    <div v-else-if="type === 'side'" class="sidebar-content">
      <div v-if="!logo?.hidden" class="logo-container">
        <slot name="logo">
          <icon-base
            v-if="logo?.icon"
            :icon="logo.icon"
            :size="30"
            color="var(--color-primary-button-bg, var(--color-blue-700))"
          />
          <span v-if="logo?.text" class="logo-text">{{ logo.text }}</span>
        </slot>
      </div>
      <nav class="sidebar-nav" aria-label="Sidebar navigation">
        <ul class="drawer-nav-list">
          <template v-for="item in items" :key="item.id">
            <template v-if="!item.hidden">
              <li v-if="item.type === 'link'">
                <button type="button" class="drawer-nav-btn" @click="handleNavSelect(item.id)">
                  <icon-base v-if="item.icon" :icon="item.icon" class="menu-icon" />
                  <span>{{ item.label }}</span>
                </button>
              </li>
              <li v-else-if="item.type === 'submenu'">
                <p class="drawer-group-label">{{ item.label }}</p>
                <ul class="drawer-sub-list">
                  <li v-for="child in item.children" :key="child.id">
                    <button type="button" class="drawer-nav-btn" @click="handleNavSelect(child.id)">
                      <icon-base v-if="child.icon" :icon="child.icon" class="menu-icon" />
                      <span>{{ child.label }}</span>
                    </button>
                  </li>
                </ul>
              </li>
            </template>
          </template>
        </ul>
      </nav>
      <div class="sidebar-actions">
        <template v-for="item in sidebarActionItems" :key="item.id">
          <template v-if="!item.hidden">
            <u-button
              v-if="item.type === 'button'"
              v-bind="item.props"
              @click="handleActionClick(item.action)"
            >
              <icon-base v-if="item.icon" :icon="item.icon" />
              <span v-if="item.label">{{ item.label }}</span>
            </u-button>
            <u-search-bar
              v-else-if="item.type === 'search'"
              v-bind="item.props"
              @search="handleActionClick(item.action, $event)"
            />
            <u-badge
              v-else-if="item.type === 'badge'"
              :icon="item.icon ?? ''"
              :count="item.count ?? 0"
              class="action-item"
              @click="handleActionClick(item.action)"
            >
              <span v-if="item.label">{{ item.label }}</span>
            </u-badge>
          </template>
        </template>
      </div>
    </div>
  </header>
</template>

<script setup lang="ts">
  import { ref, computed } from 'vue';
  import USearchBar from '../others/USearchBar.vue';
  import UButton from '../basic/UButton.vue';
  import UBadge from '../others/UBadge.vue';
  import UDrawer from '../others/UDrawer.vue';
  import UDropdown, { type UDropdownItem } from '../navigation/UDropdown.vue';
  import IconBase from '../icons/IconBase.vue';
  import type { NavBarProps, NavItem } from './navbar.types';

  const props = withDefaults(defineProps<NavBarProps>(), {
    items: () => [],
    type: 'top',
    logo: () => ({ hidden: false }),
  });

  const emit = defineEmits(['nav-select', 'action-click']);

  const drawer = ref(false);

  const leftItems = computed(() =>
    props.items.filter(
      (item) => (item.align === 'left' || !item.align) && (item.type === 'link' || item.type === 'submenu')
    )
  );
  const rightItems = computed(() =>
    props.items.filter((item) => item.align === 'right' && item.type !== 'divider')
  );
  const sidebarActionItems = computed(() =>
    props.items.filter((item) => item.type !== 'link' && item.type !== 'submenu' && item.type !== 'divider')
  );

  const toDropdownItems = (children: NavItem[] = []): UDropdownItem[] =>
    children.map((child) => ({
      id: child.id,
      label: child.label,
      icon: child.icon,
    }));

  const handleNavSelect = (index: string) => {
    const selectedItem = findItemById(props.items, index);
    if (selectedItem) {
      emit('nav-select', selectedItem.value ?? selectedItem.id);
    }

    if (props.type === 'top') {
      drawer.value = false;
    }
  };

  const handleActionClick = (action?: string, value?: unknown) => {
    if (action) {
      emit('action-click', action, value);
    }
  };

  function findItemById(items: NavItem[], id: string): NavItem | undefined {
    for (const item of items) {
      if (item.id === id) {
        return item;
      }
      if (item.children) {
        const found = findItemById(item.children, id);
        if (found) {
          return found;
        }
      }
    }
    return undefined;
  }
</script>

<style lang="scss" scoped>
  .u-navbar {
    &.-top {
      position: sticky;
      top: 0;
      z-index: 1020;
      width: 100%;
      padding: 0 20px;
      background-color: var(--color-background-white);
      box-shadow: var(--box-shadow-s);

      .container {
        display: flex;
        align-items: center;
        justify-content: space-between;
        height: 60px;
        max-width: 1200px;
        margin: 0 auto;
      }

      .logo-container {
        display: flex;
        align-items: center;

        @media (max-width: 767px) {
          display: none;
        }

        :deep(span) {
          font-size: 1.5rem;
          font-weight: bold;
          color: var(--color-text-primary);
        }
      }

      .desktop-nav {
        display: none;

        @media (min-width: 768px) {
          display: flex;
        }
      }

      .nav-list {
        display: flex;
        align-items: center;
        gap: 8px;
        margin: 0;
        padding: 0;
        list-style: none;
      }

      .nav-link {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        min-height: 36px;
        padding: 0 12px;
        border: 0;
        border-radius: 4px;
        background: transparent;
        color: var(--color-text-primary);
        font: inherit;
        font-size: var(--paragraph-03);
        font-weight: 500;
        cursor: pointer;

        &:hover {
          color: var(--color-text-link);
          background-color: var(--color-background-light);
        }

        &:focus-visible {
          outline: var(--ds-focus-ring);
          outline-offset: var(--ds-focus-offset);
        }
      }

      .actions-container {
        display: flex;
        align-items: center;
        gap: 16px;

        .mobile-menu-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          min-width: 36px;
          min-height: 36px;
          border: 0;
          border-radius: 4px;
          background: transparent;
          color: var(--color-text-primary);
          cursor: pointer;

          &:focus-visible {
            outline: var(--ds-focus-ring);
            outline-offset: var(--ds-focus-offset);
          }

          @media (min-width: 768px) {
            display: none;
          }
        }
      }
    }

    &.-side {
      display: flex;
      flex-direction: column;
      align-items: center;
      width: auto;
      padding: 20px 0;
      background-color: var(--color-background-white);
      box-shadow: var(--box-shadow-s);

      .logo-container {
        display: flex;
        align-items: center;
        margin-bottom: 20px;

        .logo-text {
          margin-left: 8px;
          font-size: 1.2rem;
          font-weight: bold;
          color: var(--color-text-primary);
        }
      }

      .sidebar-nav {
        width: 100%;
      }

      .sidebar-actions {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 10px;
        width: 100%;
        margin-top: auto;
        padding: 20px;
      }
    }

    .drawer-nav-list,
    .drawer-sub-list {
      margin: 0;
      padding: 0;
      list-style: none;
    }

    .drawer-sub-list {
      padding-left: 16px;
    }

    .drawer-group-label {
      margin: 12px 16px 4px;
      font-size: var(--caption);
      font-weight: 700;
      text-transform: uppercase;
      color: var(--color-text-secondary);
    }

    .drawer-nav-btn {
      display: flex;
      align-items: center;
      gap: 8px;
      width: 100%;
      min-height: 40px;
      padding: 8px 16px;
      border: 0;
      background: transparent;
      color: var(--color-text-primary);
      font: inherit;
      font-size: var(--paragraph-03);
      text-align: left;
      cursor: pointer;

      &:hover {
        background-color: var(--color-background-light);
        color: var(--color-text-link);
      }

      &:focus-visible {
        outline: var(--ds-focus-ring);
        outline-offset: -3px;
      }
    }

    .menu-icon {
      max-width: 20px;
      max-height: 20px;
    }
  }
</style>
