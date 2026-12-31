<template>
  <div
    class="u-uploader"
    :class="{ '-uploading': isUploadInProgress, '-dragging': isDragging }"
    @dragover.prevent="onDragOver"
    @dragleave.prevent="onDragLeave"
    @drop.prevent="onDrop"
  >
    <input
      ref="fileInputRef"
      type="file"
      class="u-uploader__native"
      :accept="accept || undefined"
      :disabled="isUploadInProgress"
      @change="onFileSelected"
    />

    <div
      class="u-uploader__dropzone"
      :class="{ '-disabled': isUploadInProgress }"
      :role="input === null ? 'button' : undefined"
      :tabindex="input === null && !isUploadInProgress ? 0 : undefined"
      @click="onDropzoneClick"
      @keydown.enter.prevent="onDropzoneClick"
      @keydown.space.prevent="onDropzoneClick"
    >
      <div class="u-uploader-body">
        <template v-if="isUploadInProgress">
          <b class="primary-emphasis">{{ $t('commons.uploader.upload-in-progress') }}</b>
        </template>
        <template v-else>
          <div v-if="input !== null" class="file-preview">
            <icon-base icon="icon-list" :size="32" />
            <p class="file-name">{{ input.name }}</p>
            <button type="button" class="delete-file -button-like" @click.stop="onDelete">
              {{ $t('commons.form.delete') }}
            </button>
            <p class="file-specs">
              {{ $t('commons.uploader.file-size', { size: formattedFileSize }) }}
            </p>
          </div>
          <template v-else>
            <p class="uploader-prompt">
              <b class="primary-emphasis">{{ $t('commons.uploader.prompt.click') }}</b>
            </p>
            <p v-if="accept" class="file-specs">
              {{ $t('commons.uploader.accepted-files', { types: formattedAccept }) }}
            </p>
            <p v-if="maxFileSize" class="file-specs">
              {{
                $t('commons.uploader.max-file-size', {
                  size: formattedMaxFileSize,
                })
              }}
            </p>
          </template>
        </template>
      </div>
    </div>

    <p v-if="errorMessage" class="u-uploader__error" role="alert">
      {{ errorMessage }}
    </p>
  </div>
</template>

<script lang="ts" setup>
  import { ref, computed, watch, type PropType } from 'vue';
  import IconBase from '../icons/IconBase.vue';
  import { formatFileSize } from '@/libs/utils/Number';
  import { dsT } from '@/lib/i18n';

  const props = defineProps({
    modelValue: {
      type: Object as PropType<File | null>,
      default: null,
    },
    accept: {
      type: String,
      default: '',
    },
    maxFileSize: {
      type: Number,
      default: 0,
    },
  });

  const emit = defineEmits<{
    (e: 'update:modelValue', value: File | null): void;
    (e: 'change', value: File | null): void;
    (e: 'error', error: Error): void;
  }>();

  const fileInputRef = ref<HTMLInputElement | null>(null);
  const input = ref<File | null>(props.modelValue || null);
  const isUploadInProgress = ref(false);
  const isDragging = ref(false);
  const errorMessage = ref('');

  watch(
    () => props.modelValue,
    (newValue: File | null | undefined) => {
      input.value = newValue ?? null;
    },
    { immediate: true }
  );

  const formattedFileSize = computed(() => (input.value ? formatFileSize(input.value.size) : '0'));
  const formattedMaxFileSize = computed(() => formatFileSize(props.maxFileSize));
  const formattedAccept = computed(() => props.accept.replaceAll(',', ', '));

  const onChange = () => {
    emit('update:modelValue', input.value);
    emit('change', input.value);
  };

  const onDelete = () => {
    input.value = null;
    errorMessage.value = '';
    if (fileInputRef.value) {
      fileInputRef.value.value = '';
    }
    onChange();
  };

  const openFilePicker = () => {
    fileInputRef.value?.click();
  };

  const onDropzoneClick = () => {
    if (!isUploadInProgress.value && input.value === null) {
      openFilePicker();
    }
  };

  const processFile = (file: File) => {
    errorMessage.value = '';
    if (props.maxFileSize > 0 && file.size > props.maxFileSize) {
      errorMessage.value = dsT('commons.uploader.error.file-too-large');
      emit('error', new Error('FILE_TOO_LARGE'));
      return;
    }
    isUploadInProgress.value = true;
    setTimeout(() => {
      input.value = file;
      onChange();
      isUploadInProgress.value = false;
    }, 300);
  };

  const onFileSelected = (event: Event) => {
    const files = (event.target as HTMLInputElement).files;
    if (files && files[0]) {
      processFile(files[0]);
    }
  };

  const onDragOver = () => {
    isDragging.value = true;
  };

  const onDragLeave = () => {
    isDragging.value = false;
  };

  const onDrop = (event: DragEvent) => {
    isDragging.value = false;
    const files = event.dataTransfer?.files;
    if (files && files[0]) {
      processFile(files[0]);
    }
  };
</script>

<style lang="scss">
  .u-uploader {
    display: flex;
    flex-direction: column;
    gap: 8px;
    padding: 8px 0;

    &__native {
      position: absolute;
      width: 1px;
      height: 1px;
      margin: -1px;
      padding: 0;
      overflow: hidden;
      clip: rect(0, 0, 0, 0);
      white-space: nowrap;
      border: 0;
    }

    &__dropzone {
      width: 100%;
      padding: 48px 24px;
      border: 1px dashed var(--color-input-border);
      border-radius: 8px;
      background-color: var(--color-background-white, #ffffff);
      color: var(--color-text-primary, var(--color-neutral-900));
      font: inherit;
      text-align: center;
      cursor: pointer;
      transition:
        border-color 0.15s ease-in-out,
        background-color 0.15s ease-in-out;

      &:hover:not(:disabled) {
        border-color: var(--color-input-border-hover);
      }

      &:focus-visible {
        outline: var(--ds-focus-ring);
        outline-offset: var(--ds-focus-offset);
      }

      &:disabled {
        cursor: progress;
      }
    }

    &.-uploading &__dropzone,
    &.-dragging &__dropzone {
      border-color: var(--color-primary-button-bg, var(--color-blue-700));
      background-color: var(--color-primary-50, #f0f9ff);
    }

    .u-uploader-body {
      .primary-emphasis {
        color: var(--color-text-link, var(--color-blue-700));
      }

      .delete-file {
        border: 0;
        background: transparent;
        padding: 4px 8px;
        font: inherit;
        font-weight: 600;
        color: var(--color-status-error);
        cursor: pointer;
      }

      .file-specs {
        color: var(--color-text-secondary, var(--color-neutral-700));
      }
    }

    &__error {
      margin: 0;
      font-size: var(--caption, 12px);
      color: var(--color-status-error, #e03131);
    }
  }
</style>
