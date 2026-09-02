<template>
  <div class="not-found-page">
    <h1>{{ $t('not-found.404.page.title') }}</h1>
    <p>{{ $t('not-found.404.page.content') }}</p>
    <u-button type="primary" @click="redirect">
      {{ $t('not-found.404.page.back') }}
    </u-button>
  </div>
</template>

<script setup lang="ts">
  import { useRouter } from 'vue-router';
  import UButton from '@/modules/ui/basic/UButton.vue';

  const router = useRouter();
  function redirect() {
    router.push({ name: 'home' });
  }
</script>

<style scoped lang="scss">
  .not-found-page {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    max-width: 640px;
    margin: 0 auto;
    padding: 72px 24px;

    h1 {
      margin: 0 0 12px;
      font-size: clamp(2rem, 4vw, 3rem);
    }

    p {
      margin: 0 0 24px;
      color: var(--color-neutral-700);
      line-height: 1.5;
    }
  }
</style>
