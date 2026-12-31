<script setup lang="ts">
import type { TreeEmits } from 'antdv-next';

import type { MenuTreeNode } from '#/api/system/menu';
import type { SysRoleVO } from '#/api/system/role';

import { ref } from 'vue';

import { useVbenModal } from '@vben/common-ui';

import { Button, message, Tree } from 'antdv-next';

import { getRoleMenuTreeApi, updateRoleMenuApi } from '#/api/system/role';

import { treeFieldNames } from '../data';

const menuRoleId = ref<string>('');
const menuRoleName = ref<string>('');
const menuTreeData = ref<MenuTreeNode[]>([]);
const menuCheckedKeys = ref<string[]>([]);
const menuHalfCheckedKeys = ref<string[]>([]);
const menuExpandedKeys = ref<string[]>([]);
const menuAllIds = ref<string[]>([]);

const [RoleMenuModal, roleMenuModalApi] = useVbenModal({
  onConfirm: async () => {
    roleMenuModalApi.lock();
    try {
      // 提交全选 + 半选（补祖先节点），保证父级菜单可见性关联不丢
      const menuIds = [...menuCheckedKeys.value, ...menuHalfCheckedKeys.value];
      await updateRoleMenuApi({ roleId: menuRoleId.value, menuIds });
      message.success('菜单权限分配成功');
      roleMenuModalApi.close();
    } catch {
      // 请求层已提示
    } finally {
      roleMenuModalApi.unlock();
    }
  },
});

/** 收集树中所有节点 id */
function collectIds(nodes: MenuTreeNode[]): string[] {
  return nodes.reduce<string[]>((list, node) => {
    list.push(String(node.id));
    if (node.children?.length) {
      list.push(...collectIds(node.children));
    }
    return list;
  }, []);
}

/** 过滤出勾选集合中的叶子节点（父子联动模式下回显只能设置叶子） */
function filterLeafKeys(nodes: MenuTreeNode[], keys: string[]): string[] {
  const keySet = new Set(keys.map(String));
  const leaves: string[] = [];
  const walk = (list: MenuTreeNode[]) => {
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

function onMenuCheck(
  keys: Parameters<TreeEmits['check']>[0],
  event: Parameters<TreeEmits['check']>[1],
) {
  const { checked, half } = normalizeChecked(keys, event.halfCheckedKeys);
  menuCheckedKeys.value = checked;
  menuHalfCheckedKeys.value = half;
}

function handleMenuCheckAll(checked: boolean) {
  menuCheckedKeys.value = checked ? menuAllIds.value : [];
  menuHalfCheckedKeys.value = [];
}

function handleMenuExpandAll(expanded: boolean) {
  menuExpandedKeys.value = expanded ? menuAllIds.value : [];
}

async function open(row: SysRoleVO) {
  menuRoleId.value = String(row.roleId);
  menuRoleName.value = row.roleName ?? '';
  roleMenuModalApi.setState({ title: `菜单权限 - ${menuRoleName.value}` });
  roleMenuModalApi.lock();
  try {
    const res = await getRoleMenuTreeApi(String(row.roleId));
    const menus = res.menus ?? [];
    menuTreeData.value = menus;
    menuAllIds.value = collectIds(menus);
    // 回显只设置叶子节点，父级勾选态由 Tree 父子联动自动推导；
    // 否则会话级"父级已存、子级未全存"会被错误呈现为全选。
    menuCheckedKeys.value = filterLeafKeys(menus, res.checkedKeys ?? []);
    menuHalfCheckedKeys.value = [];
    menuExpandedKeys.value = menuAllIds.value;
    roleMenuModalApi.open();
  } catch {
    // 请求层已提示
  } finally {
    roleMenuModalApi.unlock();
  }
}

defineExpose({ open });
</script>

<template>
  <RoleMenuModal class="w-[560px]">
    <div class="mb-2 flex items-center gap-2">
      <Button size="small" @click="handleMenuCheckAll(true)">全选</Button>
      <Button size="small" @click="handleMenuCheckAll(false)">取消全选</Button>
      <Button size="small" @click="handleMenuExpandAll(true)">展开全部</Button>
      <Button size="small" @click="handleMenuExpandAll(false)">折叠全部</Button>
    </div>
    <div class="max-h-[420px] overflow-y-auto rounded border border-border p-2">
      <Tree
        v-if="menuTreeData.length"
        v-model:expanded-keys="menuExpandedKeys"
        :checked-keys="menuCheckedKeys"
        :tree-data="menuTreeData"
        :field-names="treeFieldNames"
        checkable
        @check="onMenuCheck"
      />
      <span v-else>加载中...</span>
    </div>
  </RoleMenuModal>
</template>
