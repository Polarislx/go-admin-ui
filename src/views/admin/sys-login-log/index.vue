<script setup lang="ts">
import type {
  SysLoginLogPageReqVO,
  SysLoginLogVO,
} from '#/api/system/login-log';

import { ref } from 'vue';

import { Page } from '@vben/common-ui';
import { IconifyIcon } from '@vben/icons';

import { Button, message, Popconfirm, Popover } from 'antdv-next';

import { deleteLoginLogApi, getLoginLogPageApi } from '#/api/system/login-log';
import { useVbenVxeGrid } from '#/adapter/vxe-table';
import { useDict } from '#/hooks/useDict';

import { getLoginLogSearchFormOptions, loginLogGridOptions } from './data';

defineOptions({ name: 'SysLoginLogManage' });

const { sys_common_status } = useDict('sys_common_status');

// ==================== 表格 ====================
const hasSelectedRows = ref(false);

function handleSelectionChange() {
  hasSelectedRows.value = gridApi.grid.getCheckboxRecords().length > 0;
}

const [Grid, gridApi] = useVbenVxeGrid<SysLoginLogVO>({
  tableTitle: '登录日志列表',
  formOptions: getLoginLogSearchFormOptions(sys_common_status),
  gridOptions: {
    ...loginLogGridOptions,
    proxyConfig: {
      ajax: {
        query: async (
          { page }: { page: { currentPage: number; pageSize: number } },
          formValues: Record<string, any>,
        ) => {
          hasSelectedRows.value = false;
          const params: SysLoginLogPageReqVO = {
            pageIndex: page.currentPage,
            pageSize: page.pageSize,
            ...formValues,
          };
          const res = await getLoginLogPageApi(params);
          return { list: res.list ?? [], count: res.count ?? 0 };
        },
      },
    },
  },
  gridEvents: {
    checkboxChange: handleSelectionChange,
    checkboxAll: handleSelectionChange,
  },
});

// ==================== 删除 ====================
async function handleDelete(ids: string[]) {
  await deleteLoginLogApi(ids);
  message.success('删除成功');
  gridApi.query();
}

async function handleBatchDelete() {
  const rows = gridApi.grid.getCheckboxRecords();
  if (rows.length === 0) {
    message.warning('请选择要删除的数据');
    return;
  }
  await handleDelete(rows.map((row: SysLoginLogVO) => String(row.id)));
}
</script>

<template>
  <Page>
    <Grid>
      <template #toolbar-tools>
        <Popconfirm title="确认删除选中项吗？" @confirm="handleBatchDelete">
          <Button
            v-access:code="['admin:sysLoginLog:remove']"
            danger
            :disabled="!hasSelectedRows"
          >
            批量删除
          </Button>
        </Popconfirm>
      </template>
      <template #ipaddr="{ row }">
        <Popover :overlay-style="{ width: '300px' }">
          <template #content>
            <p>登录地址: {{ row.loginLocation || '-' }}</p>
            <p>浏览器: {{ row.browser || '-' }}</p>
            <p>操作系统: {{ row.os || '-' }}</p>
            <p>平台: {{ row.platform || '-' }}</p>
          </template>
          <span>{{ row.ipaddr }}</span>
        </Popover>
      </template>
      <template #action="{ row }">
        <Popconfirm title="确认删除该条日志吗？" @confirm="handleDelete([String(row.id)])">
          <Button v-access:code="['admin:sysLoginLog:remove']" type="link" size="small" danger>
            <template #icon><IconifyIcon icon="ep:delete" /></template>
            删除
          </Button>
        </Popconfirm>
      </template>
    </Grid>
  </Page>
</template>
