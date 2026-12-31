<script setup lang="ts">
import { inject, onMounted } from 'vue';

import { useUserStore } from '@vben/stores';

import ApiSelect from './api-select.vue';

const props = withDefaults(
  defineProps<{
    defaultCurrentUser?: boolean;
    modelValue?: any;
    multiple?: boolean;
  }>(),
  {
    defaultCurrentUser: false,
    modelValue: undefined,
    multiple: false,
  },
);
const emit = defineEmits<{
  change: [value: any];
  'update:modelValue': [value: any];
}>();

const userStore = useUserStore();
const designerCtx = inject('designer', null);

function emitValue(value: any) {
  emit('update:modelValue', value);
}

onMounted(() => {
  const empty =
    props.modelValue === undefined ||
    props.modelValue === null ||
    props.modelValue === '' ||
    (Array.isArray(props.modelValue) && props.modelValue.length === 0);
  const userId = userStore.userInfo?.userId;
  if (props.defaultCurrentUser && empty && userId && designerCtx === null) {
    emitValue(props.multiple ? [userId] : userId);
  }
});
</script>

<template>
  <ApiSelect
    v-bind="$attrs"
    :data="{ pageIndex: 1, pageSize: 1000 }"
    data-path="list"
    label-field="nickName"
    method="GET"
    :model-value="modelValue"
    :multiple="multiple"
    url="/system/user/page"
    value-field="userId"
    @change="emit('change', $event)"
    @update:model-value="emitValue"
  />
</template>
