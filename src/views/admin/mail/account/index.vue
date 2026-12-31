<script setup lang="ts">
import type { MailAccountPageReqVO, MailAccountVO } from '#/api/system/mail';

import { computed, ref } from 'vue';

import { Page } from '@vben/common-ui';
import { IconifyIcon } from '@vben/icons';

import { Button, message, Popconfirm, Tag } from 'antdv-next';

import {
  deleteMailAccountApi,
  getMailAccountPageApi,
} from '#/api/system/mail';
import { useVbenVxeGrid } from '#/adapter/vxe-table';
import { useDict } from '#/hooks/useDict';

import MailAccountForm from './components/MailAccountForm.vue';
import MailAccountTestForm from './components/MailAccountTestForm.vue';
import {
  getSearchFormOptions,
  gridOptions as accountGridOptions,
} from './data';

defineOptions({ name: 'MailAccountManage' });

const accountFormRef = ref<InstanceType<typeof MailAccountForm>>();
const accountTestFormRef = ref<InstanceType<typeof MailAccountTestForm>>();

const hasSelectedRows = ref(false);
const { sys_common_status } = useDict('sys_common_status');
const accountSearchFormOptions = getSearchFormOptions(
  computed(() => sys_common_status.value),
);

function handleSelectionChange() {
  hasSelectedRows.value = gridApi.grid.getCheckboxRecords().length > 0;
}

const [Grid, gridApi] = useVbenVxeGrid<MailAccountVO>({
  tableTitle: '邮件账号列表',
  formOptions: accountSearchFormOptions,
  gridOptions: {
    ...accountGridOptions,
    proxyConfig: {
      ajax: {
        query: async (
          { page }: { page: { currentPage: number; pageSize: number } },
          formValues: Record<string, any>,
        ) => {
          hasSelectedRows.value = false;
          const params: MailAccountPageReqVO = {
            pageIndex: page.currentPage,
            pageSize: page.pageSize,
            ...formValues,
          };
          const res = await getMailAccountPageApi(params);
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

function handleAdd() {
  accountFormRef.value?.openAdd();
}

function handleEdit(row: MailAccountVO) {
  accountFormRef.value?.openEdit(row);
}

async function handleDelete(ids: string[]) {
  await deleteMailAccountApi(ids);
  message.success('删除成功');
  gridApi.query();
}

async function handleBatchDelete() {
  const rows = gridApi.grid.getCheckboxRecords() as MailAccountVO[];
  if (rows.length === 0) {
    message.warning('请选择要删除的数据');
    return;
  }
  await handleDelete(rows.map((row) => String(row.id)));
}

function handleTest(row: MailAccountVO) {
  accountTestFormRef.value?.open(row);
}
</script>

<template>
  <Page>
    <Grid v-access:code="['system:mail-account:query']">
      <template #toolbar-tools>
        <Button
          v-access:code="['system:mail-account:create']"
          type="primary"
          @click="handleAdd"
        >
          新增
        </Button>
        <Popconfirm title="确认删除选中账号吗？" @confirm="handleBatchDelete">
          <Button
            v-access:code="['system:mail-account:delete']"
            class="ml-2"
            danger
            :disabled="!hasSelectedRows"
          >
            批量删除
          </Button>
        </Popconfirm>
      </template>

      <template #host="{ row }">
        <span>{{ row.host }}:{{ row.port }}</span>
      </template>
      <template #encryption="{ row }">
        <Tag v-if="row.sslEnable" color="green">SSL</Tag>
        <Tag v-else-if="row.starttlsEnable" color="blue">STARTTLS</Tag>
        <span v-else class="text-muted-foreground">未启用</span>
      </template>
      <template #password="{ row }">
        <Tag :color="row.hasPassword ? 'green' : 'orange'">
          {{ row.hasPassword ? '已设置' : '未设置' }}
        </Tag>
      </template>
      <template #action="{ row }">
        <Button
          v-access:code="['system:mail-account:update']"
          type="link"
          size="small"
          @click="handleEdit(row)"
        >
          <template #icon><IconifyIcon icon="ep:edit" /></template>
          编辑
        </Button>
        <Button
          v-access:code="['system:mail-account:test']"
          type="link"
          size="small"
          @click="handleTest(row)"
        >
          <template #icon><IconifyIcon icon="ep:promotion" /></template>
          测试
        </Button>
        <Popconfirm
          title="确认删除该邮件账号吗？"
          @confirm="handleDelete([String(row.id)])"
        >
          <Button
            v-access:code="['system:mail-account:delete']"
            type="link"
            size="small"
            danger
          >
            <template #icon><IconifyIcon icon="ep:delete" /></template>
            删除
          </Button>
        </Popconfirm>
      </template>
    </Grid>

    <MailAccountForm ref="accountFormRef" @success="gridApi.query()" />
    <MailAccountTestForm ref="accountTestFormRef" />
  </Page>
</template>
