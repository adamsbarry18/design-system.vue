<template>
  <div class="u-code-block">
    <div v-if="filename || language || copyable" class="u-code-block__header">
      <div class="u-code-block__meta">
        <span v-if="filename" class="u-code-block__filename">{{ filename }}</span>
        <span v-if="language" class="u-code-block__lang">{{ language }}</span>
      </div>
      <button
        v-if="copyable"
        type="button"
        class="u-code-block__copy"
        :aria-label="copied ? dsT('commons.copied') : dsT('commons.copy-to-clipboard')"
        @click="copyCode"
      >
        <span aria-live="polite">
          {{ copied ? dsT('commons.copied') : dsT('commons.copy-to-clipboard') }}
        </span>
      </button>
    </div>

    <pre class="u-code-block__pre" tabindex="0"><code class="u-code-block__code"><span
        v-for="(line, index) in codeLines"
        :key="index"
        class="u-code-block__line"
      ><span v-if="showLineNumbers" class="u-code-block__ln" aria-hidden="true">{{ index + 1 }}</span
        ><span>{{ line }}</span></span></code></pre>
  </div>
</template>

<script setup lang="ts">
  import { computed, onBeforeUnmount, ref } from 'vue';
  import { dsT } from '@/lib/i18n';

  export interface UCodeBlockProps {
    code: string;
    language?: string;
    filename?: string;
    showLineNumbers?: boolean;
    copyable?: boolean;
  }

  const props = withDefaults(defineProps<UCodeBlockProps>(), {
    language: undefined,
    filename: undefined,
    showLineNumbers: false,
    copyable: true,
  });

  const emit = defineEmits<{
    (e: 'copy', code: string): void;
  }>();

  const copied = ref(false);
  let resetTimer: ReturnType<typeof setTimeout> | null = null;

  const codeLines = computed(() => props.code.replace(/\n$/, '').split('\n'));

  async function copyCode() {
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(props.code);
      }
      copied.value = true;
      emit('copy', props.code);
      if (resetTimer !== null) clearTimeout(resetTimer);
      resetTimer = setTimeout(() => {
        copied.value = false;
        resetTimer = null;
      }, 2000);
    } catch {
      copied.value = false;
    }
  }

  onBeforeUnmount(() => {
    if (resetTimer !== null) {
      clearTimeout(resetTimer);
      resetTimer = null;
    }
  });
</script>

<style lang="scss" scoped>
  .u-code-block {
    border: 1px solid var(--color-neutral-300, #d3d3d3);
    border-radius: 6px;
    background-color: var(--color-background-light, var(--color-neutral-100));
    overflow: hidden;

    &__header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      padding: 8px 14px;
      border-bottom: 1px solid var(--color-neutral-300, #d3d3d3);
      background-color: var(--color-background-white, #ffffff);
    }

    &__meta {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      min-width: 0;
    }

    &__filename {
      font-size: var(--caption, 12px);
      font-weight: 600;
      color: var(--color-text-primary, var(--color-neutral-900));
    }

    &__lang {
      font-size: 11px;
      font-weight: 600;
      text-transform: uppercase;
      color: var(--color-text-secondary, var(--color-neutral-700));
    }

    &__copy {
      min-height: 26px;
      padding: 0 10px;
      border: 1px solid var(--color-secondary-button-border, var(--color-neutral-400));
      border-radius: 4px;
      background-color: var(--color-background-white, #ffffff);
      color: var(--color-text-primary, var(--color-neutral-900));
      font: inherit;
      font-size: var(--caption, 12px);
      font-weight: 500;
      cursor: pointer;

      &:hover {
        background-color: var(--color-background-light, var(--color-neutral-100));
      }

      &:focus-visible {
        outline: var(--ds-focus-ring);
        outline-offset: var(--ds-focus-offset);
      }
    }

    &__pre {
      margin: 0;
      padding: 14px;
      overflow-x: auto;
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      font-size: 13px;
      line-height: 1.55;
      color: var(--color-text-primary, var(--color-neutral-900));

      &:focus-visible {
        outline: var(--ds-focus-ring);
        outline-offset: -3px;
      }
    }

    &__line {
      display: block;
    }

    &__ln {
      display: inline-block;
      min-width: 28px;
      margin-right: 12px;
      text-align: right;
      color: var(--color-text-secondary, var(--color-neutral-700));
      user-select: none;
    }
  }
</style>
