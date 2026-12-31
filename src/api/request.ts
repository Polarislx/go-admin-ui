/**
 * 该文件可自行根据业务逻辑进行调整
 *
 * 已按 GoAdmin（二开）后端契约适配：
 * - 业务统一 HTTP 200 + body code（200 成功 / 400 业务失败 / 401 会话失效 / 403 无权限 / 500 服务端错误）
 * - 唯一真实 HTTP 状态码错误为限流 429
 * - 错误消息取 body 的 msg 字段
 * - body code 401 触发双 Token 刷新（单 flight + 队列），刷新成功同时替换 access/refresh token（后端轮换机制）
 */
import type { RequestClientOptions } from '@vben/request';

import { useAppConfig } from '@vben/hooks';
import { preferences } from '@vben/preferences';
import {
  defaultResponseInterceptor,
  errorMessageResponseInterceptor,
  RequestClient,
} from '@vben/request';
import { useAccessStore } from '@vben/stores';

import { message } from 'antdv-next';

import { useAuthStore } from '#/store';

import { refreshTokenApi } from './core';

const { apiURL } = useAppConfig(import.meta.env, import.meta.env.PROD);

function createRequestClient(baseURL: string, options?: RequestClientOptions) {
  const client = new RequestClient({
    ...options,
    baseURL,
  });

  /**
   * 重新认证逻辑
   */
  async function doReAuthenticate() {
    console.warn('Access token or refresh token is invalid or expired. ');
    const accessStore = useAccessStore();
    const authStore = useAuthStore();
    accessStore.setAccessToken(null);
    accessStore.setRefreshToken(null);
    if (
      preferences.app.loginExpiredMode === 'modal' &&
      accessStore.isAccessChecked
    ) {
      accessStore.setLoginExpired(true);
    } else {
      await authStore.logout();
    }
  }

  /**
   * 刷新token逻辑（GoAdmin 轮换机制：必须同时替换双 Token）
   */
  async function doRefreshToken() {
    const accessStore = useAccessStore();
    const resp = await refreshTokenApi(accessStore.refreshToken ?? '');
    accessStore.setAccessToken(resp.accessToken);
    accessStore.setRefreshToken(resp.refreshToken);
    return resp.accessToken;
  }

  function formatToken(token: null | string) {
    return token ? `Bearer ${token}` : null;
  }

  // 请求头处理
  client.addRequestInterceptor({
    fulfilled: async (config) => {
      const accessStore = useAccessStore();

      const debugConfig = config as typeof config & { __manualAuthorization?: boolean };
      if (!debugConfig.__manualAuthorization) {
        config.headers.Authorization = formatToken(accessStore.accessToken);
      }
      config.headers['Accept-Language'] = preferences.app.locale;
      return config;
    },
  });

  // 调试请求需要保留 raw response，但默认 Token 的 401 仍复用下方双 Token 刷新。
  // 手动 Authorization 仅用于本次调试，直接展示 401，不刷新或改写登录状态。
  client.addResponseInterceptor({
    fulfilled: (response) => {
      const config = response.config;
      const debugConfig = config as typeof config & {
        __debugRequest?: boolean;
        __manualAuthorization?: boolean;
      };
      if (!debugConfig.__debugRequest || debugConfig.__manualAuthorization) return response;
      let bodyCode: unknown;
      try {
        const body = typeof response.data === 'string' ? JSON.parse(response.data) : response.data;
        bodyCode = body?.code;
      } catch {
        bodyCode = undefined;
      }
      if (response.status === 401 || bodyCode === 401) {
        const error = new Error('Authentication expired') as Error & {
          config?: typeof config;
          response?: typeof response;
        };
        error.config = config;
        error.response = response;
        throw error;
      }
      return response;
    },
  });

  // 处理返回的响应数据格式（GoAdmin 成功码为 200）
  client.addResponseInterceptor(
    defaultResponseInterceptor({
      codeField: 'code',
      dataField: 'data',
      successCode: 200,
    }),
  );

  // token过期的处理
  // 注意：GoAdmin 会话失效为 HTTP 200 + body code 401，
  // 框架预设的 authenticateResponseInterceptor 只认 HTTP 401，这里自定义实现（逻辑保持一致）
  client.addResponseInterceptor({
    rejected: async (error) => {
      const { config, response } = error;
      let bodyCode = response?.data?.code;
      if (typeof response?.data === 'string') {
        try {
          bodyCode = JSON.parse(response.data)?.code;
        } catch {
          bodyCode = undefined;
        }
      }
      // 仅处理会话失效：HTTP 401 或 body code 401，其余错误直接抛出
      if (response?.status !== 401 && bodyCode !== 401) {
        throw error;
      }
      // 未启用 refreshToken 或已经是重试请求，直接跳转重新登录
      if (!preferences.app.enableRefreshToken || config.__isRetryRequest) {
        await doReAuthenticate();
        throw error;
      }
      // 如果正在刷新 token，则将请求加入队列，等待刷新完成
      // （后端对刷新接口有行锁 + 重用检测，必须单 flight，禁止并发刷新）
      if (client.isRefreshing) {
        return new Promise((resolve) => {
          client.refreshTokenQueue.push((newToken: string) => {
            config.headers.Authorization = formatToken(newToken);
            resolve(client.request(config.url, { ...config }));
          });
        });
      }

      // 标记开始刷新 token
      client.isRefreshing = true;
      // 标记当前请求为重试请求，避免无限循环
      config.__isRetryRequest = true;

      try {
        const newToken = await doRefreshToken();

        // 处理队列中的请求
        client.refreshTokenQueue.forEach((callback) => callback(newToken));
        // 清空队列
        client.refreshTokenQueue = [];

        return client.request(error.config.url, { ...error.config });
      } catch (refreshError) {
        // 刷新 token 失败（含重用检测/限流），处理错误（如强制登出或跳转登录页面）
        client.refreshTokenQueue.forEach((callback) => callback(''));
        client.refreshTokenQueue = [];
        console.error('Refresh token failed, please login again.');
        await doReAuthenticate();

        throw refreshError;
      } finally {
        client.isRefreshing = false;
      }
    },
  });

  // 通用的错误处理,如果没有进入上面的错误处理逻辑，就会进入这里
  client.addResponseInterceptor(
    errorMessageResponseInterceptor((msg: string, error) => {
      if (error?.config?.__debugRequest) return;
      // GoAdmin 错误消息字段为 msg，兼容 error/message
      const responseData = error?.response?.data ?? {};
      const errorMessage =
        responseData?.msg ?? responseData?.error ?? responseData?.message ?? '';
      // 如果没有错误信息，则会根据状态码进行提示
      message.error(errorMessage || msg);
    }),
  );

  return client;
}

export const requestClient = createRequestClient(apiURL, {
  responseReturn: 'data',
});

export const baseRequestClient = new RequestClient({ baseURL: apiURL });
