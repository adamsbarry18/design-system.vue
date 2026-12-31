import { createVNode, render, type Component, type VNode } from 'vue';
import { dsT } from './i18n';

export type FeedbackType = '' | 'success' | 'warning' | 'info' | 'error';

export interface DsMessageOptions {
  message?: string | VNode;
  type?: FeedbackType;
  duration?: number;
  showClose?: boolean;
  customClass?: string;
  offset?: number;
  onClose?: () => void;
}

export interface DsMessageHandle {
  close: () => void;
}

export interface DsNotificationOptions {
  title: string;
  message: string;
  type?: FeedbackType;
  duration?: number;
  offset?: number;
  onClose?: () => void;
}

export interface DsMessageBoxOptions {
  title?: string;
  message?: string | VNode;
  type?: FeedbackType;
  customClass?: string;
  showCancelButton?: boolean;
  showConfirmButton?: boolean;
  confirmButtonText?: string;
  cancelButtonText?: string;
  confirmButtonClass?: string;
  cancelButtonClass?: string;
  closeOnClickModal?: boolean;
  closeOnPressEscape?: boolean;
  inputPlaceholder?: string;
  inputValue?: string;
  inputType?: string;
  component?: Component;
  props?: Record<string, unknown>;
}

export type DsMessageBoxAction = 'confirm' | 'cancel' | 'close';

export interface DsMessageBoxResult {
  value: string;
  action: DsMessageBoxAction;
}

const MESSAGE_STACK_ID = 'ds-message-stack';
const NOTIFICATION_STACK_ID = 'ds-notification-stack';

function ensureStackContainer(id: string, topOffset: number, align: 'center' | 'right'): HTMLElement {
  let container = document.getElementById(id);
  if (!container) {
    container = document.createElement('div');
    container.id = id;
    container.setAttribute('aria-live', 'polite');
    container.style.position = 'fixed';
    container.style.zIndex = '3000';
    container.style.display = 'flex';
    container.style.flexDirection = 'column';
    container.style.gap = '10px';
    container.style.pointerEvents = 'none';
    if (align === 'center') {
      container.style.left = '50%';
      container.style.transform = 'translateX(-50%)';
      container.style.alignItems = 'center';
    } else {
      container.style.right = '16px';
      container.style.alignItems = 'flex-end';
    }
    document.body.appendChild(container);
  }
  container.style.top = `${Math.max(12, topOffset)}px`;
  return container;
}

function removeElement(el: HTMLElement, onClose?: () => void) {
  if (!el.parentNode) return;
  el.parentNode.removeChild(el);
  onClose?.();
}

export function showMessage(options: DsMessageOptions = {}): DsMessageHandle {
  if (typeof document === 'undefined') {
    return { close: () => undefined };
  }

  const duration = options.duration ?? 5000;
  const showClose = options.showClose ?? true;
  const container = ensureStackContainer(MESSAGE_STACK_ID, options.offset ?? 20, 'center');

  const toast = document.createElement('div');
  toast.setAttribute('role', options.type === 'error' || options.type === 'warning' ? 'alert' : 'status');
  toast.className = ['ds-toast', options.customClass || ''].filter(Boolean).join(' ');
  toast.style.pointerEvents = 'auto';
  toast.style.display = 'inline-flex';
  toast.style.alignItems = 'center';
  toast.style.gap = '12px';
  toast.style.minHeight = '44px';
  toast.style.padding = '10px 16px';
  toast.style.borderRadius = '4px';
  toast.style.border = '1px solid var(--color-neutral-200, #e6e6e6)';
  toast.style.backgroundColor = 'var(--color-background-white, #ffffff)';
  toast.style.color = 'var(--color-text-primary, #333333)';
  toast.style.boxShadow = 'var(--box-shadow-m)';
  toast.style.fontSize = 'var(--paragraph-03, 14px)';
  toast.style.maxWidth = 'min(90vw, 520px)';

  if (options.type === 'error') toast.style.borderLeft = '6px solid var(--color-status-error, #e03131)';
  if (options.type === 'success') toast.style.borderLeft = '6px solid var(--color-status-success, #047857)';
  if (options.type === 'warning') toast.style.borderLeft = '6px solid var(--color-status-warning, #9c4221)';
  if (options.type === 'info') toast.style.borderLeft = '6px solid var(--color-status-active, #0369a1)';

  const content = document.createElement('span');
  content.className = 'el-message__content';
  if (typeof options.message === 'string') {
    content.textContent = options.message;
  } else if (options.message) {
    render(options.message, content);
  }
  toast.appendChild(content);

  let timer: ReturnType<typeof setTimeout> | null = null;
  const close = () => {
    if (timer !== null) {
      clearTimeout(timer);
      timer = null;
    }
    if (typeof options.message !== 'string' && options.message) {
      render(null, content);
    }
    removeElement(toast, options.onClose);
  };

  if (showClose) {
    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.textContent = '×';
    closeBtn.setAttribute('aria-label', dsT('commons.close'));
    closeBtn.style.border = '0';
    closeBtn.style.background = 'transparent';
    closeBtn.style.color = 'inherit';
    closeBtn.style.cursor = 'pointer';
    closeBtn.style.fontSize = '18px';
    closeBtn.style.lineHeight = '1';
    closeBtn.style.padding = '2px 4px';
    closeBtn.addEventListener('click', close);
    toast.appendChild(closeBtn);
  }

  container.appendChild(toast);

  if (duration > 0) {
    timer = setTimeout(close, duration);
  }

  return { close };
}

