import {
  showMessageBox,
  type DsMessageBoxAction,
  type DsMessageBoxOptions,
  type DsMessageBoxResult,
} from '@/lib/feedback';

export type { DsMessageBoxAction, DsMessageBoxOptions, DsMessageBoxResult };

async function uMessageBox(
  optionsParam: DsMessageBoxOptions = {}
): Promise<DsMessageBoxResult | DsMessageBoxAction> {
  const options: DsMessageBoxOptions = { ...optionsParam };

  if (!options.customClass) {
    options.customClass = 'u-msg-box';
  } else {
    options.customClass = `${options.customClass} u-msg-box`;
  }

  return showMessageBox(options, 'alert');
}

export default uMessageBox;
