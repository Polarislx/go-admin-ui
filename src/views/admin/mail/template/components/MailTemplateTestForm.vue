<script setup lang="ts">
import type { MailTemplateVO } from '#/api/system/mail';

import { ref } from 'vue';

import { useVbenModal } from '@vben/common-ui';

import { Alert, Input, message, Select } from 'antdv-next';

import { getMailTemplateApi, testMailTemplateApi } from '#/api/system/mail';

import { isValidMailRecipient, normalizeMailRecipients } from '../../utils';
import { paramInputProps, testRecipientSelectProps } from '../data';
import { createParamValues, getTemplateParamNames } from '../utils';

const testingTemplate = ref<MailTemplateVO | null>(null);
const testParamNames = ref<string[]>([]);
const testParams = ref<Record<string, string>>({});
const testTo = ref<string[]>([]);
const testCc = ref<string[]>([]);
const testBcc = ref<string[]>([]);
const testSucceeded = ref(false);

const [TestModal, testModalApi] = useVbenModal({
  class: 'w-[680px]',
  confirmText: '发送测试',
  cancelText: '关闭',
  onConfirm: async () => {
    const template = testingTemplate.value;
    if (!template) return;
    const to = normalizeMailRecipients(testTo.value);
    const cc = normalizeMailRecipients(testCc.value);
    const bcc = normalizeMailRecipients(testBcc.value);
    if (to.length === 0) {
      message.warning('请至少输入一个收件邮箱');
      return;
    }
    if ([...to, ...cc, ...bcc].some((item) => !isValidMailRecipient(item))) {
      message.warning('收件人、抄送或密送中包含无效邮箱地址');
      return;
    }

    testModalApi.lock();
    try {
      await testMailTemplateApi({
        id: template.id,
        to,
        cc,
        bcc,
        params: { ...testParams.value },
      });
      testSucceeded.value = true;
      message.success('测试发送成功');
    } finally {
      testModalApi.unlock();
    }
  },
});

async function open(row: MailTemplateVO) {
  testingTemplate.value = null;
  testParamNames.value = [];
  testParams.value = {};
  testTo.value = [];
  testCc.value = [];
  testBcc.value = [];
  testSucceeded.value = false;
  testModalApi.setState({ title: `测试模板：${row.name}`, loading: true });
  testModalApi.open();
  try {
    const res = await getMailTemplateApi(row.id);
    testingTemplate.value = res;
    testParamNames.value = getTemplateParamNames(res);
    testParams.value = createParamValues(testParamNames.value);
  } finally {
    testModalApi.setState({ loading: false });
  }
}

defineExpose({ open });
</script>

<template>
  <TestModal>
    <div v-if="testingTemplate" class="space-y-4 p-2">
      <Alert
        :message="`将使用模板 ${testingTemplate.name} 发送真实测试邮件。`"
        type="warning"
        show-icon
      />
      <div>
        <div class="mb-2 font-medium">
          <span class="mr-1 text-red-500">*</span>收件邮箱
        </div>
        <Select
          v-model:value="testTo"
          v-bind="testRecipientSelectProps"
          placeholder="输入邮箱后回车，可输入多个"
        />
      </div>
      <div>
        <div class="mb-2 font-medium">抄送邮箱</div>
        <Select
          v-model:value="testCc"
          v-bind="testRecipientSelectProps"
          placeholder="可选，输入邮箱后回车"
        />
      </div>
      <div>
        <div class="mb-2 font-medium">密送邮箱</div>
        <Select
          v-model:value="testBcc"
          v-bind="testRecipientSelectProps"
          placeholder="可选，输入邮箱后回车"
        />
      </div>
      <div v-if="testParamNames.length" class="space-y-3">
        <div class="font-medium">模板变量参数</div>
        <div
          v-for="param in testParamNames"
          :key="param"
          class="grid grid-cols-[120px_1fr] items-center gap-3"
        >
          <label class="text-right">{{ '{' + param + '}' }}</label>
          <Input
            v-model:value="testParams[param]"
            v-bind="paramInputProps"
            :placeholder="`请输入 ${param} 的测试值`"
          />
        </div>
      </div>
      <Alert v-else message="该模板没有需要填写的变量参数。" type="info" />
      <Alert
        v-if="testSucceeded"
        message="测试发送调用成功"
        description="后端已完成测试发送，请查收收件邮箱。"
        type="success"
        show-icon
      />
    </div>
  </TestModal>
</template>