export function showNotification(options: DsNotificationOptions): DsMessageHandle {
  if (typeof document === 'undefined') {
    return { close: () => undefined };
  }

  const duration = options.duration ?? 4500;
  const container = ensureStackContainer(NOTIFICATION_STACK_ID, options.offset ?? 60, 'right');

  const card = document.createElement('div');
  card.setAttribute('role', options.type === 'error' || options.type === 'warning' ? 'alert' : 'status');
  card.style.pointerEvents = 'auto';
  card.style.width = 'min(90vw, 340px)';
  card.style.padding = '14px 16px';
  card.style.borderRadius = '6px';
  card.style.border = '1px solid var(--color-neutral-200, #e6e6e6)';
  card.style.backgroundColor = 'var(--color-background-white, #ffffff)';
  card.style.color = 'var(--color-text-primary, #333333)';
  card.style.boxShadow = 'var(--box-shadow-l)';

  if (options.type === 'error') card.style.borderLeft = '5px solid var(--color-status-error, #e03131)';
  if (options.type === 'success') card.style.borderLeft = '5px solid var(--color-status-success, #047857)';
  if (options.type === 'warning') card.style.borderLeft = '5px solid var(--color-status-warning, #9c4221)';
  if (options.type === 'info') card.style.borderLeft = '5px solid var(--color-status-active, #0369a1)';

  const header = document.createElement('div');
  header.style.display = 'flex';
  header.style.alignItems = 'center';
  header.style.justifyContent = 'space-between';
  header.style.gap = '8px';

  const titleEl = document.createElement('strong');
  titleEl.textContent = options.title;
  titleEl.style.fontSize = 'var(--paragraph-03, 14px)';
  header.appendChild(titleEl);

  let timer: ReturnType<typeof setTimeout> | null = null;
  const close = () => {
    if (timer !== null) {
      clearTimeout(timer);
      timer = null;
    }
    removeElement(card, options.onClose);
  };

  const closeBtn = document.createElement('button');
  closeBtn.type = 'button';
  closeBtn.textContent = '×';
  closeBtn.setAttribute('aria-label', dsT('commons.close'));
  closeBtn.style.border = '0';
  closeBtn.style.background = 'transparent';
  closeBtn.style.color = 'inherit';
  closeBtn.style.cursor = 'pointer';
  closeBtn.style.fontSize = '18px';
  closeBtn.style.lineHeight = '1';
  closeBtn.addEventListener('click', close);
  header.appendChild(closeBtn);

  const bodyEl = document.createElement('p');
  bodyEl.textContent = options.message;
  bodyEl.style.margin = '6px 0 0';
  bodyEl.style.fontSize = 'var(--caption, 12px)';
  bodyEl.style.color = 'var(--color-text-secondary, #666666)';
  bodyEl.style.lineHeight = '1.45';

  card.appendChild(header);
  card.appendChild(bodyEl);
  container.appendChild(card);

  if (duration > 0) {
    timer = setTimeout(close, duration);
  }

  return { close };
}

