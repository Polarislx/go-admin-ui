import type { AxiosResponse } from '@vben/request';

export interface SystemApiDebugResponse {
  body: string;
  businessCode?: number;
  contentType: string;
  duration: number;
  error?: string;
  headers: Record<string, string>;
  ok: boolean;
  size: number;
  status: number;
  statusText: string;
}

function responseHeaders(response: AxiosResponse) {
  return Object.fromEntries(
    Object.entries(response.headers || {}).map(([name, value]) => [
      name,
      ['authorization', 'proxy-authorization', 'set-cookie'].includes(name.toLowerCase())
        ? '[已隐藏]'
        : Array.isArray(value)
          ? value.join(', ')
          : String(value ?? ''),
    ]),
  );
}

export function createHttpResponse(
  response: AxiosResponse<string>,
  duration: number,
): SystemApiDebugResponse {
  const body = typeof response.data === 'string'
    ? response.data
    : JSON.stringify(response.data ?? '');
  const contentType = String(response.headers?.['content-type'] || '');
  let businessCode: number | undefined;
  try {
    const parsed = JSON.parse(body);
    businessCode = typeof parsed?.code === 'number' ? parsed.code : undefined;
  } catch {
    // 非 JSON 响应由查看器按纯文本安全展示。
  }
  return {
    body,
    businessCode,
    contentType,
    duration,
    headers: responseHeaders(response),
    ok:
      response.status >= 200 &&
      response.status < 300 &&
      (businessCode === undefined || businessCode === 200),
    size: new Blob([body]).size,
    status: response.status,
    statusText: response.statusText || '',
  };
}

export function createRequestErrorResponse(
  error: any,
  duration: number,
): SystemApiDebugResponse {
  if (error?.response) {
    const result = createHttpResponse(error.response, duration);
    result.ok = false;
    return result;
  }
  const code = error?.code || '';
  const message = String(error?.message || error || '请求失败');
  const timeout = code === 'ECONNABORTED' || code === 'ETIMEDOUT' || /timeout/i.test(message);
  const network = code === 'ERR_NETWORK' || /network/i.test(message);
  const authExpired = /refresh|401|unauthori[sz]ed|token/i.test(message);
  return {
    body: '',
    contentType: '',
    duration,
    error: timeout
      ? `请求超时：${message}`
      : network
        ? '网络连接失败或 CORS 拦截。浏览器通常不会暴露两者的具体差异，请检查后端服务与跨域配置。'
        : authExpired
          ? '认证失效或 Token 刷新失败，请重新登录。'
          : `请求未发出：${message}`,
    headers: {},
    ok: false,
    size: 0,
    status: 0,
    statusText: 'REQUEST_ERROR',
  };
}
