<script setup lang="ts">
import type {
  GenDbTablePageReqVO,
  GenDbTableVO,
} from '#/api/infra/gen';

import { nextTick, ref } from 'vue';

import { useVbenModal } from '@vben/common-ui';

import { message } from 'antdv-next';

import {
  createGenTableApi,
  getGenDbTablePageApi,
} from '#/api/infra/gen';
import { useVbenVxeGrid } from '#/adapter/vxe-table';

import { importGridOptions, importSearchFormOptions, normalizeDbTable } from '../data';

const emit = defineEmits<{ success: [] }>();

const selectedCount = ref(0);

function handleSelectionChange() {
  selectedCount.value = gridApi.grid.getCheckboxRecords().length;
}

const [Grid, gridApi] = useVbenVxeGrid<GenDbTableVO>({
  tableTitle: '可导入数据库表',
  formOptions: importSearchFormOptions,
  gridOptions: {
    ...importGridOptions,
    proxyConfig: {
      autoLoad: false,
      ajax: {
        query: async (
          { page }: { page: { currentPage: number; pageSize: number } },
          formValues: Record<string, any>,
        ) => {
          selectedCount.value = 0;
          const params: GenDbTablePageReqVO = {
            pageIndex: page.currentPage,
            pageSize: page.pageSize,
            ...formValues,
          };
          const res = await getGenDbTablePageApi(params);
          return {
            list: (res.list ?? []).map(normalizeDbTable),
            count: res.count ?? 0,
          };
        },
      },
    },
  },
  gridEvents: {
    checkboxChange: handleSelectionChange,
    checkboxAll: handleSelectionChange,
  },
});

const [ImportModal, importModalApi] = useVbenModal({
  class: 'w-[1000px]',
  confirmText: '批量导入',
  onConfirm: async () => {
    const rows = gridApi.grid.getCheckboxRecords() as GenDbTableVO[];
    const tables = rows
      .map((row) => String(row.tableName ?? ''))
      .filter(Boolean);
    if (tables.length === 0) {
      message.warning('请选择要导入的数据库表');
      return;
    }
    importModalApi.lock();
    try {
      await createGenTableApi(tables.join(','));
      message.success(`成功导入 ${tables.length} 张表`);
      importModalApi.close();
      emit('success');
    } catch {
      // 请求层已提示
    } finally {
      importModalApi.unlock();
    }
  },
});

async function open() {
  selectedCount.value = 0;
  importModalApi.open();
  await nextTick();
  await gridApi.query();
}

defineExpose({ open });
</script>

<template>
  <ImportModal>
    <div class="mb-2 text-sm text-muted-foreground">
      已选择 {{ selectedCount }} 张表；导入仅新增配置，不会修改现有表。
    </div>
    <Grid class="h-[540px]" />
  </ImportModal>
</template>
