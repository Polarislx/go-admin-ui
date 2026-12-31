<script setup lang="ts">
import type { DeptTreeNode } from '#/api/system/dept';
import type { GoAdminUserInfo } from '#/api/core/user';

import { computed, inject, onMounted, ref } from 'vue';

import { message, TreeSelect } from 'antdv-next';

import { requestClient } from '#/api/request';
import { getDeptTreeApi } from '#/api/system/dept';

const props = withDefaults(
  defineProps<{
    clearable?: boolean;
    collapseTags?: boolean;
    defaultCurrentDept?: boolean;
    disabled?: boolean;
    filterable?: boolean;
    modelValue?: any;
    multiple?: boolean;
    multipleLimit?: number;
    noDataText?: string;
    noMatchText?: string;
    placeholder?: string;
    popperAppendToBody?: boolean;
    returnType?: 'id' | 'name';
  }>(),
  {
    clearable: true,
    collapseTags: true,
    defaultCurrentDept: false,
    disabled: false,
    filterable: true,
    modelValue: undefined,
    multiple: false,
    multipleLimit: 0,
    noDataText: '',
    noMatchText: '',
    placeholder: '请选择部门',
    popperAppendToBody: true,
    returnType: 'id',
  },
);
const emit = defineEmits<{
  change: [value: any];
  'update:modelValue': [value: any];
}>();

const loading = ref(false);
const treeData = ref<DeptTreeNode[]>([]);
const valueField = computed(() =>
  props.returnType === 'name' ? 'label' : 'id',
);

const selectedValue = computed({
  get() {
    if (props.multiple) {
      if (Array.isArray(props.modelValue)) return props.modelValue;
      return props.modelValue === undefined || props.modelValue === null
        ? []
        : [props.modelValue];
    }
    return Array.isArray(props.modelValue)
      ? props.modelValue[0]
      : props.modelValue;
  },
  set(value: any) {
    if (
      props.multiple &&
      props.multipleLimit > 0 &&
      Array.isArray(value) &&
      value.length > props.multipleLimit
    ) {
      message.warning(`最多只能选择 ${props.multipleLimit} 项`);
      return;
    }
    emitValue(value);
  },
});

function emitValue(value: any) {
  emit('update:modelValue', value);
  emit('change', value);
}

function findNode(
  value: any,
  nodes: DeptTreeNode[] = treeData.value,
): DeptTreeNode | undefined {
  for (const node of nodes) {
    if (String(node.id) === String(value) || node.label === value) return node;
    const child = findNode(value, node.children || []);
    if (child) return child;
  }
  return undefined;
}

function getPopupContainer(trigger: HTMLElement) {
  return props.popperAppendToBody
    ? document.body
    : trigger.parentElement || document.body;
}

const designerCtx = inject('designer', null);

onMounted(async () => {
  loading.value = true;
  try {
    treeData.value = (await getDeptTreeApi()) || [];
    const empty =
      props.modelValue === undefined ||
      props.modelValue === null ||
      props.modelValue === '' ||
      (Array.isArray(props.modelValue) && props.modelValue.length === 0);
    if (props.defaultCurrentDept && empty && designerCtx === null) {
      const user = await requestClient.get<GoAdminUserInfo>('/system/auth/get-info');
      const node = findNode(user.deptId);
      const value = props.returnType === 'name' ? node?.label : user.deptId;
      if (value !== undefined) {
        emitValue(props.multiple ? [value] : value);
      }
    }
  } finally {
    loading.value = false;
  }
});
</script>

<template>
  <TreeSelect
    v-bind="$attrs"
    v-model:value="selectedValue"
    :disabled="disabled"
    :field-names="{
      children: 'children',
      label: 'label',
      value: valueField,
    }"
    :get-popup-container="getPopupContainer"
    :loading="loading"
    :max-tag-count="collapseTags ? 'responsive' : undefined"
    :multiple="multiple"
    :not-found-content="noMatchText || noDataText || undefined"
    :placeholder="placeholder"
    :tree-checkable="multiple"
    :tree-data="treeData"
    :allow-clear="clearable"
    :show-search="filterable"
    tree-default-expand-all
    tree-node-filter-prop="label"
  />
</template>
