<script setup lang="ts">
import type { DeptTreeNode } from '#/api/system/dept';
import type { SysUserPageReqVO, SysUserVO } from '#/api/system/user';
import { computed, onMounted, ref, watch } from 'vue';

import { Page } from '@vben/common-ui';
import { IconifyIcon, LockKeyhole } from '@vben/icons';

import { Button, Input, message, Popconfirm, Tree } from 'antdv-next';

import { getDeptTreeApi } from '#/api/system/dept';
import { deleteUserApi, getUserPageApi } from '#/api/system/user';
import { useVbenVxeGrid } from '#/adapter/vxe-table';
import { useDict } from '#/hooks/useDict';

import UserForm from './components/UserForm.vue';
import UserResetPasswordForm from './components/UserResetPasswordForm.vue';
import { deptTreeFieldNames, getSearchFormSchema, gridOptions } from './data';

defineOptions({ name: 'SysUserManage' });

interface DeptTreeSelectEvent {
  selected: boolean;
}

type UserSearchFormValues = Omit<SysUserPageReqVO, 'pageIndex' | 'pageSize'>;

const { sys_common_status } = useDict('sys_common_status');

const userFormRef = ref<InstanceType<typeof UserForm>>();
const userResetPasswordFormRef =
  ref<InstanceType<typeof UserResetPasswordForm>>();

const deptName = ref('');
const deptOptions = ref<DeptTreeNode[]>([]);
const deptSelectedKeys = ref<string[]>([]);
const deptExpandedKeys = ref<string[]>([]);

function filterDeptTree(nodes: DeptTreeNode[], keyword: string): DeptTreeNode[] {
  return nodes.reduce<DeptTreeNode[]>((list, node) => {
    if (node.label.includes(keyword)) {
      list.push(node);
      return list;
    }
    const children = filterDeptTree(node.children ?? [], keyword);
    if (children.length) {
      list.push({ ...node, children });
    }
    return list;
  }, []);
}

const filteredDeptOptions = computed(() => {
  const keyword = deptName.value.trim();
  return keyword ? filterDeptTree(deptOptions.value, keyword) : deptOptions.value;
});

function collectIds(nodes: DeptTreeNode[]): string[] {
  return nodes.reduce<string[]>((list, node) => {
    list.push(node.id);
    if (node.children?.length) {
      list.push(...collectIds(node.children));
    }
    return list;
  }, []);
}

watch(
  filteredDeptOptions,
  (options) => {
    deptExpandedKeys.value = collectIds(options);
  },
  { immediate: true },
);

// 当前选中的部门过滤值（/id/ 路径形式）。gridApi.query() 不经表单提交，
// formValues 为空，须在 query 函数中以此兜底
let currentDeptId = '';

function handleDeptSelect(
  keys: (number | string)[],
  info: DeptTreeSelectEvent,
) {
  // antdv-next 的 info.node 无 dataRef，选中 id 从 selectedKeys 首参取
  if (info.selected && keys.length) {
    const id = String(keys[0]);
    deptSelectedKeys.value = [id];
    currentDeptId = `/${id}/`;
  } else {
    // 再次点击取消选中，清除部门过滤
    deptSelectedKeys.value = [];
    currentDeptId = '';
  }
  gridApi.formApi.setValues({ deptId: currentDeptId });
  gridApi.query();
}

const searchFormSchema = getSearchFormSchema(
  computed(() => sys_common_status.value),
);

const hasSelectedRows = ref(false);

function handleSelectionChange() {
  hasSelectedRows.value = gridApi.grid.getCheckboxRecords().length > 0;
}

const [Grid, gridApi] = useVbenVxeGrid<SysUserVO>({
  tableTitle: '用户列表',
  gridOptions: {
    ...gridOptions,
    proxyConfig: {
      ajax: {
        query: async (
          { page }: { page: { currentPage: number; pageSize: number } },
          formValues: UserSearchFormValues,
        ) => {
          hasSelectedRows.value = false;
          const params: SysUserPageReqVO = {
            pageIndex: page.currentPage,
            pageSize: page.pageSize,
            ...formValues,
          };
          // 部门树选择不经表单提交，query() 时 formValues 为空，兜底携带
          if (!params.deptId && currentDeptId) params.deptId = currentDeptId;
          const res = await getUserPageApi(params);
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

onMounted(async () => {
  const [depts] = await Promise.allSettled([getDeptTreeApi()]);
  if (depts.status === 'fulfilled') deptOptions.value = depts.value ?? [];
});

function handleAdd() {
  userFormRef.value?.openAdd();
}

function handleEdit(row: SysUserVO) {
  userFormRef.value?.openEdit(row);
}

async function handleDelete(ids: string[]) {
  await deleteUserApi(ids);
  message.success('删除成功');
  gridApi.query();
}

function handleBatchDelete() {
  const selected = gridApi.grid.getCheckboxRecords();
  if (selected.length === 0) {
    message.warning('请选择要删除的数据');
    return;
  }
  handleDelete(selected.map((item: SysUserVO) => item.userId!));
}

function handleResetPwd(row: SysUserVO) {
  userResetPasswordFormRef.value?.open(row);
}
</script>

<template>
  <Page>
    <div class="flex gap-4">
      <!-- 部门树 -->
      <div class="w-1/5 min-w-[200px]">
        <div class="rounded-lg bg-card p-4">
          <Input
            v-model:value="deptName"
            placeholder="请输入部门名称"
            allow-clear
            class="mb-3"
          />
          <Tree
            v-model:expanded-keys="deptExpandedKeys"
            :tree-data="filteredDeptOptions"
            :field-names="deptTreeFieldNames"
            :selected-keys="deptSelectedKeys"
            block-node
            @select="handleDeptSelect"
          />
        </div>
      </div>

      <!-- 用户列表 -->
      <div class="flex-1">
        <Grid>
          <template #toolbar-tools>
            <Button
              v-access:code="['admin:sysUser:add']"
              type="primary"
              @click="handleAdd"
            >
              新增
            </Button>
            <Popconfirm title="确认删除选中项吗？" @confirm="handleBatchDelete">
              <Button
                v-access:code="['admin:sysUser:remove']"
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
              v-access:code="['admin:sysUser:edit']"
              type="link"
              size="small"
              @click="handleEdit(row)"
            >
              <template #icon><IconifyIcon icon="ep:edit" /></template>
              编辑
            </Button>
            <Popconfirm
              v-if="row.userId !== '1'"
              title="确认删除该用户吗？"
              @confirm="handleDelete([row.userId!])"
            >
              <Button
                v-access:code="['admin:sysUser:remove']"
                type="link"
                size="small"
                danger
              >
                <template #icon><IconifyIcon icon="ep:delete" /></template>
                删除
              </Button>
            </Popconfirm>
            <Button
              v-access:code="['admin:sysUser:resetPassword']"
              type="link"
              size="small"
              :title="`重置${row.username}的密码`"
              @click="handleResetPwd(row)"
            >
              <LockKeyhole />
            </Button>
          </template>
        </Grid>
      </div>
    </div>

    <UserForm
      ref="userFormRef"
      :dept-options="deptOptions"
      @success="gridApi.query()"
    />
    <UserResetPasswordForm ref="userResetPasswordFormRef" />
  </Page>
</template>
