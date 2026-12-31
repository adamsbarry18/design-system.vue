import {
  showMessageBox,
  type DsMessageBoxAction,
  type DsMessageBoxOptions,
  type DsMessageBoxResult,
} from '@/lib/feedback';

export default function uPrompt(
  text: string,
  title: string = '',
  optionsParam: DsMessageBoxOptions = {}
): Promise<DsMessageBoxResult | DsMessageBoxAction> {
  const options: DsMessageBoxOptions = { ...optionsParam };
  options.customClass = options.customClass ? `${options.customClass} u-msg-box` : 'u-msg-box';

  return showMessageBox(
    {
      ...options,
      title: options.title ?? title,
      message: options.message ?? text,
    },
    'prompt'
  );
}
