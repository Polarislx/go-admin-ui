<script setup lang="ts">
import type { SysUserVO } from '#/api/system/user';

import { ref } from 'vue';

import { useVbenModal } from '@vben/common-ui';

import { message } from 'antdv-next';

import { resetUserPasswordApi } from '#/api/system/user';
import { useVbenForm } from '#/adapter/form';

import { resetPasswordFormSchema } from '../data';

const [PasswordForm, passwordFormApi] = useVbenForm({
  schema: resetPasswordFormSchema,
  showDefaultActions: false,
});

const resettingUserId = ref<string>('');

const [PasswordModal, passwordModalApi] = useVbenModal({
  onConfirm: async () => {
    const { valid } = await passwordFormApi.validate();
    if (!valid) return;

    const values = await passwordFormApi.getValues();
    passwordModalApi.lock();
    try {
      await resetUserPasswordApi({
        userId: resettingUserId.value,
        password: values.password,
      });
      message.success('密码重置成功');
      passwordModalApi.close();
    } finally {
      passwordModalApi.unlock();
    }
  },
});

function open(row: SysUserVO) {
  resettingUserId.value = String(row.userId);
  passwordFormApi.resetForm();
  passwordFormApi.setValues({ username: row.username });
  passwordModalApi.setState({ title: '重置密码' });
  passwordModalApi.open();
}

defineExpose({ open });
</script>

<template>
  <PasswordModal>
    <PasswordForm />
  </PasswordModal>
</template>
