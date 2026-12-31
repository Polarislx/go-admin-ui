<script setup lang="ts">
import type { MailAccountVO } from '#/api/system/mail';

import { ref } from 'vue';

import { useVbenModal } from '@vben/common-ui';

import { Alert, message, Select } from 'antdv-next';

import { testMailAccountApi } from '#/api/system/mail';

import { isValidMailRecipient, normalizeMailRecipients } from '../../utils';
import { testRecipientSelectProps } from '../data';

const testingAccountId = ref('');
const testingAccountMail = ref('');
const testRecipients = ref<string[]>([]);
const testSucceeded = ref(false);

const [TestModal, testModalApi] = useVbenModal({
  class: 'w-[620px]',
  confirmText: '发送测试',
  cancelText: '关闭',
  onConfirm: async () => {
    const to = normalizeMailRecipients(testRecipients.value);
    if (to.length === 0) {
      message.warning('请至少输入一个收件邮箱');
      return;
    }
    if (to.some((item) => !isValidMailRecipient(item))) {
      message.warning('收件邮箱中包含无效地址，请检查后重试');
      return;
    }

    testModalApi.lock();
    try {
      await testMailAccountApi({ id: testingAccountId.value, to });
      testSucceeded.value = true;
      message.success('测试发送成功');
    } finally {
      testModalApi.unlock();
    }
  },
});

function open(row: MailAccountVO) {
  testingAccountId.value = String(row.id);
  testingAccountMail.value = row.mail;
  testRecipients.value = [];
  testSucceeded.value = false;
  testModalApi.setState({ title: `测试账号：${row.mail}` });
  testModalApi.open();
}

defineExpose({ open });
</script>

<template>
  <TestModal>
    <div class="space-y-4 p-2">
      <Alert
        :message="`将使用 ${testingAccountMail} 向指定收件人发送真实测试邮件。`"
        type="info"
        show-icon
      />
      <div>
        <div class="mb-2 font-medium">
          <span class="mr-1 text-red-500">*</span>收件邮箱
        </div>
        <Select
          v-model:value="testRecipients"
          v-bind="testRecipientSelectProps"
        />
      </div>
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
