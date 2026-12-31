<script lang="ts" setup>
import { onMounted } from 'vue';

import { $t } from '@vben/locales';

import { Input, Spin } from 'antdv-next';

import { useCaptcha } from './use-captcha';

defineOptions({ name: 'CaptchaInput' });

/** 验证码答案，由 VbenForm 通过 v-model 绑定到表单的 code 字段 */
const model = defineModel<string>();

const captcha = useCaptcha();

onMounted(() => {
  // 表单挂载时若尚无验证码则拉取一次（登录页与过期弹窗各自实例独立）
  if (captcha && !captcha.img) {
    captcha.refresh();
  }
});
</script>

<template>
  <div class="flex w-full items-center gap-2">
    <Input
      v-model:value="model"
      :maxlength="5"
      :placeholder="$t('authentication.codeTip', [5])"
      autocomplete="off"
      class="flex-1"
    />
    <button
      :title="$t('authentication.code')"
      class="border-border bg-background hover:border-primary flex h-8 w-24 flex-shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-md border transition-colors"
      type="button"
      @click="captcha?.refresh()"
    >
      <img
        v-if="captcha?.img"
        :src="captcha.img"
        alt="captcha"
        class="h-full w-full object-cover"
      />
      <Spin v-else size="small" />
    </button>
  </div>
</template>
