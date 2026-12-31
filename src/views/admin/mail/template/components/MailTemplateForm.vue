<script setup lang="ts">
import type {
  MailAccountVO,
  MailTemplateSaveReqVO,
  MailTemplateVO,
} from '#/api/system/mail';

import { computed, onMounted, ref } from 'vue';

import { useVbenModal } from '@vben/common-ui';
import { VbenTiptap } from '@vben/plugins/tiptap';

import { Alert, message, Tag } from 'antdv-next';

import {
  createMailTemplateApi,
  getMailAccountListApi,
  getMailTemplateApi,
  updateMailTemplateApi,
} from '#/api/system/mail';
import { useVbenForm } from '#/adapter/form';

import { extractMailParams, isValidMailParam } from '../../utils';
import { createTemplateFormOptions } from '../data';

const emit = defineEmits<{ success: [] }>();

const isEdit = ref(false);
const editingId = ref('');
const accountList = ref<MailAccountVO[]>([]);
const accountOptions = computed(() =>
  accountList.value.map((account) => ({
    label: `${account.mail}（${account.host}）`,
    value: String(account.id),
  })),
);
const editorTitle = ref('');
const editorContent = ref('');
const editorParams = computed(() =>
  extractMailParams(editorTitle.value, editorContent.value),
);

function validateTemplateParams(params: string[]): boolean {
  const invalidParam = params.find((param) => !isValidMailParam(param));
  if (invalidParam === undefined) return true;
  message.warning(
    `模板变量 {${invalidParam}} 不合法，变量名须以字母或下划线开头，且只能包含字母、数字和下划线`,
  );
  return false;
}

async function loadAccountOptions() {
  accountList.value = await getMailAccountListApi();
}

onMounted(loadAccountOptions);

const [TemplateForm, templateFormApi] = useVbenForm({
  ...createTemplateFormOptions(accountOptions),
  handleValuesChange: (values) => {
    editorTitle.value = values.title ?? '';
  },
});

const [TemplateModal, templateModalApi] = useVbenModal({
  class: 'w-[920px]',
  onConfirm: async () => {
    const { valid } = await templateFormApi.validate();
    if (!valid) return;
    const content = editorContent.value.trim();
    if (!content || content === '<p></p>') {
      message.warning('请输入邮件正文');
      return;
    }
    if (!validateTemplateParams(editorParams.value)) return;

    const values = await templateFormApi.getValues();
    const payload: MailTemplateSaveReqVO = {
      name: values.name,
      code: values.code,
      accountId: String(values.accountId),
      nickname: values.nickname ?? '',
      title: values.title,
      content,
      params: editorParams.value,
      status: Number(values.status),
      remark: values.remark ?? '',
    };
    if (isEdit.value) payload.id = editingId.value;

    templateModalApi.lock();
    try {
      if (isEdit.value) {
        await updateMailTemplateApi(payload);
        message.success('修改成功');
      } else {
        await createMailTemplateApi(payload);
        message.success('新增成功');
      }
      templateModalApi.close();
      emit('success');
    } finally {
      templateModalApi.unlock();
    }
  },
});

function openAdd() {
  isEdit.value = false;
  editingId.value = '';
  editorTitle.value = '';
  editorContent.value = '';
  templateFormApi.resetForm();
  templateModalApi.setState({ title: '新增邮件模板' });
  templateModalApi.open();
}

async function openEdit(row: MailTemplateVO) {
  isEdit.value = true;
  editingId.value = String(row.id);
  editorTitle.value = '';
  editorContent.value = '';
  templateFormApi.resetForm();
  templateModalApi.setState({ title: '修改邮件模板', loading: true });
  templateModalApi.open();
  try {
    const res = await getMailTemplateApi(row.id);
    await templateFormApi.setValues(res);
    editorTitle.value = res.title ?? '';
    editorContent.value = res.content ?? '';
  } finally {
    templateModalApi.setState({ loading: false });
  }
}

defineExpose({ openAdd, openEdit });
</script>

<template>
  <TemplateModal>
    <TemplateForm />
    <div class="px-1 pb-4">
      <div class="mb-2 font-medium">
        <span class="mr-1 text-red-500">*</span>邮件正文
      </div>
      <VbenTiptap
        v-model="editorContent"
        :min-height="280"
        :max-height="440"
        :previewable="false"
        placeholder="请输入 HTML 邮件正文，可包含 {name} 变量"
      />
      <Alert
        class="mt-3"
        message="变量使用 {name} 格式；name 须以字母或下划线开头，且只能包含字母、数字和下划线。系统会从标题和正文中自动解析并去重。"
        type="info"
        show-icon
      />
      <div class="mt-3 flex flex-wrap items-center gap-2">
        <span class="text-muted-foreground">已识别变量：</span>
        <template v-if="editorParams.length">
          <Tag v-for="param in editorParams" :key="param" color="blue">
            {{ '{' + param + '}' }}
          </Tag>
        </template>
        <span v-else class="text-muted-foreground">暂无</span>
      </div>
    </div>
  </TemplateModal>
</template>
