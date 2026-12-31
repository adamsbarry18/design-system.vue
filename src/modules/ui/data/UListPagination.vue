<template>
  <nav class="u-list-pagination el-pagination" aria-label="Pagination">
    <span v-if="props.total > 0" class="custom-total">
      {{ $t('commons.list.results', { minResult, maxResult, total: props.total }) }}
    </span>
    <span v-else class="custom-total">
      {{ $t('commons.list.results.empty') }}
    </span>

    <button
      type="button"
      class="u-list-pagination__nav btn-prev"
      :disabled="currentPage <= 1 || pageCount === 0"
      aria-label="Previous page"
      @click="goToPage(currentPage - 1)"
    >
      ‹
    </button>

    <ul class="u-list-pagination__pager el-pager">
      <li v-for="(item, index) in pageItems" :key="`${item}-${index}`">
        <span v-if="item === 'ellipsis'" class="u-list-pagination__ellipsis" aria-hidden="true">…</span>
        <button
          v-else
          type="button"
          class="u-list-pagination__page"
          :class="{ 'is-active active': item === currentPage }"
          :aria-current="item === currentPage ? 'page' : undefined"
          @click="goToPage(item)"
        >
          {{ item }}
        </button>
      </li>
    </ul>

    <button
      type="button"
      class="u-list-pagination__nav btn-next"
      :disabled="currentPage >= pageCount || pageCount === 0"
      aria-label="Next page"
      @click="goToPage(currentPage + 1)"
    >
      ›
    </button>
  </nav>
</template>

<script setup lang="ts">
  import { ref, computed, watch, onMounted } from 'vue';

  interface Props {
    total: number;
    defaultPage?: number;
    size?: number;
  }

  const props = withDefaults(defineProps<Props>(), {
    defaultPage: 1,
    size: 25,
  });

  const emit = defineEmits<{
    (event: 'page-change', page: number): void;
  }>();

  const currentPage = ref(props.defaultPage);

  const pageCount = computed(() => Math.ceil(props.total / props.size));
  const minResult = computed(() => (currentPage.value - 1) * props.size + 1);
  const maxResult = computed(() => Math.min(currentPage.value * props.size, props.total));

  const pageItems = computed<Array<number | 'ellipsis'>>(() => {
    const totalPages = pageCount.value;
    if (totalPages <= 7) {
      return Array.from({ length: totalPages }, (_, index) => index + 1);
    }
    const items: Array<number | 'ellipsis'> = [1];
    const start = Math.max(2, currentPage.value - 1);
    const end = Math.min(totalPages - 1, currentPage.value + 1);

    if (start > 2) items.push('ellipsis');
    for (let page = start; page <= end; page++) {
      items.push(page);
    }
    if (end < totalPages - 1) items.push('ellipsis');
    items.push(totalPages);
    return items;
  });

  const goToPage = (page: number) => {
    if (pageCount.value <= 0) return;
    const clamped = Math.min(pageCount.value, Math.max(1, page));
    if (clamped === currentPage.value) return;
    currentPage.value = clamped;
    emit('page-change', clamped);
  };

  watch(
    [() => props.defaultPage, () => props.total],
    () => {
      currentPage.value = props.defaultPage;
      const maxPage = Math.max(1, pageCount.value);
      if (props.total > 0 && currentPage.value > maxPage) {
        currentPage.value = maxPage;
        emit('page-change', maxPage);
      }
    },
    { immediate: true }
  );

  onMounted(() => {
    currentPage.value = props.defaultPage;
  });

  defineExpose({ currentPage });
</script>

<style lang="scss">
  .u-list-pagination {
    display: flex;
    align-items: center;
    z-index: 2;
    height: 55px;
    min-height: 55px;
    padding-right: 8px;
    background: var(--color-background-white);
    box-shadow: 0px -5px 10px -3px rgba(43, 77, 111, 0.12);

    span.custom-total {
      flex-grow: 1;
      margin-left: 20px;
      color: var(--color-text-secondary, var(--color-neutral-700));
      font-size: var(--paragraph-03);
      font-weight: normal;
    }

    &__pager {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      margin: 0 4px;
      padding: 0;
      list-style: none;
    }

    &__nav,
    &__page {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-width: 28px;
      min-height: 28px;
      padding: 4px 8px;
      border: 0;
      border-radius: 3px;
      background: transparent;
      color: var(--color-text-secondary, var(--color-neutral-700));
      font: inherit;
      font-size: var(--paragraph-03);
      cursor: pointer;

      &:hover:not(:disabled) {
        background-color: var(--color-background-light, var(--color-neutral-100));
        color: var(--color-text-primary, var(--color-neutral-900));
      }

      &:focus-visible {
        outline: var(--ds-focus-ring);
        outline-offset: var(--ds-focus-offset);
      }

      &:disabled {
        cursor: not-allowed;
        color: var(--color-neutral-300);
      }
    }

    &__page.is-active {
      background-color: var(--color-primary-100, #e0f2fe);
      color: var(--color-text-primary, var(--color-neutral-900));
      font-weight: 600;
    }

    &__ellipsis {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-width: 24px;
      color: var(--color-text-secondary, var(--color-neutral-700));
    }
  }
</style>
