<script setup lang="ts">
import type {
  SysOperaLogPageReqVO,
  SysOperaLogVO,
} from '#/api/system/operate-log';

import { ref } from 'vue';

import { Page } from '@vben/common-ui';
import { IconifyIcon } from '@vben/icons';

import { Button, message, Popconfirm, Popover, Tag } from 'antdv-next';

import {
  deleteOperateLogApi,
  getOperateLogPageApi,
} from '#/api/system/operate-log';
import { useVbenVxeGrid } from '#/adapter/vxe-table';
import { useDict } from '#/hooks/useDict';

import OperLogDetail from './components/OperLogDetail.vue';
import { getOperLogSearchFormOptions, operLogGridOptions } from './data';

defineOptions({ name: 'SysOperLogManage' });

const { sys_common_status } = useDict('sys_common_status');

const operLogDetailRef = ref<InstanceType<typeof OperLogDetail>>();

// ==================== 表格 ====================
const hasSelectedRows = ref(false);

function handleSelectionChange() {
  hasSelectedRows.value = gridApi.grid.getCheckboxRecords().length > 0;
}

const [Grid, gridApi] = useVbenVxeGrid<SysOperaLogVO>({
  tableTitle: '操作日志列表',
  formOptions: getOperLogSearchFormOptions(sys_common_status),
  gridOptions: {
    ...operLogGridOptions,
    proxyConfig: {
      ajax: {
        query: async (
          { page }: { page: { currentPage: number; pageSize: number } },
          formValues: Record<string, any>,
        ) => {
          hasSelectedRows.value = false;
          const params: SysOperaLogPageReqVO = {
            pageIndex: page.currentPage,
            pageSize: page.pageSize,
            ...formValues,
          };
          const res = await getOperateLogPageApi(params);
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
  await deleteOperateLogApi(ids);
  message.success('删除成功');
  gridApi.query();
}

async function handleBatchDelete() {
  const rows = gridApi.grid.getCheckboxRecords();
  if (rows.length === 0) {
    message.warning('请选择要删除的数据');
    return;
  }
  await handleDelete(rows.map((row: SysOperaLogVO) => String(row.id)));
}

function handleDetail(row: SysOperaLogVO) {
  operLogDetailRef.value?.open(row);
}
</script>

<template>
  <Page>
    <Grid>
      <template #toolbar-tools>
        <Popconfirm title="确认删除选中项吗？" @confirm="handleBatchDelete">
          <Button
            v-access:code="['admin:sysOperLog:remove']"
            danger
            :disabled="!hasSelectedRows"
          >
            批量删除
          </Button>
        </Popconfirm>
      </template>
      <template #operUrl="{ row }">
        <Popover placement="top" :overlay-style="{ width: '360px' }">
          <template #content>
            <p>IP: {{ row.operIp }}</p>
            <p>地址: {{ row.operLocation || '-' }}</p>
            <p>耗时: {{ row.latencyTime || '-' }}</p>
          </template>
          <span>
            <Tag :color="row.requestMethod === 'GET' ? 'blue' : row.requestMethod === 'POST' ? 'green' : row.requestMethod === 'PUT' ? 'orange' : 'red'">
              {{ row.requestMethod }}
            </Tag>
            {{ row.operUrl }}
          </span>
        </Popover>
      </template>
      <template #action="{ row }">
        <Button v-access:code="['admin:sysOperLog:query']" type="link" size="small" @click="handleDetail(row)">
          <template #icon><IconifyIcon icon="ep:view" /></template>
          详情
        </Button>
      </template>
    </Grid>

    <OperLogDetail ref="operLogDetailRef" />
  </Page>
</template>
