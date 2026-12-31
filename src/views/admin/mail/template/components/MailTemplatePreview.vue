<script setup lang="ts">
import type {
  MailTemplatePreviewVO,
  MailTemplateVO,
} from '#/api/system/mail';

import { computed, ref } from 'vue';

import { useVbenModal } from '@vben/common-ui';

import { Alert, Input } from 'antdv-next';

import { previewMailTemplateApi } from '#/api/system/mail';

import { sanitizeMailHtml } from '../../utils';
import { paramInputProps } from '../data';
import { createParamValues, getTemplateParamNames } from '../utils';

const previewTemplate = ref<MailTemplateVO | null>(null);
const previewParamNames = ref<string[]>([]);
const previewParams = ref<Record<string, string>>({});
const previewResult = ref<MailTemplatePreviewVO | null>(null);
const sanitizedPreviewContent = computed(() =>
  sanitizeMailHtml(previewResult.value?.content),
);

async function loadPreview() {
  const template = previewTemplate.value;
  if (!template) return;
  previewModalApi.lock();
  try {
    previewResult.value = await previewMailTemplateApi({
      id: template.id,
      title: template.title,
      content: template.content,
      params: { ...previewParams.value },
    });
  } finally {
    previewModalApi.unlock();
  }
}

const [PreviewModal, previewModalApi] = useVbenModal({
  class: 'w-[820px]',
  confirmText: '重新预览',
  cancelText: '关闭',
  onConfirm: loadPreview,
});

function open(row: MailTemplateVO) {
  previewTemplate.value = row;
  previewParamNames.value = getTemplateParamNames(row);
  previewParams.value = createParamValues(previewParamNames.value);
  previewResult.value = null;
  previewModalApi.setState({ title: `预览模板：${row.name}` });
  previewModalApi.open();
  loadPreview();
}

defineExpose({ open });
</script>

<template>
  <PreviewModal>
    <div class="space-y-4 p-2">
      <Alert
        message="预览由后端根据模板和变量参数生成，正文展示前已在邮件模块内净化。"
        type="info"
        show-icon
      />
      <div v-if="previewParamNames.length" class="space-y-3">
        <div
          v-for="param in previewParamNames"
          :key="param"
          class="grid grid-cols-[120px_1fr] items-center gap-3"
        >
          <label class="text-right font-medium">{{ '{' + param + '}' }}</label>
          <Input
            v-model:value="previewParams[param]"
            v-bind="paramInputProps"
            :placeholder="`请输入 ${param} 的预览值`"
          />
        </div>
      </div>
      <Alert v-else message="该模板没有需要填写的变量参数。" type="info" />
      <template v-if="previewResult">
        <div class="rounded border border-border p-4">
          <div class="mb-3 border-b border-border pb-3 font-semibold">
            {{ previewResult.title || '（无标题）' }}
          </div>
          <div class="mail-html" v-html="sanitizedPreviewContent"></div>
        </div>
      </template>
    </div>
  </PreviewModal>
</template>

<style scoped>
.mail-html {
  max-height: 480px;
  overflow: auto;
  overflow-wrap: anywhere;
  line-height: 1.7;
}

.mail-html :deep(img) {
  max-width: 100%;
  height: auto;
}
</style>
