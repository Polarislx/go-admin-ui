import type { GoAdminResponse } from '#/api/types';

import type { AxiosResponse } from '@vben/request';

import { useAccessStore } from '@vben/stores';

import { baseRequestClient, requestClient } from '#/api/request';

export namespace AuthApi {
  /** 登录接口参数（必须携带验证码 code + uuid） */
  export interface LoginParams {
    /** 验证码答案 */
    code?: string;
    password?: string;
    username?: string;
    /** 验证码 id */
    uuid?: string;
  }

  /** 登录/刷新成功的双 Token 数据 */
  export interface TokenResult {
    accessToken: string;
    /** access token 有效期（秒），1800 */
    expiresIn: number;
    /** refresh token 有效期（秒），2592000 */
    refreshExpiresIn: number;
    refreshToken: string;
    /** 固定 "Bearer" */
    tokenType: string;
  }

  /** 验证码接口完整响应体（data 为 base64 图片，id 为验证码 uuid，均在 body 顶层） */
  export type CaptchaResult = GoAdminResponse<string> & { id: string };
}

/**
 * 获取数字验证码
 * 注意：GoAdmin 返回 { code, data(base64), id, msg }，id 在 body 顶层，
 * 需要使用 responseReturn: 'body' 获取完整响应体
 */
export async function getCaptchaApi() {
  return requestClient.get<AuthApi.CaptchaResult>('/system/auth/captcha', {
    responseReturn: 'body',
  });
}

/**
 * 登录（成功返回双 Token）
 * 登录失败为 body code 400（不是 401），只提示，不触发会话失效逻辑
 */
export async function loginApi(data: AuthApi.LoginParams) {
  return requestClient.post<AuthApi.TokenResult>('/system/auth/login', data);
}

/**
 * 刷新双 Token（轮换机制：旧双 Token 立即吊销，必须同时替换本地两个 token）
 *
 * 使用 baseRequestClient：不带 Authorization 头、不经过任何响应拦截器，
 * 避免刷新接口自身进入 401 刷新分支造成死循环。
 * 失败（含 body code 401 / HTTP 429 限流）直接抛错，由调用方走重新认证。
 */
export async function refreshTokenApi(refreshToken: string) {
  // baseRequestClient 为 responseReturn: 'raw'，泛型即完整 axios response
  const resp = await baseRequestClient.post<
    AxiosResponse<GoAdminResponse<AuthApi.TokenResult>>
  >('/system/auth/refresh-token', { refreshToken });
  const body = resp.data;
  if (body.code !== 200) {
    throw new Error(body.msg || 'refresh token 失效，请重新登录');
  }
  return body.data;
}

/**
 * 退出登录（吊销当前 access + refresh token）
 * 使用 baseRequestClient 并手动携带 Authorization：
 * 登出接口需要 Token，但不应触发 401 自动刷新（避免与登出流程互相递归）
 */
export async function logoutApi() {
  const accessStore = useAccessStore();
  return baseRequestClient.post('/system/auth/logout', undefined, {
    headers: {
      Authorization: accessStore.accessToken
        ? `Bearer ${accessStore.accessToken}`
        : '',
    },
  });
}

/**
 * 锁屏解锁（仅校验密码）
 */
export async function unlockApi(data: { password: string }) {
  return requestClient.post('/system/auth/unlock', data);
}
