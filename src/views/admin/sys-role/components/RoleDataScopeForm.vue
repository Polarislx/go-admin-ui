<script setup lang="ts">
import type { TreeEmits } from 'antdv-next';

import type { DeptTreeNode } from '#/api/system/dept';
import type { SysRoleVO } from '#/api/system/role';

import { ref } from 'vue';

import { useVbenModal } from '@vben/common-ui';

import { message, Tree } from 'antdv-next';

import {
  getRoleApi,
  getRoleDeptTreeApi,
  updateRoleDataScopeApi,
} from '#/api/system/role';
import { useVbenForm } from '#/adapter/form';

import { getRoleDataScopeFormSchema, treeFieldNames } from '../data';

const emit = defineEmits<{ success: [] }>();

/** 指定部门数据权限值 */
const CUSTOM_SCOPE = '2';

/** 当前数据权限范围（响应式，用于控制部门树显隐） */
const currentDataScope = ref('1');
const scopeRoleId = ref<string>('');
const deptTreeData = ref<DeptTreeNode[]>([]);
const deptCheckedKeys = ref<string[]>([]);
const deptHalfCheckedKeys = ref<string[]>([]);
const deptExpandedKeys = ref<string[]>([]);

const [ScopeForm, scopeFormApi] = useVbenForm({
  showDefaultActions: false,
  schema: getRoleDataScopeFormSchema((value) => {
    currentDataScope.value = value;
  }),
});

const [ScopeModal, scopeModalApi] = useVbenModal({
  onConfirm: async () => {
    const { valid, values } = await scopeFormApi.validate();
    if (!valid || !values) return;
    if (
      values.dataScope === CUSTOM_SCOPE &&
      deptCheckedKeys.value.length === 0 &&
      deptHalfCheckedKeys.value.length === 0
    ) {
      message.warning('指定部门数据权限需要至少选择一个部门');
      return;
    }

    scopeModalApi.lock();
    try {
      const deptIds =
        values.dataScope === CUSTOM_SCOPE
          ? [...deptCheckedKeys.value, ...deptHalfCheckedKeys.value]
          : undefined;
      await updateRoleDataScopeApi({
        roleId: scopeRoleId.value,
        dataScope: values.dataScope,
        deptIds,
      });
      message.success('数据权限设置成功');
      scopeModalApi.close();
      emit('success');
    } catch {
      // 请求层已提示
    } finally {
      scopeModalApi.unlock();
    }
  },
});

/** 收集树中所有节点 id */
function collectIds(nodes: DeptTreeNode[]): string[] {
  return nodes.reduce<string[]>((list, node) => {
    list.push(String(node.id));
    if (node.children?.length) {
      list.push(...collectIds(node.children));
    }
    return list;
  }, []);
}

/** 过滤出勾选集合中的叶子节点（父子联动模式下回显只能设置叶子） */
function filterLeafKeys(nodes: DeptTreeNode[], keys: string[]): string[] {
  const keySet = new Set(keys.map(String));
  const leaves: string[] = [];
  const walk = (list: DeptTreeNode[]) => {
    for (const node of list) {
      if (node.children?.length) {
        walk(node.children);
      } else if (keySet.has(String(node.id))) {
        leaves.push(String(node.id));
      }
    }
  };
  walk(nodes);
  return leaves;
}

/** 归一化 Tree check 事件参数，统一输出字符串 ID 数组 */
function normalizeChecked(
  keys: Parameters<TreeEmits['check']>[0],
  halfCheckedKeys?: (number | string)[],
) {
  const checked = Array.isArray(keys) ? keys : keys.checked;
  const half = halfCheckedKeys ?? (Array.isArray(keys) ? [] : keys.halfChecked);
  return { checked: checked.map(String), half: half.map(String) };
}

function onDeptCheck(
  keys: Parameters<TreeEmits['check']>[0],
  event: Parameters<TreeEmits['check']>[1],
) {
  const { checked, half } = normalizeChecked(keys, event.halfCheckedKeys);
  deptCheckedKeys.value = checked;
  deptHalfCheckedKeys.value = half;
}

async function open(row: SysRoleVO) {
  scopeRoleId.value = String(row.roleId);
  scopeModalApi.setState({ title: `数据权限 - ${row.roleName ?? ''}` });
  scopeModalApi.lock();
  try {
    const [roleRes, deptRes] = await Promise.all([
      getRoleApi(String(row.roleId)),
      getRoleDeptTreeApi(String(row.roleId)),
    ]);
    scopeFormApi.setValues({
      roleName: roleRes.roleName,
      roleKey: roleRes.roleKey,
      dataScope: roleRes.dataScope ?? '1',
    });
    currentDataScope.value = roleRes.dataScope ?? '1';
    const depts = deptRes.depts ?? [];
    deptTreeData.value = depts;
    deptCheckedKeys.value = filterLeafKeys(depts, deptRes.checkedKeys ?? []);
    deptHalfCheckedKeys.value = [];
    deptExpandedKeys.value = collectIds(depts);
    scopeModalApi.open();
  } catch {
    // 请求层已提示
  } finally {
    scopeModalApi.unlock();
  }
}

defineExpose({ open });
</script>

<template>
  <ScopeModal>
    <ScopeForm />
    <div v-show="currentDataScope === CUSTOM_SCOPE" class="mt-4">
      <div class="mb-2 font-medium">数据权限</div>
      <div class="max-h-[300px] overflow-y-auto rounded border border-border p-2">
        <Tree
          v-if="deptTreeData.length"
          v-model:expanded-keys="deptExpandedKeys"
          :checked-keys="deptCheckedKeys"
          :tree-data="deptTreeData"
          :field-names="treeFieldNames"
          checkable
          @check="onDeptCheck"
        />
        <span v-else>加载中...</span>
      </div>
    </div>
  </ScopeModal>
</template>
