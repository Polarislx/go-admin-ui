<script setup lang="ts">
import type { DictOptionVO } from '#/api/system/dict';

import { computed, ref, watch } from 'vue';

import { getDictDataListBatchApi } from '#/api/system/dict';

import ApiSelect from './api-select.vue';

const props = withDefaults(
  defineProps<{
    dictType?: string;
    modelValue?: any;
    multiple?: boolean;
    selectType?: 'checkbox' | 'radio' | 'select';
    value?: any;
    valueType?: 'bool' | 'int' | 'str';
  }>(),
  {
    dictType: '',
    modelValue: undefined,
    multiple: false,
    selectType: 'select',
    value: undefined,
    valueType: 'str',
  },
);
const emit = defineEmits<{
  change: [value: any];
  'update:modelValue': [value: any];
  'update:value': [value: any];
}>();

const dictData = ref<DictOptionVO[]>([]);
const rawValue = computed(() =>
  props.modelValue === undefined ? props.value : props.modelValue,
);
const options = computed(() =>
  dictData.value.map((item) => ({
    label: item.label,
    value:
      props.valueType === 'int'
        ? Number(item.value)
        : props.valueType === 'bool'
          ? item.value === 'true'
          : String(item.value),
  })),
);

function emitValue(value: any) {
  emit('update:modelValue', value);
  emit('update:value', value);
}

watch(
  () => [props.dictType, props.valueType],
  async () => {
    if (!props.dictType) {
      dictData.value = [];
      return;
    }
    try {
      const result = await getDictDataListBatchApi([props.dictType]);
      dictData.value = result[props.dictType] || [];
    } catch {
      dictData.value = [];
    }
  },
  { immediate: true },
);
</script>

<template>
  <ApiSelect
    v-bind="$attrs"
    :model-value="rawValue"
    :multiple="multiple"
    :options="options"
    :select-type="selectType"
    @change="emit('change', $event)"
    @update:model-value="emitValue"
  />
</template>
