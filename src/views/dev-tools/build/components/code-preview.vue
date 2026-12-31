<script setup lang="ts">
import type { FormDesignerSaveReqVO } from '#/api/infra/form-designer';

import { computed, ref } from 'vue';

import formCreate from '@form-create/antdv-next';
import { useVbenModal } from '@vben/common-ui';
import { useClipboard } from '@vueuse/core';
import { Button, message, TabPane, Tabs, TextArea } from 'antdv-next';

const activeTab = ref('rule');
const current = ref<FormDesignerSaveReqVO>();
const { copy } = useClipboard({ legacy: true });

const [Modal, modalApi] = useVbenModal({
  onCancel() {
    modalApi.close();
  },
});

function prettyJson(value: string) {
  return JSON.stringify(formCreate.parseJson(value || '{}'), null, 2);
}

const fieldsJson = computed(() =>
  JSON.stringify(
    (current.value?.fields || []).map((field) => formCreate.parseJson(field)),
    null,
    2,
  ),
);

const vueCode = computed(() => {
  const option = prettyJson(current.value?.conf || '{}');
  return `<script setup lang="ts">
import { ref } from 'vue';

const option = ref(${option});
const rule = ref(${fieldsJson.value});
<\/script>

<template>
  <form-create :rule="rule" :option="option" />
</template>`;
});

const content = computed(() => {
  if (activeTab.value === 'option') {
    return prettyJson(current.value?.conf || '{}');
  }
  return activeTab.value === 'code' ? vueCode.value : fieldsJson.value;
});

function open(data: FormDesignerSaveReqVO) {
  current.value = { ...data, fields: [...(data.fields || [])] };
  activeTab.value = 'rule';
  modalApi.open();
}

async function handleCopy() {
  await copy(content.value);
  message.success('复制成功');
}

defineExpose({ open });
</script>

<template>
  <Modal class="w-[1000px]" title="表单 JSON 与代码" :footer="false">
    <div class="mb-3 text-right">
      <Button type="primary" @click="handleCopy">复制当前内容</Button>
    </div>
    <Tabs v-model:active-key="activeTab">
      <TabPane key="rule" tab="表单规则 JSON" />
      <TabPane key="option" tab="整体配置 JSON" />
      <TabPane key="code" tab="Vue 代码" />
    </Tabs>
    <TextArea :value="content" readonly :rows="22" class="font-mono" />
  </Modal>
</template>
