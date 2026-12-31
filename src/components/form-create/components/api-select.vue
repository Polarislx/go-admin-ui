<script setup lang="ts">
import { computed, ref, watch } from 'vue';

import { CheckboxGroup, message, RadioGroup, Select } from 'antdv-next';

import { requestClient } from '#/api/request';

interface SelectOption {
  disabled?: boolean;
  label: string;
  value: any;
}

const props = withDefaults(
  defineProps<{
    allowCreate?: boolean;
    autocomplete?: string;
    automaticDropdown?: boolean;
    clearable?: boolean;
    collapseTags?: boolean;
    data?: object | string;
    dataPath?: string;
    defaultFirstOption?: boolean;
    disabled?: boolean;
    filterable?: boolean;
    labelField?: string;
    method?: string;
    modelValue?: any;
    multiple?: boolean;
    multipleLimit?: number;
    noDataText?: string;
    noMatchText?: string;
    options?: SelectOption[];
    parseFunc?: ((data: any) => any[]) | string;
    placeholder?: string;
    popperAppendToBody?: boolean;
    remote?: boolean;
    remoteField?: string;
    reserveKeyword?: boolean;
    selectType?: 'checkbox' | 'radio' | 'select';
    url?: string;
    valueField?: string;
  }>(),
  {
    allowCreate: false,
    autocomplete: '',
    automaticDropdown: false,
    clearable: false,
    collapseTags: false,
    data: '',
    dataPath: '',
    defaultFirstOption: false,
    disabled: false,
    filterable: false,
    labelField: 'label',
    method: 'GET',
    modelValue: undefined,
    multiple: false,
    multipleLimit: 0,
    noDataText: '',
    noMatchText: '',
    options: undefined,
    parseFunc: '',
    placeholder: '请选择',
    popperAppendToBody: true,
    remote: false,
    remoteField: 'label',
    reserveKeyword: false,
    selectType: 'select',
    url: '',
    valueField: 'value',
  },
);
const emit = defineEmits<{
  blur: [value: any];
  change: [value: any];
  clear: [];
  click: [value: any];
  focus: [value: any];
  'update:modelValue': [value: any];
  visibleChange: [value: boolean];
}>();

const loading = ref(false);
const remoteOptions = ref<SelectOption[]>([]);
const dropdownOpen = ref(false);
let requestSequence = 0;

const options = computed(() => props.options ?? remoteOptions.value);
const multipleValue = computed(
  () =>
    props.selectType === 'checkbox' ||
    (props.selectType === 'select' && (props.multiple || props.allowCreate)),
);
const selectMode = computed(() => {
  if (props.allowCreate) return 'tags';
  return props.multiple ? 'multiple' : undefined;
});
const selectedValue = computed({
  get() {
    if (!multipleValue.value) {
      return Array.isArray(props.modelValue)
        ? props.modelValue[0]
        : props.modelValue;
    }
    if (Array.isArray(props.modelValue)) return props.modelValue;
    return props.modelValue === undefined || props.modelValue === null
      ? []
      : [props.modelValue];
  },
  set(value: any) {
    if (
      multipleValue.value &&
      props.multipleLimit > 0 &&
      Array.isArray(value) &&
      value.length > props.multipleLimit
    ) {
      message.warning(`最多只能选择 ${props.multipleLimit} 项`);
      return;
    }
    emit('update:modelValue', value);
    emit('change', value);
  },
});

function parseData() {
  if (typeof props.data !== 'string') return props.data || {};
  if (!props.data.trim()) return {};
  return JSON.parse(props.data);
}

function readPath(source: any, path: string) {
  if (!path) return source;
  return path.split('.').reduce((value, key) => value?.[key], source);
}

function formatField(data: any, field: string) {
  if (!field.includes('${')) return readPath(data, field);
  return field.replaceAll(/\$\{([^}]+)\}/g, (_match, key) => {
    const value = readPath(data, key.trim());
    return value === undefined || value === null ? '' : String(value);
  });
}

function parseOptions(data: any) {
  let list = data;
  if (props.parseFunc) {
    const parser =
      typeof props.parseFunc === 'string'
        ? new Function(`return (${props.parseFunc})`)()
        : props.parseFunc;
    list = parser(data);
  } else if (props.dataPath) {
    list = readPath(data, props.dataPath);
    if (list === undefined && props.dataPath.startsWith('data.')) {
      list = readPath(data, props.dataPath.slice(5));
    }
  } else if (!Array.isArray(data)) {
    list = data?.list ?? [];
  }
  return Array.isArray(list)
    ? list.map((item) => ({
        label: formatField(item, props.labelField),
        value: formatField(item, props.valueField),
        disabled: item.disabled,
      }))
    : [];
}

async function loadOptions(query?: string) {
  if (props.options !== undefined) return;
  if (!props.url) {
    remoteOptions.value = [];
    return;
  }
  const sequence = ++requestSequence;
  loading.value = true;
  try {
    const method = props.method.toUpperCase();
    const payload = { ...parseData() };
    if (query !== undefined && props.remoteField) {
      payload[props.remoteField] = query;
    }
    const result = await requestClient.request<any>(props.url, {
      method,
      ...(method === 'GET' ? { params: payload } : { data: payload }),
    });
    if (sequence === requestSequence) {
      remoteOptions.value = parseOptions(result);
    }
  } catch {
    if (sequence === requestSequence) remoteOptions.value = [];
  } finally {
    if (sequence === requestSequence) loading.value = false;
  }
}

function handleSearch(value: string) {
  if (props.remote) loadOptions(value);
}

function handleDropdownVisibleChange(visible: boolean) {
  dropdownOpen.value = visible;
  emit('visibleChange', visible);
}

function handleFocus(event: FocusEvent) {
  if (props.automaticDropdown && !props.filterable) {
    dropdownOpen.value = true;
  }
  emit('focus', event);
}

function getPopupContainer(trigger: HTMLElement) {
  return props.popperAppendToBody
    ? document.body
    : trigger.parentElement || document.body;
}

watch(
  () => [
    props.url,
    props.method,
    props.data,
    props.dataPath,
    props.labelField,
    props.valueField,
    props.parseFunc,
  ],
  () => loadOptions(),
  { immediate: true },
);
</script>

<template>
  <Select
    v-if="selectType === 'select'"
    v-bind="$attrs"
    v-model:value="selectedValue"
    :allow-clear="clearable"
    :auto-clear-search-value="!reserveKeyword"
    :autocomplete="autocomplete"
    :default-active-first-option="defaultFirstOption"
    :disabled="disabled"
    :filter-option="remote ? false : undefined"
    :get-popup-container="getPopupContainer"
    :loading="loading"
    :max-tag-count="collapseTags ? 'responsive' : undefined"
    :mode="selectMode"
    :not-found-content="noMatchText || noDataText || undefined"
    :open="dropdownOpen"
    :options="options"
    :placeholder="placeholder"
    :show-search="filterable || remote"
    @blur="emit('blur', $event)"
    @clear="emit('clear')"
    @click="emit('click', $event)"
    @dropdown-visible-change="handleDropdownVisibleChange"
    @focus="handleFocus"
    @search="handleSearch"
  />
  <RadioGroup
    v-else-if="selectType === 'radio'"
    v-bind="$attrs"
    v-model:value="selectedValue"
    :disabled="disabled"
    :options="options"
  />
  <CheckboxGroup
    v-else
    v-bind="$attrs"
    v-model:value="selectedValue"
    :disabled="disabled"
    :options="options"
  />
</template>
