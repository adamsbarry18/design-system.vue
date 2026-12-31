import { ref } from 'vue';
import { UList, UListColumn } from '@/modules/ui';
import { listData } from '../_data/list';

export default {
  title: 'data/ListColumn',
};

export const ListColumn = () => ({
  components: { UList, UListColumn },
  template: `
  <div style="padding: 20px;">
    <u-list :data="data" :list-key="listKey" :show-header="false" style="width: 100%">
      <!-- Colonne pour le nom -->
      <u-list-column
        column-key="colName"
        label="Name"
        sort-prop="name"
        width="200"
        align="left"
        sortable
      >
        <template #header>
          <div>Custom Header: Name</div>
        </template>
        <template #default="{ row }">
          <span>{{ row.name }}</span>
        </template>
      </u-list-column>
      <!-- Colonne pour les actions -->
      <u-list-column
        column-key="colActions"
        label="Actions"
        sort-prop="actions"
        width="100"
        align="right"
        sortable
      >
        <template #header>
          <div>Custom Header: Actions</div>
        </template>
        <template #default="{ row }">
          <span>{{ row.actions }}</span>
        </template>
      </u-list-column>
    </u-list>
  </div>
`,
  setup() {
    const data = ref(listData);
    const listKey = 'testList';
    return { data, listKey };
  },
});
