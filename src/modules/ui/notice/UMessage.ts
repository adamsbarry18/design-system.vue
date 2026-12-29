import { ElMessage, MessageOptions } from 'element-plus';
import { getCssVariable } from '@/libs/utils/Style';

export default function uMessage(optionsParam: MessageOptions = {}) {
  const options: MessageOptions = { ...optionsParam };

  options.customClass = options.customClass ? `${options.customClass} u-message` : 'u-message';
  if (options.type) {
    options.customClass = `-${options.type} ${options.customClass}`;
  }

  const rawTopOffset = parseInt(getCssVariable('--ds-top-offset') || '0', 10);
  const topOffset = Number.isNaN(rawTopOffset) ? 0 : rawTopOffset;
  options.offset = (options.offset ?? 20) + topOffset;

  const defaults: MessageOptions = { duration: 5000, showClose: true };

  return ElMessage({ ...defaults, ...options });
}
