import { ElMessageBox, type ElMessageBoxOptions, type MessageBoxData } from 'element-plus';
import { h, type Component } from 'vue';

interface AConfirmOptions extends ElMessageBoxOptions {
  component?: Component;
  props?: Record<string, unknown>;
}

export default async function uConfirm(
  text: string | AConfirmOptions,
  title: string = '',
  optionsParam: AConfirmOptions = {}
): Promise<MessageBoxData> {
  let options: AConfirmOptions = optionsParam;

  if (typeof text === 'object') {
    options = text;
    text = '';
  }

  options.customClass = 'u-msg-box';

  if (options?.component) {
    const msgOptions: ElMessageBoxOptions = {
      message: h(options.component, {
        props: options.props,
      }),
      title: options.title,
    };
    return ElMessageBox(msgOptions);
  }

  return ElMessageBox.confirm(text as string, title, options);
}
