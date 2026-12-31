import { showMessage, type DsMessageHandle, type DsMessageOptions } from '@/lib/feedback';
import { getCssVariable } from '@/libs/utils/Style';

export type { DsMessageHandle, DsMessageOptions };

export default function uMessage(optionsParam: DsMessageOptions = {}): DsMessageHandle {
  const options: DsMessageOptions = { ...optionsParam };

  options.customClass = options.customClass ? `${options.customClass} u-message` : 'u-message';
  if (options.type) {
    options.customClass = `-${options.type} ${options.customClass}`;
  }

  const rawTopOffset = parseInt(getCssVariable('--ds-top-offset') || '0', 10);
  const topOffset = Number.isNaN(rawTopOffset) ? 0 : rawTopOffset;
  options.offset = (options.offset ?? 20) + topOffset;

  const defaults: DsMessageOptions = { duration: 5000, showClose: true };

  return showMessage({ ...defaults, ...options });
}
