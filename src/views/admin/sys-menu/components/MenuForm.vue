<script setup lang="ts">
import type { SysApiVO } from '#/api/system/api';
import type {
  SysMenuSaveReqVO,
  SysMenuSimpleVO,
  SysMenuVO,
} from '#/api/system/menu';
import { computed, onMounted, ref } from 'vue';

import { useVbenModal } from '@vben/common-ui';

import { message, Transfer } from 'antdv-next';

import { getSysApiPageApi } from '#/api/system/api';
import {
  createMenuApi,
  getMenuApi,
  getSimpleMenuListApi,
  MenuType,
  updateMenuApi,
} from '#/api/system/menu';
import { useVbenForm } from '#/adapter/form';

import { getMenuFormSchema } from '../data';

/** 上级菜单选择器节点，根节点没有 parentId 和 menuType */
interface MenuParentTreeNode
  extends Omit<SysMenuSimpleVO, 'menuType' | 'parentId'> {
  parentId?: SysMenuSimpleVO['parentId'];
  menuType?: SysMenuSimpleVO['menuType'];
  disabled?: boolean;
  children?: MenuParentTreeNode[];
}

const emit = defineEmits<{ success: [] }>();

const ROOT_ID = '0';

const parentTreeData = ref<MenuParentTreeNode[]>([]);
const apiOptions = ref<SysApiVO[]>([]);
const grantedApiIds = ref<string[]>([]);
const currentMenuType = ref<number>(MenuType.DIR);
const isEdit = ref(false);
const editingMenuId = ref<string>('');

const hasApiGrant = computed(() =>
  [MenuType.MENU, MenuType.BUTTON].includes(currentMenuType.value),
);

function buildTree(list: SysMenuSimpleVO[]): MenuParentTreeNode[] {
  const map = new Map<string, MenuParentTreeNode>();
  const roots: MenuParentTreeNode[] = [];
  for (const item of list) {
    map.set(String(item.menuId), { ...item, children: [] });
  }
  for (const item of list) {
    const node = map.get(String(item.menuId));
    const parent = map.get(String(item.parentId));
    if (!node) continue;
    if (parent) {
      parent.children?.push(node);
    } else {
      roots.push(node);
    }
  }
  const prune = (nodes: MenuParentTreeNode[]) => {
    for (const node of nodes) {
      if (node.children?.length === 0) {
        delete node.children;
      } else if (node.children) {
        prune(node.children);
      }
    }
  };
  prune(roots);
  return roots;
}

/** 编辑时禁用自身及子孙节点，禁止将父级设置为自身或其下级 */
function disableSubtree(
  nodes: MenuParentTreeNode[],
  targetId: string,
): boolean {
  for (const node of nodes) {
    if (String(node.menuId) === targetId) {
      markDisabled(node);
      return true;
    }
    if (node.children && disableSubtree(node.children, targetId)) {
      return true;
    }
  }
  return false;
}

function markDisabled(node: MenuParentTreeNode) {
  node.disabled = true;
  node.children?.forEach(markDisabled);
}

const [MenuEditorForm, menuFormApi] = useVbenForm({
  wrapperClass: 'grid-cols-2',
  showDefaultActions: false,
  schema: getMenuFormSchema(parentTreeData, (event) => {
    currentMenuType.value = Number(event.target.value);
  }),
});

const [MenuModal, menuModalApi] = useVbenModal({
  class: 'w-[760px]',
  onConfirm: async () => {
    const { valid } = await menuFormApi.validate();
    if (!valid) return;
    // getValues 保留无校验规则字段及 status=0、alwaysShow=false 等 falsy 值
    const values = await menuFormApi.getValues();
    menuModalApi.lock();
    try {
      const payload: SysMenuSaveReqVO = {
        ...values,
        apis: grantedApiIds.value,
      };
      if (isEdit.value) {
        await updateMenuApi({ ...payload, menuId: editingMenuId.value });
        message.success('修改成功');
      } else {
        await createMenuApi(payload);
        message.success('新增成功');
      }
      menuModalApi.close();
      emit('success');
      loadParentTree();
    } catch {
      // 请求层已提示
    } finally {
      menuModalApi.unlock();
    }
  },
});

async function loadParentTree(disabledId?: string) {
  const res = await getSimpleMenuListApi();
  const tree = buildTree(res);
  if (disabledId) {
    disableSubtree(tree, disabledId);
  }
  parentTreeData.value = [
    { menuId: ROOT_ID, name: '根目录', children: tree },
  ];
}

async function loadApiOptions() {
  try {
    const res = await getSysApiPageApi({ pageSize: 10_000, type: 'BUS' });
    apiOptions.value = res.list ?? [];
  } catch {
    // 请求层已提示
  }
}

function resetFormState() {
  isEdit.value = false;
  editingMenuId.value = '';
  menuFormApi.resetForm();
  grantedApiIds.value = [];
  currentMenuType.value = MenuType.DIR;
}

function openAdd() {
  resetFormState();
  loadParentTree();
  menuModalApi.setState({ title: '新增菜单' });
  menuModalApi.open();
}

async function openEdit(row: SysMenuVO) {
  isEdit.value = true;
  editingMenuId.value = String(row.menuId);
  menuModalApi.setState({ title: '修改菜单' });
  menuModalApi.lock();
  try {
    await loadParentTree(editingMenuId.value);
    const res = await getMenuApi(String(row.menuId));
    menuFormApi.setValues(res);
    grantedApiIds.value = (res.apis ?? []).map(String);
    currentMenuType.value = res.menuType ?? MenuType.DIR;
    menuModalApi.open();
  } catch {
    // 请求层已提示
  } finally {
    menuModalApi.unlock();
  }
}

function openAddUnder(row: SysMenuVO) {
  resetFormState();
  loadParentTree();
  menuFormApi.setValues({ parentId: String(row.menuId) });
  menuModalApi.setState({ title: `在"${row.name}"下新增` });
  menuModalApi.open();
}

function filterApiOption(input: string, item: SysApiVO) {
  return String(item.title ?? '').includes(input);
}

function handleTransferChange(targetKeys: Array<number | string>) {
  grantedApiIds.value = targetKeys.map(String);
}

onMounted(() => {
  loadParentTree();
  loadApiOptions();
});

defineExpose({ openAdd, openAddUnder, openEdit });
</script>

<template>
  <MenuModal>
    <MenuEditorForm />
    <div v-if="hasApiGrant" class="mt-4">
      <div class="mb-2 font-medium">API 权限</div>
      <Transfer
        :data-source="apiOptions"
        :target-keys="grantedApiIds"
        :row-key="(item: SysApiVO) => String(item.id)"
        :render="(item: SysApiVO) => item.title"
        :titles="['未授权', '已授权']"
        :operations="['授权', '撤销']"
        show-search
        :filter-option="filterApiOption"
        @change="handleTransferChange"
      />
    </div>
  </MenuModal>
</template>
