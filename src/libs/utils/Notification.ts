import { showNotification } from '@/lib/feedback';
import { getCssVariable } from './Style';

export const DISPLAY_TYPE = {
  PERSISTENT: 'persistent',
  PERSISTENT_SHORT: 'persistent_short',
  SHORT: 'short',
} as const;
export type DisplayType = (typeof DISPLAY_TYPE)[keyof typeof DISPLAY_TYPE];

type NotificationType = '' | 'success' | 'warning' | 'info' | 'error';

interface ShortLivedParams {
  title: string;
  message: string;
  type?: NotificationType;
  duration?: number;
}

interface PersistentOptions {
  context?: unknown;
  isError?: boolean;
  icon?: string;
}

interface NotifyParams extends ShortLivedParams {
  template?: string;
  display?: DisplayType;
  duration?: number;
  options?: PersistentOptions;
}

export default class RootNotification {
  static shortLivedNotify({ title, message, type = '', duration = 4500 }: ShortLivedParams): void {
    const rawTopOffset = parseInt(getCssVariable('--ds-top-offset') || '0', 10);
    const topOffset = Number.isNaN(rawTopOffset) ? 0 : rawTopOffset;
    showNotification({
      title,
      message,
      type,
      duration,
      offset: 60 + topOffset,
    });
  }

  static persistentNotify(title: string, message: string, type: NotificationType = ''): void {
    this.shortLivedNotify({ title, message, type, duration: 0 });
  }

  static notify({
    title,
    message,
    type = '',
    display = DISPLAY_TYPE.SHORT,
    duration = 4500,
  }: NotifyParams): void {
    if (display === DISPLAY_TYPE.SHORT || display === DISPLAY_TYPE.PERSISTENT_SHORT) {
      if (!title) {
        throw new Error('short notify required title');
      }
      this.shortLivedNotify({ title, message, type, duration });
    }

    if (display === DISPLAY_TYPE.PERSISTENT || display === DISPLAY_TYPE.PERSISTENT_SHORT) {
      this.persistentNotify(title, message, type);
    }

    if (!Object.values(DISPLAY_TYPE).includes(display)) {
      throw new Error('display is not equal to: ' + Object.keys(DISPLAY_TYPE).toString());
    }
  }

  static success({ title, message, template, display, duration = 4500, options }: NotifyParams): void {
    this.notify({
      title,
      message,
      type: 'success',
      template,
      display,
      duration,
      options,
    });
  }

  static warning({ title, message, template, display, duration = 4500, options }: NotifyParams): void {
    this.notify({
      title,
      message,
      type: 'warning',
      template,
      display,
      duration,
      options,
    });
  }

  static info({ title, message, template, display, duration = 4500, options }: NotifyParams): void {
    this.notify({
      title,
      message,
      type: 'info',
      template,
      display,
      duration,
      options,
    });
  }

  static error({ title, message, template, display, duration = 4500, options }: NotifyParams): void {
    this.notify({
      title,
      message,
      type: 'error',
      template,
      display,
      duration,
      options: { ...options, isError: true },
    });
  }
}
