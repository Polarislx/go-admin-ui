<script setup lang="ts">
import type { SysDeptQueryReqVO, SysDeptVO } from '#/api/system/dept';

import { computed, ref } from 'vue';

import { Page } from '@vben/common-ui';
import { IconifyIcon } from '@vben/icons';

import { Button, message, Popconfirm } from 'antdv-next';

import { deleteDeptApi, getDeptListApi } from '#/api/system/dept';
import { useVbenVxeGrid } from '#/adapter/vxe-table';
import { useDict } from '#/hooks/useDict';

import DeptForm from './components/DeptForm.vue';
import { getSearchFormSchema, gridOptions } from './data';

defineOptions({ name: 'SysDeptManage' });

const { sys_common_status } = useDict('sys_common_status');

const deptFormRef = ref<InstanceType<typeof DeptForm>>();

const searchFormSchema = getSearchFormSchema(
  computed(() => sys_common_status.value),
);

const hasSelectedRows = ref(false);

function handleSelectionChange() {
  hasSelectedRows.value = gridApi.grid.getCheckboxRecords().length > 0;
}

const [Grid, gridApi] = useVbenVxeGrid<SysDeptVO>({
  tableTitle: '部门列表',
  gridOptions: {
    ...gridOptions,
    proxyConfig: {
      ajax: {
        query: async (
          _params: Record<string, unknown>,
          formValues: SysDeptQueryReqVO,
        ) => {
          hasSelectedRows.value = false;
          const params: SysDeptQueryReqVO = {
            ...formValues,
          };
          const res = await getDeptListApi(params);
          return {
            list: res,
            count: res.length,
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

function handleAdd(row?: SysDeptVO) {
  deptFormRef.value?.openAdd(row);
}

function handleEdit(row: SysDeptVO) {
  deptFormRef.value?.openEdit(row);
}

async function handleDelete(ids: string[]) {
  await deleteDeptApi(ids);
  message.success('删除成功');
  gridApi.query();
}

async function handleBatchDelete() {
  const rows = gridApi.grid.getCheckboxRecords();
  if (rows.length === 0) {
    message.warning('请选择要删除的数据');
    return;
  }
  await handleDelete(rows.map((row: SysDeptVO) => String(row.deptId)));
}
</script>

<template>
  <Page>
    <Grid>
      <template #toolbar-tools>
        <Button
          v-access:code="['system:dept:create']"
          type="primary"
          @click="handleAdd()"
        >
          新增
        </Button>
        <Popconfirm title="确认删除选中项吗？" @confirm="handleBatchDelete">
          <Button
            v-access:code="['system:dept:delete']"
            class="ml-2"
            danger
            :disabled="!hasSelectedRows"
          >
            批量删除
          </Button>
        </Popconfirm>
      </template>
      <template #action="{ row }">
        <Button
          v-access:code="['system:dept:update']"
          type="link"
          size="small"
          @click="handleEdit(row)"
        >
          <template #icon><IconifyIcon icon="ep:edit" /></template>
          编辑
        </Button>
        <Button
          v-access:code="['system:dept:create']"
          type="link"
          size="small"
          @click="handleAdd(row)"
        >
          <template #icon><IconifyIcon icon="ep:plus" /></template>
          新增下级
        </Button>
        <Popconfirm
          title="确认删除该部门吗？"
          @confirm="handleDelete([row.deptId!])"
        >
          <Button
            v-access:code="['system:dept:delete']"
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

    <DeptForm ref="deptFormRef" @success="gridApi.query()" />
  </Page>
</template>
