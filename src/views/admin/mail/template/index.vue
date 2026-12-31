<script setup lang="ts">
import type { MailTemplatePageReqVO, MailTemplateVO } from '#/api/system/mail';

import { computed, ref } from 'vue';

import { Page } from '@vben/common-ui';
import { IconifyIcon } from '@vben/icons';

import { Button, message, Popconfirm, Tag } from 'antdv-next';

import {
  deleteMailTemplateApi,
  getMailTemplatePageApi,
} from '#/api/system/mail';
import { useVbenVxeGrid } from '#/adapter/vxe-table';
import { useDict } from '#/hooks/useDict';

import MailTemplateForm from './components/MailTemplateForm.vue';
import MailTemplatePreview from './components/MailTemplatePreview.vue';
import MailTemplateTestForm from './components/MailTemplateTestForm.vue';
import {
  getSearchFormOptions,
  gridOptions as templateGridOptions,
} from './data';

defineOptions({ name: 'MailTemplateManage' });

const templateFormRef = ref<InstanceType<typeof MailTemplateForm>>();
const templatePreviewRef = ref<InstanceType<typeof MailTemplatePreview>>();
const templateTestFormRef = ref<InstanceType<typeof MailTemplateTestForm>>();

const hasSelectedRows = ref(false);
const { sys_common_status } = useDict('sys_common_status');
const templateSearchFormOptions = getSearchFormOptions(
  computed(() => sys_common_status.value),
);

function handleSelectionChange() {
  hasSelectedRows.value = gridApi.grid.getCheckboxRecords().length > 0;
}

const [Grid, gridApi] = useVbenVxeGrid<MailTemplateVO>({
  tableTitle: '邮件模板列表',
  formOptions: templateSearchFormOptions,
  gridOptions: {
    ...templateGridOptions,
    proxyConfig: {
      ajax: {
        query: async (
          { page }: { page: { currentPage: number; pageSize: number } },
          formValues: Record<string, any>,
        ) => {
          hasSelectedRows.value = false;
          const params: MailTemplatePageReqVO = {
            pageIndex: page.currentPage,
            pageSize: page.pageSize,
            ...formValues,
          };
          const res = await getMailTemplatePageApi(params);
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
  templateFormRef.value?.openAdd();
}

function handleEdit(row: MailTemplateVO) {
  templateFormRef.value?.openEdit(row);
}

async function handleDelete(ids: string[]) {
  await deleteMailTemplateApi(ids);
  message.success('删除成功');
  gridApi.query();
}

async function handleBatchDelete() {
  const rows = gridApi.grid.getCheckboxRecords() as MailTemplateVO[];
  if (rows.length === 0) {
    message.warning('请选择要删除的数据');
    return;
  }
  await handleDelete(rows.map((row) => String(row.id)));
}

function handlePreview(row: MailTemplateVO) {
  templatePreviewRef.value?.open(row);
}

function handleTest(row: MailTemplateVO) {
  templateTestFormRef.value?.open(row);
}
</script>

<template>
  <Page>
    <Grid v-access:code="['system:mail-template:query']">
      <template #toolbar-tools>
        <Button
          v-access:code="['system:mail-template:create']"
          type="primary"
          @click="handleAdd"
        >
          新增
        </Button>
        <Popconfirm title="确认删除选中模板吗？" @confirm="handleBatchDelete">
          <Button
            v-access:code="['system:mail-template:delete']"
            class="ml-2"
            danger
            :disabled="!hasSelectedRows"
          >
            批量删除
          </Button>
        </Popconfirm>
      </template>

      <template #params="{ row }">
        <template v-if="row.params?.length">
          <Tag v-for="param in row.params" :key="param" color="blue">
            {{ '{' + param + '}' }}
          </Tag>
        </template>
        <span v-else class="text-muted-foreground">无</span>
      </template>
      <template #action="{ row }">
        <Button
          v-access:code="['system:mail-template:update']"
          type="link"
          size="small"
          @click="handleEdit(row)"
        >
          <template #icon><IconifyIcon icon="ep:edit" /></template>
          编辑
        </Button>
        <Button
          v-access:code="['system:mail-template:query']"
          type="link"
          size="small"
          @click="handlePreview(row)"
        >
          <template #icon><IconifyIcon icon="ep:view" /></template>
          预览
        </Button>
        <Button
          v-access:code="['system:mail-template:test']"
          type="link"
          size="small"
          @click="handleTest(row)"
        >
          <template #icon><IconifyIcon icon="ep:promotion" /></template>
          测试
        </Button>
        <Popconfirm
          title="确认删除该邮件模板吗？"
          @confirm="handleDelete([String(row.id)])"
        >
          <Button
            v-access:code="['system:mail-template:delete']"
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

    <MailTemplateForm ref="templateFormRef" @success="gridApi.query()" />
    <MailTemplatePreview ref="templatePreviewRef" />
    <MailTemplateTestForm ref="templateTestFormRef" />
  </Page>
</template>
