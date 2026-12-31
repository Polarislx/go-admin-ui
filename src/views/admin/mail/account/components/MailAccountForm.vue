<script setup lang="ts">
import type {
  MailAccountSaveReqVO,
  MailAccountVO,
} from '#/api/system/mail';

import { ref } from 'vue';

import { useVbenModal } from '@vben/common-ui';

import { message } from 'antdv-next';

import {
  createMailAccountApi,
  getMailAccountApi,
  updateMailAccountApi,
} from '#/api/system/mail';
import { useVbenForm } from '#/adapter/form';

import { createAccountFormOptions } from '../data';

const emit = defineEmits<{ success: [] }>();

const isEdit = ref(false);
const editingId = ref('');

const [AccountForm, accountFormApi] = useVbenForm(
  createAccountFormOptions(isEdit),
);

const [AccountModal, accountModalApi] = useVbenModal({
  class: 'w-[760px]',
  onConfirm: async () => {
    const { valid } = await accountFormApi.validate();
    if (!valid) return;
    const values = await accountFormApi.getValues();
    if (values.sslEnable && values.starttlsEnable) {
      message.warning('SSL 与 STARTTLS 不可同时开启');
      return;
    }

    const payload: MailAccountSaveReqVO = {
      mail: values.mail,
      username: values.username,
      host: values.host,
      port: Number(values.port),
      sslEnable: Boolean(values.sslEnable),
      starttlsEnable: Boolean(values.starttlsEnable),
      status: Number(values.status),
      remark: values.remark ?? '',
      password: values.password ?? '',
    };
    if (isEdit.value) payload.id = editingId.value;

    accountModalApi.lock();
    try {
      if (isEdit.value) {
        await updateMailAccountApi(payload);
        message.success('修改成功');
      } else {
        await createMailAccountApi(payload);
        message.success('新增成功');
      }
      accountModalApi.close();
      emit('success');
    } finally {
      accountModalApi.unlock();
    }
  },
});

function openAdd() {
  isEdit.value = false;
  editingId.value = '';
  accountFormApi.resetForm();
  accountModalApi.setState({ title: '新增邮件账号' });
  accountModalApi.open();
}

async function openEdit(row: MailAccountVO) {
  isEdit.value = true;
  editingId.value = String(row.id);
  accountFormApi.resetForm();
  accountModalApi.setState({ title: '修改邮件账号', loading: true });
  accountModalApi.open();
  try {
    const res = await getMailAccountApi(row.id);
    await accountFormApi.setValues(res);
  } finally {
    accountModalApi.setState({ loading: false });
  }
}

defineExpose({ openAdd, openEdit });
</script>

<template>
  <AccountModal>
    <AccountForm />
  </AccountModal>
</template>
