<script lang="ts" setup>
import type { VbenFormSchema } from '@vben/common-ui';
import type { Recordable } from '@vben/types';

import { computed, markRaw } from 'vue';

import { AuthenticationLogin, z } from '@vben/common-ui';
import { $t } from '@vben/locales';

import { useAuthStore } from '#/store';

import CaptchaInput from './captcha-input.vue';
import { provideCaptcha } from './use-captcha';

defineOptions({ name: 'Login' });

const authStore = useAuthStore();

// 图形验证码状态（进入页面即拉取，点击图片可刷新）
const captcha = provideCaptcha();

const formSchema = computed((): VbenFormSchema[] => {
  return [
    {
      component: 'VbenInput',
      componentProps: {
        placeholder: $t('authentication.usernameTip'),
      },
      defaultValue: import.meta.env.DEV ? 'admin' : '',
      fieldName: 'username',
      label: $t('authentication.username'),
      rules: z.string().min(1, { message: $t('authentication.usernameTip') }),
    },
    {
      component: 'VbenInputPassword',
      componentProps: {
        placeholder: $t('authentication.password'),
      },
      defaultValue: import.meta.env.DEV ? '123456' : '',
      fieldName: 'password',
      label: $t('authentication.password'),
      rules: z.string().min(1, { message: $t('authentication.passwordTip') }),
    },
    {
      component: markRaw(CaptchaInput),
      fieldName: 'code',
      label: $t('authentication.code'),
      rules: z
        .string()
        .min(1, { message: $t('authentication.verifyRequiredTip') }),
    },
  ];
});

async function handleSubmit(values: Recordable<any>) {
  try {
    // 注入验证码 uuid（不在表单值内），其余字段与 LoginParams 一一对应
    await authStore.authLogin({ ...values, uuid: captcha.uuid });
  } catch {
    // 登录失败（body code 400，提示由请求层 errorMessageResponseInterceptor 统一处理）：
    // 验证码一次性失效，必须刷新后重试
    captcha.refresh();
  }
}
</script>

<template>
  <AuthenticationLogin
    :form-schema="formSchema"
    :loading="authStore.loginLoading"
    :show-code-login="false"
    :show-forget-password="false"
    :show-qrcode-login="false"
    :show-register="false"
    :show-third-party-login="false"
    @submit="handleSubmit"
  />
</template>
