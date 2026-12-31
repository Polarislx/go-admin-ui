<script setup lang="ts">
import type { UploadChangeParam } from 'antdv-next';

import { createInitialValue, type ApiSchemaField } from '../openapi';

import { computed } from 'vue';

import { IconifyIcon } from '@vben/icons';

import {
  Button,
  DatePicker,
  FormItem,
  Input,
  InputNumber,
  Select,
  Switch,
  TextArea,
  Upload,
} from 'antdv-next';

const props = defineProps<{
  field: ApiSchemaField;
  label?: string;
  modelValue: any;
}>();
const emit = defineEmits<{ 'update:modelValue': [value: any] }>();

const value = computed({
  get: () => props.modelValue,
  set: (next) => emit('update:modelValue', next),
});
const uploadFiles = computed(() => {
  const files = Array.isArray(value.value) ? value.value : [value.value];
  return files.filter(Boolean).map((file: File, index) => ({
    name: file.name,
    originFileObj: file as NonNullable<UploadChangeParam['file']['originFileObj']>,
    status: 'done' as const,
    uid: `${file.name}-${file.lastModified}-${index}`,
  }));
});

function updateJson(next: number | string | undefined) {
  const text = String(next ?? '');
  if (!text.trim()) {
    value.value = undefined;
    return;
  }
  try {
    value.value = JSON.parse(text);
  } catch {
    value.value = text;
  }
}

function addArrayItem() {
  const items = Array.isArray(value.value) ? [...value.value] : [];
  items.push(props.field.itemField ? createInitialValue(props.field.itemField) : undefined);
  value.value = items;
}

function removeArrayItem(index: number) {
  const items = [...value.value];
  items.splice(index, 1);
  value.value = items;
}

function handleUploadChange(info: UploadChangeParam) {
  const files = info.fileList
    .map((file) => file.originFileObj || file)
    .filter((file) => file instanceof File) as File[];
  value.value = props.field.multiple ? files : files.at(-1);
}
</script>

<template>
  <FormItem
    :label="label || field.name"
    :required="field.required"
    :extra="field.description"
    class="api-schema-field"
  >
    <Select
      v-if="field.kind === 'enum'"
      v-model:value="value"
      :options="field.enumOptions"
      :placeholder="field.example === undefined ? '请选择' : `示例：${field.example}`"
      allow-clear
    />
    <InputNumber
      v-else-if="field.kind === 'number'"
      v-model:value="value"
      :placeholder="field.example === undefined ? '请输入数字' : `示例：${field.example}`"
      class="w-full"
    />
    <Switch v-else-if="field.kind === 'boolean'" v-model:checked="value" />
    <DatePicker
      v-else-if="field.kind === 'date' || field.kind === 'datetime'"
      v-model:value="value"
      :show-time="field.kind === 'datetime'"
      :value-format="field.kind === 'date' ? 'YYYY-MM-DD' : 'YYYY-MM-DDTHH:mm:ssZ'"
      class="w-full"
    />
    <Upload
      v-else-if="field.kind === 'file'"
      :before-upload="() => false"
      :file-list="uploadFiles"
      :max-count="field.multiple ? undefined : 1"
      :multiple="field.multiple"
      @change="handleUploadChange"
    >
      <Button>
        <template #icon><IconifyIcon icon="ant-design:upload-outlined" /></template>
        选择文件
      </Button>
    </Upload>
    <div v-else-if="field.kind === 'array'" class="w-full space-y-2">
      <div
        v-for="(_, index) in Array.isArray(value) ? value : []"
        :key="index"
        class="flex items-start gap-2"
      >
        <ApiSchemaField
          v-if="field.itemField"
          v-model="value[index]"
          :field="field.itemField"
          :label="`#${index + 1}`"
          class="flex-1"
        />
        <Button danger type="text" @click="removeArrayItem(index)">
          <template #icon><IconifyIcon icon="ep:delete" /></template>
        </Button>
      </div>
      <Button block type="dashed" @click="addArrayItem">
        <template #icon><IconifyIcon icon="ep:plus" /></template>
        添加数组项
      </Button>
    </div>
    <div v-else-if="field.kind === 'object'" class="api-object-fields">
      <ApiSchemaField
        v-for="child in field.children"
        :key="child.name"
        v-model="value[child.name]"
        :field="child"
      />
    </div>
    <TextArea
      v-else-if="field.kind === 'json'"
      :value="typeof value === 'string' ? value : JSON.stringify(value ?? '', null, 2)"
      :auto-size="{ minRows: 3, maxRows: 10 }"
      placeholder="输入合法 JSON；此结构使用原始 JSON 兜底"
      @update:value="updateJson"
    />
    <Input
      v-else
      v-model:value="value"
      :placeholder="field.example === undefined ? '请输入' : `示例：${field.example}`"
      allow-clear
    />
  </FormItem>
</template>

<style scoped>
.api-schema-field {
  margin-bottom: 14px;
}

.api-object-fields {
  width: 100%;
  padding: 12px 12px 0;
  border: 1px solid hsl(var(--border));
  border-radius: 6px;
}
</style>
