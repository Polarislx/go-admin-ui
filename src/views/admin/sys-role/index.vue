<script setup lang="ts">
import type { SysRolePageReqVO, SysRoleVO } from '#/api/system/role';
import { ref } from 'vue';

import { Page } from '@vben/common-ui';
import { IconifyIcon } from '@vben/icons';

import { Button, message, Popconfirm } from 'antdv-next';

import { deleteRoleApi, getRolePageApi } from '#/api/system/role';
import { useVbenVxeGrid } from '#/adapter/vxe-table';
import { useDict } from '#/hooks/useDict';

import RoleDataScopeForm from './components/RoleDataScopeForm.vue';
import RoleForm from './components/RoleForm.vue';
import RoleMenuForm from './components/RoleMenuForm.vue';
import { getSearchFormSchema, gridOptions } from './data';

defineOptions({ name: 'SysRoleManage' });

type RoleSearchFormValues = Omit<
  SysRolePageReqVO,
  'beginTime' | 'endTime' | 'pageIndex' | 'pageSize'
> & {
  createdAtRange?: string[];
};

const { sys_normal_disable } = useDict('sys_normal_disable');

const roleFormRef = ref<InstanceType<typeof RoleForm>>();
const roleMenuFormRef = ref<InstanceType<typeof RoleMenuForm>>();
const roleDataScopeFormRef = ref<InstanceType<typeof RoleDataScopeForm>>();

const searchFormSchema = getSearchFormSchema(sys_normal_disable.value);

const hasSelectedRows = ref(false);

function handleSelectionChange() {
  hasSelectedRows.value = gridApi.grid.getCheckboxRecords().length > 0;
}

const [Grid, gridApi] = useVbenVxeGrid<SysRoleVO>({
  tableTitle: '角色列表',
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
          formValues: RoleSearchFormValues,
        ) => {
          hasSelectedRows.value = false;
          const { createdAtRange, ...rest } = formValues;
          const params: SysRolePageReqVO = {
            pageIndex: page.currentPage,
            pageSize: page.pageSize,
            ...rest,
          };
          if (Array.isArray(createdAtRange) && createdAtRange.length === 2) {
            params.beginTime = `${createdAtRange[0]} 00:00:00`;
            params.endTime = `${createdAtRange[1]} 23:59:59`;
          }
          const res = await getRolePageApi(params);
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
  roleFormRef.value?.openAdd();
}

function handleEdit(row: SysRoleVO) {
  roleFormRef.value?.openEdit(row);
}

function handleMenu(row: SysRoleVO) {
  roleMenuFormRef.value?.open(row);
}

function handleDataScope(row: SysRoleVO) {
  roleDataScopeFormRef.value?.open(row);
}

async function handleDelete(ids: string[]) {
  await deleteRoleApi(ids);
  message.success('删除成功');
  gridApi.query();
}

async function handleBatchDelete() {
  const rows = gridApi.grid.getCheckboxRecords();
  if (rows.length === 0) {
    message.warning('请选择要删除的数据');
    return;
  }
  await handleDelete(rows.map((row: SysRoleVO) => String(row.roleId)));
}
</script>

<template>
  <Page>
    <Grid>
      <template #toolbar-tools>
        <Button
          v-access:code="['system:role:add']"
          type="primary"
          @click="handleAdd"
        >
          新增
        </Button>
        <Popconfirm title="确认删除选中项吗？" @confirm="handleBatchDelete">
          <Button
            v-access:code="['system:role:remove']"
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
          v-access:code="['system:role:edit']"
          type="link"
          size="small"
          @click="handleEdit(row)"
        >
          <template #icon><IconifyIcon icon="ep:edit" /></template>
          编辑
        </Button>
        <Button
          v-access:code="['system:role:menu']"
          type="link"
          size="small"
          @click="handleMenu(row)"
        >
          <template #icon><IconifyIcon icon="ep:menu" /></template>
          菜单权限
        </Button>
        <Button
          v-access:code="['system:role:data-scope']"
          type="link"
          size="small"
          @click="handleDataScope(row)"
        >
          <template #icon><IconifyIcon icon="ep:lock" /></template>
          数据权限
        </Button>
        <Popconfirm
          title="确认删除该角色吗？"
          @confirm="handleDelete([String(row.roleId)])"
        >
          <Button
            v-access:code="['system:role:remove']"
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

    <RoleForm ref="roleFormRef" @success="gridApi.query()" />
    <RoleMenuForm ref="roleMenuFormRef" />
    <RoleDataScopeForm
      ref="roleDataScopeFormRef"
      @success="gridApi.query()"
    />
  </Page>
</template>