export function showMessageBox(
  options: DsMessageBoxOptions,
  mode: 'alert' | 'confirm' | 'prompt' = 'alert'
): Promise<DsMessageBoxResult | DsMessageBoxAction> {
  if (typeof document === 'undefined') {
    return Promise.reject('close');
  }

  const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;

  return new Promise((resolve, reject) => {
    const backdrop = document.createElement('div');
    backdrop.className = 'ds-msg-box-backdrop';
    backdrop.style.position = 'fixed';
    backdrop.style.inset = '0';
    backdrop.style.zIndex = '2500';
    backdrop.style.display = 'flex';
    backdrop.style.alignItems = 'center';
    backdrop.style.justifyContent = 'center';
    backdrop.style.padding = '16px';
    backdrop.style.backgroundColor = 'rgba(0, 0, 0, 0.45)';

    const box = document.createElement('div');
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-modal', 'true');
    if (options.title) {
      box.setAttribute('aria-label', options.title);
    }
    box.tabIndex = -1;
    box.className = ['u-msg-box', options.customClass || ''].filter(Boolean).join(' ');
    box.style.minWidth = 'min(90vw, 440px)';
    box.style.maxWidth = 'min(95vw, 680px)';
    box.style.borderRadius = '6px';
    box.style.backgroundColor = 'var(--color-background-white, #ffffff)';
    box.style.color = 'var(--color-text-primary, #333333)';
    box.style.boxShadow = 'var(--box-shadow-xl)';
    box.style.overflow = 'hidden';

    let mountedCustom = false;
    const contentHost = document.createElement('div');
    contentHost.className = 'el-message-box__content';
    contentHost.style.padding = '20px';

    let inputEl: HTMLInputElement | null = null;

    const cleanup = () => {
      document.removeEventListener('keydown', onKeydown);
      if (mountedCustom) {
        render(null, contentHost);
      }
      backdrop.parentNode?.removeChild(backdrop);
      previousFocus?.focus();
    };

    const finishConfirm = () => {
      const value = inputEl ? inputEl.value : '';
      cleanup();
      if (mode === 'prompt') {
        resolve({ value, action: 'confirm' });
      } else {
        resolve('confirm');
      }
    };

    const finishCancel = (reason: 'cancel' | 'close') => {
      cleanup();
      reject(reason);
    };

    const onKeydown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && (options.closeOnPressEscape ?? true)) {
        finishCancel('close');
      }
    };

    if (options.title) {
      const header = document.createElement('div');
      header.className = 'el-message-box__header';
      header.style.display = 'flex';
      header.style.alignItems = 'center';
      header.style.justifyContent = 'space-between';
      header.style.padding = '16px 20px';
      header.style.backgroundColor = 'var(--color-background-light, #f2f2f2)';

      const titleEl = document.createElement('h2');
      titleEl.textContent = options.title;
      titleEl.style.margin = '0';
      titleEl.style.fontSize = 'var(--heading-04, 19px)';
      titleEl.style.fontWeight = '700';
      header.appendChild(titleEl);

      const closeBtn = document.createElement('button');
      closeBtn.type = 'button';
      closeBtn.textContent = '×';
      closeBtn.setAttribute('aria-label', dsT('commons.close'));
      closeBtn.style.border = '0';
      closeBtn.style.background = 'transparent';
      closeBtn.style.color = 'inherit';
      closeBtn.style.cursor = 'pointer';
      closeBtn.style.fontSize = '22px';
      closeBtn.style.lineHeight = '1';
      closeBtn.addEventListener('click', () => finishCancel('close'));
      header.appendChild(closeBtn);

      box.appendChild(header);
    }

    if (options.component) {
      render(createVNode(options.component, options.props ?? {}), contentHost);
      mountedCustom = true;
    } else if (typeof options.message === 'string') {
      const msg = document.createElement('p');
      msg.textContent = options.message;
      msg.style.margin = '0';
      msg.style.fontSize = 'var(--paragraph-03, 14px)';
      contentHost.appendChild(msg);
    } else if (options.message) {
      render(options.message, contentHost);
      mountedCustom = true;
    }

    if (mode === 'prompt') {
      inputEl = document.createElement('input');
      inputEl.type = options.inputType ?? 'text';
      inputEl.value = options.inputValue ?? '';
      inputEl.placeholder = options.inputPlaceholder ?? '';
      inputEl.style.width = '100%';
      inputEl.style.marginTop = '12px';
      inputEl.style.padding = '8px 12px';
      inputEl.style.border = '1px solid var(--color-input-border, #b3b3b3)';
      inputEl.style.borderRadius = '4px';
      inputEl.style.backgroundColor = 'var(--color-background-white, #ffffff)';
      inputEl.style.color = 'var(--color-text-primary, #333333)';
      inputEl.addEventListener('keydown', (event) => {
        if (event.key === 'Enter') finishConfirm();
      });
      contentHost.appendChild(inputEl);
    }

    box.appendChild(contentHost);

    const footer = document.createElement('div');
    footer.className = 'el-message-box__btns';
    footer.style.display = 'flex';
    footer.style.justifyContent = 'flex-end';
    footer.style.gap = '10px';
    footer.style.padding = '12px 20px 20px';

    const showCancel = options.showCancelButton ?? (mode === 'confirm' || mode === 'prompt');
    if (showCancel) {
      const cancelBtn = document.createElement('button');
      cancelBtn.type = 'button';
      cancelBtn.className = ['u-button', '-secondary', options.cancelButtonClass || '']
        .filter(Boolean)
        .join(' ');
      cancelBtn.textContent = options.cancelButtonText ?? dsT('commons.form.cancel');
      cancelBtn.addEventListener('click', () => finishCancel('cancel'));
      footer.appendChild(cancelBtn);
    }

    if (options.showConfirmButton ?? true) {
      const confirmBtn = document.createElement('button');
      confirmBtn.type = 'button';
      confirmBtn.className = ['u-button', '-primary', options.confirmButtonClass || '']
        .filter(Boolean)
        .join(' ');
      confirmBtn.textContent = options.confirmButtonText ?? dsT('commons.form.ok');
      confirmBtn.addEventListener('click', finishConfirm);
      footer.appendChild(confirmBtn);
    }

    box.appendChild(footer);
    backdrop.appendChild(box);
    backdrop.addEventListener('mousedown', (event) => {
      if (event.target === backdrop && (options.closeOnClickModal ?? true)) {
        finishCancel('close');
      }
    });

    document.addEventListener('keydown', onKeydown);
    document.body.appendChild(backdrop);

    if (inputEl) {
      inputEl.focus();
    } else {
      box.focus();
    }
  });
}
