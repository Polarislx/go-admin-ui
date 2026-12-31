<script setup lang="ts">
import type { SysPostPageReqVO, SysPostVO } from '#/api/system/post';

import { computed, ref } from 'vue';

import { Page } from '@vben/common-ui';
import { IconifyIcon } from '@vben/icons';

import { Button, message, Popconfirm } from 'antdv-next';

import { deletePostApi, getPostPageApi } from '#/api/system/post';
import { useVbenVxeGrid } from '#/adapter/vxe-table';
import { useDict } from '#/hooks/useDict';

import PostForm from './components/PostForm.vue';
import { getSearchFormSchema, gridOptions } from './data';

const { sys_common_status } = useDict('sys_common_status');

defineOptions({ name: 'SysPostManage' });

const postFormRef = ref<InstanceType<typeof PostForm>>();

const searchFormSchema = getSearchFormSchema(
  computed(() => sys_common_status.value),
);

// ==================== 表格 ====================
const hasSelectedRows = ref(false);

function handleSelectionChange() {
  hasSelectedRows.value = gridApi.grid.getCheckboxRecords().length > 0;
}

const [Grid, gridApi] = useVbenVxeGrid<SysPostVO>({
  tableTitle: '岗位列表',
  gridOptions: {
    ...gridOptions,
    proxyConfig: {
      ajax: {
        query: async ({ page }: { page: { currentPage: number; pageSize: number } }, formValues: Record<string, any>) => {
          hasSelectedRows.value = false;
          const params: SysPostPageReqVO = {
            pageIndex: page.currentPage,
            pageSize: page.pageSize,
            ...formValues,
          };
          const res = await getPostPageApi(params);
          return {
            list: res.list,
            count: res.count,
          };
        },
      },
    },
  },
  gridEvents: {
    checkboxChange: handleSelectionChange,
    checkboxAll: handleSelectionChange,
  },
  formOptions: {
    schema: searchFormSchema,
    wrapperClass: 'grid-cols-4',
    showCollapseButton: false,
    submitOnChange: false,
    submitOnEnter: true,
  },
});

function handleAdd() {
  postFormRef.value?.open();
}

function handleEdit(row: SysPostVO) {
  postFormRef.value?.open(row);
}

async function handleDelete(ids: string[]) {
  await deletePostApi(ids);
  message.success('删除成功');
  gridApi.query();
}

function handleBatchDelete() {
  const selected = gridApi.grid.getCheckboxRecords();
  if (selected.length === 0) {
    message.warning('请选择要删除的数据');
    return;
  }
  handleDelete(selected.map((item: SysPostVO) => item.postId!));
}
</script>

<template>
  <Page>
    <Grid>
      <template #toolbar-tools>
        <Button v-access:code="['admin:sysPost:add']" type="primary" @click="handleAdd">
          新增
        </Button>
        <Popconfirm title="确认删除选中项吗？" @confirm="handleBatchDelete">
          <Button
            v-access:code="['admin:sysPost:remove']"
            class="ml-2"
            danger
            :disabled="!hasSelectedRows"
          >
            批量删除
          </Button>
        </Popconfirm>
      </template>
      <template #action="{ row }">
        <Button v-access:code="['admin:sysPost:edit']" type="link" size="small" @click="handleEdit(row)">
          <template #icon><IconifyIcon icon="ep:edit" /></template>
          编辑
        </Button>
        <Popconfirm title="确认删除该条数据吗？" @confirm="handleDelete([row.postId!])">
          <Button v-access:code="['admin:sysPost:remove']" type="link" size="small" danger>
            <template #icon><IconifyIcon icon="ep:delete" /></template>
            删除
          </Button>
        </Popconfirm>
      </template>
    </Grid>

    <PostForm ref="postFormRef" @success="gridApi.query()" />
  </Page>
</template>
