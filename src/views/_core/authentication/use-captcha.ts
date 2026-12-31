import type { InjectionKey } from 'vue';

import { inject, provide, reactive, ref } from 'vue';

import { getCaptchaApi } from '#/api';

export interface CaptchaContext {
  /** base64 验证码图片（data URL，可直接作为 img src） */
  img: string;
  /** 加载中 */
  loading: boolean;
  /** 重新获取验证码 */
  refresh: () => Promise<void>;
  /** 验证码 id（登录时随表单提交） */
  uuid: string;
}

const captchaKey: InjectionKey<CaptchaContext> = Symbol('goadmin-captcha');

/**
 * 创建并 provide 验证码状态（每个登录表单实例独立一份：
 * 登录页与登录过期弹窗各自持有，互不干扰）
 */
export function provideCaptcha(): CaptchaContext {
  const img = ref('');
  const uuid = ref('');
  const loading = ref(false);

  async function refresh() {
    loading.value = true;
    try {
      const res = await getCaptchaApi();
      img.value = res.data ?? '';
      uuid.value = res.id ?? '';
    } catch {
      // 错误提示由请求层统一处理，这里仅清空避免展示过期图片
      img.value = '';
      uuid.value = '';
    } finally {
      loading.value = false;
    }
  }

  // reactive 解包 ref：模板中可直接 captcha.img / captcha.uuid
  const ctx = reactive({ img, loading, refresh, uuid });
  provide(captchaKey, ctx);
  return ctx;
}

/** 在验证码自定义组件内注入状态 */
export function useCaptcha() {
  return inject(captchaKey);
}
