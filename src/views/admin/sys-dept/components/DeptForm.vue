<script setup lang="ts">
import type { SysDeptSaveReqVO, SysDeptVO } from '#/api/system/dept';
import { computed, ref } from 'vue';

import { useVbenModal } from '@vben/common-ui';

import { message } from 'antdv-next';

import {
  createDeptApi,
  getDeptApi,
  getDeptListApi,
  updateDeptApi,
} from '#/api/system/dept';
import { getUserPageApi } from '#/api/system/user';
import { useVbenForm } from '#/adapter/form';
import { useDict } from '#/hooks/useDict';

import { getDeptFormSchema } from '../data';

/** 上级部门选择器节点，编辑时可禁用自身及子孙节点 */
interface DeptParentTreeNode extends Omit<SysDeptVO, 'children'> {
  disabled?: boolean;
  children?: DeptParentTreeNode[];
}

const emit = defineEmits<{ success: [] }>();

const { sys_normal_disable } = useDict('sys_normal_disable');

const ROOT_ID = '0';

const deptTreeData = ref<DeptParentTreeNode[]>([]);
const leaderOptions = ref<{ label: string; value: string }[]>([]);
const isEdit = ref(false);
const editId = ref<string>('');

function markDisabled(node: DeptParentTreeNode) {
  node.disabled = true;
  node.children?.forEach(markDisabled);
}

/** 禁用目标节点及其整棵子树（编辑时禁止选自身或下级为父） */
function disableSubtree(
  nodes: DeptParentTreeNode[],
  targetId: string,
): boolean {
  for (const node of nodes) {
    if (String(node.deptId) === targetId) {
      markDisabled(node);
      return true;
    }
    if (node.children && disableSubtree(node.children, targetId)) {
      return true;
    }
  }
  return false;
}

async function loadDeptTree(disabledId?: string) {
  const res = await getDeptListApi();
  const tree: DeptParentTreeNode[] = res ?? [];
  if (disabledId) {
    disableSubtree(tree, disabledId);
  }
  deptTreeData.value = [
    { deptId: ROOT_ID, deptName: '根部门', children: tree },
  ];
}

async function loadLeaderOptions(current?: SysDeptVO) {
  try {
    const res = await getUserPageApi({
      pageIndex: 1,
      pageSize: 1000,
      status: '0',
    });
    leaderOptions.value = (res.list ?? []).map((user) => ({
      label: user.nickName || user.username || '',
      value: String(user.userId),
    }));
  } catch {
    leaderOptions.value = [];
  }
  // 编辑回显兜底：当前负责人已停用或不在候选中时追加，避免显示原始 ID
  const curId = current?.leaderUserId ? String(current.leaderUserId) : '';
  if (
    curId &&
    curId !== ROOT_ID &&
    !leaderOptions.value.some((option) => option.value === curId)
  ) {
    leaderOptions.value.unshift({
      label: current?.leaderName || `用户 ${curId}`,
      value: curId,
    });
  }
}

const [DeptEditorForm, deptFormApi] = useVbenForm({
  schema: getDeptFormSchema(
    deptTreeData,
    leaderOptions,
    computed(() => sys_normal_disable.value),
  ),
  showDefaultActions: false,
});

const [DeptModal, deptModalApi] = useVbenModal({
  onConfirm: async () => {
    const { valid } = await deptFormApi.validate();
    if (!valid) return;

    const values = (await deptFormApi.getValues()) as SysDeptSaveReqVO;
    // 后端 status 为 int 型，RadioGroup 绑定值为 string，需转换
    if (
      values.status !== undefined &&
      values.status !== null &&
      values.status !== ''
    ) {
      values.status = Number(values.status);
    }
    // 雪花 ID 精度保护：编辑时必须携带 deptId
    if (isEdit.value) values.deptId = editId.value;
    deptModalApi.lock();
    try {
      if (isEdit.value) {
        await updateDeptApi(values);
        message.success('修改成功');
      } else {
        await createDeptApi(values);
        message.success('新增成功');
      }
      deptModalApi.close();
      emit('success');
    } finally {
      deptModalApi.unlock();
    }
  },
});

async function openAdd(row?: SysDeptVO) {
  isEdit.value = false;
  editId.value = '';
  await Promise.all([loadDeptTree(), loadLeaderOptions()]);
  deptFormApi.resetForm();
  deptFormApi.setValues({ parentId: row ? String(row.deptId) : ROOT_ID });
  deptModalApi.setState({ title: row ? '新增下级部门' : '新增部门' });
  deptModalApi.open();
}

async function openEdit(row: SysDeptVO) {
  isEdit.value = true;
  editId.value = String(row.deptId ?? '');
  deptModalApi.setState({ title: '修改部门' });
  deptModalApi.open();
  const res = await getDeptApi(row.deptId!);
  await Promise.all([loadDeptTree(editId.value), loadLeaderOptions(res)]);
  deptFormApi.setValues({
    ...res,
    // RadioGroup 选项值为 string，后端返回 int，回显需转换
    status:
      res.status === undefined || res.status === null
        ? '2'
        : String(res.status),
    // 负责人未设置时不回填 0，保持占位符
    leaderUserId:
      res.leaderUserId && String(res.leaderUserId) !== ROOT_ID
        ? String(res.leaderUserId)
        : undefined,
  });
}

defineExpose({ openAdd, openEdit });
</script>

<template>
  <DeptModal>
    <DeptEditorForm />
  </DeptModal>
</template>
