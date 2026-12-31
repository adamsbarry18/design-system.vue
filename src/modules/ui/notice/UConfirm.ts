import {
  showMessageBox,
  type DsMessageBoxAction,
  type DsMessageBoxOptions,
  type DsMessageBoxResult,
} from '@/lib/feedback';
import type { Component } from 'vue';

interface AConfirmOptions extends DsMessageBoxOptions {
  component?: Component;
  props?: Record<string, unknown>;
}

export default async function uConfirm(
  text: string | AConfirmOptions,
  title: string = '',
  optionsParam: AConfirmOptions = {}
): Promise<DsMessageBoxResult | DsMessageBoxAction> {
  let options: AConfirmOptions = { ...optionsParam };
  let messageText = '';

  if (typeof text === 'object') {
    options = { ...text };
  } else {
    messageText = text;
  }

  options.customClass = options.customClass ? `${options.customClass} u-msg-box` : 'u-msg-box';

  if (options.component) {
    return showMessageBox(
      {
        ...options,
        title: options.title ?? title,
      },
      'confirm'
    );
  }

  return showMessageBox(
    {
      ...options,
      title: options.title ?? title,
      message: options.message ?? messageText,
    },
    'confirm'
  );
}
