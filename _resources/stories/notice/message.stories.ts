import { UButton } from '@/modules/ui';
import { useNotification } from '@/composables/notification';

const { $message } = useNotification();

export default {
  title: 'Notice/Message',
};

export const Message = () => ({
  components: { UButton },
  template: '<u-button @click="showMessage()">Show message</u-button>',
  setup() {
    const showMessage = () => {
      $message({
        type: 'success',
        message: "Quelque chose s'est bien passé",
      });
    };

    return { showMessage };
  },
});
