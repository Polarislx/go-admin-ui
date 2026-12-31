import type { AxiosResponse, RequestClientConfig } from '@vben/request';

import type { SysApiPageReqVO } from '#/api/system/api';

import { requestClient } from '#/api/request';
import { getSysApiPageApi } from '#/api/system/api';

import type { OpenApiDocument } from '#/views/dev-tools/swagger/openapi';

export interface SystemApiDebugRequest {
  body?: unknown;
  headers?: Record<string, string>;
  manualAuthorization?: boolean;
  method: string;
  path: string;
  timeout?: number;
}

/** 复用接口管理列表，不建立第二套接口元数据。 */
export function getSystemApiDebugPageApi(params?: SysApiPageReqVO) {
  return getSysApiPageApi(params);
}


/** 获取后端已有 Swagger 生成文档（只读、同源、受认证保护）。 */
export function getSystemApiOpenApiDocumentApi() {
  return requestClient.get<OpenApiDocument>('/dev-tools/system-api/openapi');
}

export function refreshSystemApi() {
  return requestClient.put('/system/api/refresh');
}

function normalizeClientPath(path: string) {
  if (
    !path.startsWith('/') ||
    path.startsWith('//') ||
    path.includes('\\') ||
    path.includes('#') ||
    /[\u0000-\u001F]/.test(path)
  ) {
    throw new Error('接口地址不是受支持的同源 API 路径');
  }

  const baseURL = requestClient.getBaseUrl();
  const basePath = new URL(baseURL || '/', window.location.origin).pathname.replace(
    /\/$/,
    '',
  );
  if (
    basePath &&
    basePath !== '/' &&
    path !== basePath &&
    !path.startsWith(`${basePath}/`) &&
    !path.startsWith(`${basePath}?`)
  ) {
    throw new Error(`接口地址必须位于 ${basePath} 下`);
  }

  const clientPath = basePath === '/' ? path : path.slice(basePath.length);
  if (!clientPath.startsWith('/') || clientPath.startsWith('//')) {
    throw new Error('接口地址不是受支持的同源 API 路径');
  }
  return clientPath || '/';
}

/**
 * 调试请求保留原始 HTTP 响应。认证仍走应用请求客户端，
 * __debugRequest/__manualAuthorization 由 src/api/request.ts 内部消费。
 */
export function sendSystemApiDebugRequest(options: SystemApiDebugRequest) {
  const config = {
    data: options.body,
    headers: options.headers,
    method: options.method,
    responseReturn: 'raw',
    responseType: 'text',
    timeout: options.timeout ?? 30_000,
    transformResponse: [(data: string) => data],
    validateStatus: () => true,
    __debugRequest: true,
    __manualAuthorization: options.manualAuthorization === true,
  } as RequestClientConfig;

  return requestClient.request<AxiosResponse<string>>(
    normalizeClientPath(options.path),
    config,
  );
}
