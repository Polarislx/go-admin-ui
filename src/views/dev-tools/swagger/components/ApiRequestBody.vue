<script setup lang="ts">
import type { ApiSchemaField as ApiSchemaFieldType, RequestContentType } from '../openapi';

import { computed, ref, watch } from 'vue';

import { Alert, Button, Form, TextArea } from 'antdv-next';

import ApiSchemaField from './ApiSchemaField.vue';

const props = defineProps<{
  body?: ApiSchemaFieldType;
  contentType: RequestContentType;
  formFields: ApiSchemaFieldType[];
  formValues: Record<string, any>;
  modelValue: any;
  rawMode: boolean;
  rawValue: string;
}>();
const emit = defineEmits<{
  'update:modelValue': [value: any];
  'update:rawMode': [value: boolean];
  'update:rawValue': [value: string];
}>();

const parseError = ref('');
const bodyValue = computed({
  get: () => props.modelValue,
  set: (value) => emit('update:modelValue', value),
});
const rawText = computed({
  get: () => props.rawValue,
  set: (value) => emit('update:rawValue', value),
});

watch(
  () => props.modelValue,
  (value) => {
    if (!props.rawMode && props.contentType === 'json') {
      rawText.value = value === undefined ? '' : JSON.stringify(value, null, 2);
    }
  },
  { deep: true },
);

function toggleRawMode() {
  parseError.value = '';
  if (!props.rawMode) {
    rawText.value = props.modelValue === undefined
      ? ''
      : JSON.stringify(props.modelValue, null, 2);
    emit('update:rawMode', true);
    return;
  }
  try {
    const parsed = rawText.value.trim() ? JSON.parse(rawText.value) : undefined;
    let normalized = parsed;
    if (
      props.body?.kind === 'object' &&
      (!parsed || typeof parsed !== 'object' || Array.isArray(parsed))
    ) {
      normalized = {};
    } else if (props.body?.kind === 'array' && !Array.isArray(parsed)) {
      normalized = [];
    }
    emit('update:modelValue', normalized);
    emit('update:rawMode', false);
  } catch (error) {
    parseError.value = `JSON 解析错误：${(error as Error).message}`;
  }
}
</script>

<template>
  <div>
    <div v-if="contentType === 'json'" class="mb-3 flex items-center justify-between">
      <span class="text-sm text-muted-foreground">application/json</span>
      <Button size="small" type="link" @click="toggleRawMode">
        {{ rawMode ? '切换表单' : '原始 JSON' }}
      </Button>
    </div>
    <Alert
      v-if="parseError"
      :message="parseError"
      class="mb-3"
      show-icon
      type="error"
    />
    <TextArea
      v-if="contentType === 'json' && rawMode"
      v-model:value="rawText"
      :auto-size="{ minRows: 10, maxRows: 20 }"
      class="json-editor"
      placeholder="输入完整 JSON 请求体"
      spellcheck="false"
    />
    <Form v-else-if="contentType === 'json' && body" layout="vertical">
      <ApiSchemaField v-model="bodyValue" :field="body" label="请求体" />
    </Form>
    <Form
      v-else-if="contentType === 'form-data' || contentType === 'urlencoded'"
      layout="vertical"
    >
      <Alert
        :message="contentType === 'form-data'
          ? 'multipart/form-data：文件由浏览器原生 FormData 发送，boundary 自动生成'
          : 'application/x-www-form-urlencoded'"
        class="mb-3"
        show-icon
        type="info"
      />
      <ApiSchemaField
        v-for="field in formFields"
        :key="field.name"
        v-model="formValues[field.name]"
        :field="field"
      />
    </Form>
  </div>
</template>

<style scoped>
.json-editor :deep(textarea) {
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  font-size: 12px;
}
</style>
