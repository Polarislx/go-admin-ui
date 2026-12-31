<script setup lang="ts">
import { computed } from 'vue';

import { areaList } from '@vant/area-data';
import { Cascader } from 'antdv-next';

interface AreaOption {
  children?: AreaOption[];
  label: string;
  value: string;
}

const props = withDefaults(
  defineProps<{
    clearable?: boolean;
    disabled?: boolean;
    level?: number;
    modelValue?: any;
    placeholder?: string;
    separator?: string;
    showAllLevels?: boolean;
    value?: any;
  }>(),
  {
    clearable: true,
    disabled: false,
    level: 3,
    modelValue: undefined,
    placeholder: '请选择省市区',
    separator: '/',
    showAllLevels: true,
    value: undefined,
  },
);
const emit = defineEmits<{
  change: [value: any];
  'update:modelValue': [value: any];
  'update:value': [value: any];
}>();

const options = computed<AreaOption[]>(() =>
  Object.entries(areaList.province_list).map(([value, label]) => ({
    value,
    label,
    children:
      props.level > 1
        ? Object.entries(areaList.city_list)
            .filter(([code]) => code.slice(0, 2) === value.slice(0, 2))
            .map(([cityValue, cityLabel]) => ({
              value: cityValue,
              label: cityLabel,
              children:
                props.level > 2
                  ? Object.entries(areaList.county_list)
                      .filter(
                        ([code]) => code.slice(0, 4) === cityValue.slice(0, 4),
                      )
                      .map(([countyValue, countyLabel]) => ({
                        value: countyValue,
                        label: countyLabel,
                      }))
                  : undefined,
            }))
        : undefined,
  })),
);
const selectedValue = computed({
  get() {
    const raw = props.modelValue === undefined ? props.value : props.modelValue;
    if (Array.isArray(raw)) return raw;
    if (raw === undefined || raw === null || raw === '') return [];
    return String(raw).split(',');
  },
  set(value: any) {
    const next = Array.isArray(value) && value.length > 0 ? value : undefined;
    emit('update:modelValue', next);
    emit('update:value', next);
    emit('change', next);
  },
});

function displayRender(labels: string[]) {
  return props.showAllLevels
    ? labels.join(props.separator)
    : labels.at(-1) || '';
}
</script>

<template>
  <Cascader
    v-bind="$attrs"
    v-model:value="selectedValue"
    :allow-clear="clearable"
    change-on-select
    :disabled="disabled"
    :display-render="displayRender"
    :options="options"
    :placeholder="placeholder"
    show-search
  />
</template>
