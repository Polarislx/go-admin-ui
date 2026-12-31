<script setup lang="ts">
import type { SysApiPageReqVO, SysApiVO } from '#/api/system/api';

import { ref } from 'vue';

import { Page } from '@vben/common-ui';
import { IconifyIcon } from '@vben/icons';

import { Button, Popover, Tag } from 'antdv-next';

import { getSysApiPageApi } from '#/api/system/api';
import { useVbenVxeGrid } from '#/adapter/vxe-table';

import SysApiForm from './components/SysApiForm.vue';
import { gridOptions, searchFormSchema } from './data';

defineOptions({ name: 'SysApiManage' });

const sysApiFormRef = ref<InstanceType<typeof SysApiForm>>();
const [Grid, gridApi] = useVbenVxeGrid<SysApiVO>({
  tableTitle: '接口列表',
  formOptions: {
    schema: searchFormSchema,
    showCollapseButton: false,
    submitOnChange: false,
    submitOnEnter: true,
  },
  gridOptions: {
    ...gridOptions,
    proxyConfig: {
      ajax: {
        query: async (
          { page }: { page: { currentPage: number; pageSize: number } },
          formValues: Record<string, any>,
        ) => {
          const params: SysApiPageReqVO = {
            pageIndex: page.currentPage,
            pageSize: page.pageSize,
            ...formValues,
          };
          const res = await getSysApiPageApi(params);
          return { list: res.list ?? [], count: res.count ?? 0 };
        },
      },
    },
  },
});

function handleEdit(row: SysApiVO) {
  sysApiFormRef.value?.open(row);
}
</script>

<template>
  <Page>
    <Grid>
      <template #title="{ row }">
        <Tag v-if="!row.title" color="red">未命名</Tag>
        <Tag v-else :color="row.type === 'SYS' ? 'green' : ''">
          [{{ row.type }}] {{ row.title }}
        </Tag>
      </template>
      <template #path="{ row }">
        <Popover placement="top" :overlay-style="{ width: '360px' }">
          <template #content>
            <p>Handle: {{ row.handle || '-' }}</p>
            <p>Type: {{ row.type || '-' }}</p>
            <p>Title: {{ row.title || '未命名' }}</p>
          </template>
          <span>
            <Tag :color="row.action === 'GET' ? 'blue' : row.action === 'POST' ? 'green' : row.action === 'PUT' ? 'orange' : 'red'">
              {{ row.action }}
            </Tag>
            {{ row.path }}
          </span>
        </Popover>
      </template>
      <template #action="{ row }">
        <Button v-access:code="['admin:sysApi:edit']" type="link" size="small" @click="handleEdit(row)">
          <template #icon><IconifyIcon icon="ep:edit" /></template>
          编辑
        </Button>
      </template>
    </Grid>

    <SysApiForm ref="sysApiFormRef" @success="gridApi.query()" />
  </Page>
</template>
