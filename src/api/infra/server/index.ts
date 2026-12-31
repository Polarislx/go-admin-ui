import { requestClient } from '#/api/request';

/**
 * 服务器监控信息
 * 后端 e.Custom 将各字段平铺在响应顶层（无 data 嵌套），
 * 因此请求需 responseReturn: 'body' 取回完整响应体
 */
export interface ServerInfoVO {
  code?: number;
  /** 运行时长（小时） */
  bootTime?: number;
  cpu?: {
    cpuInfo?: Array<{ cores?: number; modelName?: string }>;
    cpuNum?: number;
    percent?: number;
  };
  disk?: {
    percent?: number;
    total?: number;
    used?: number;
  };
  location?: string;
  mem?: {
    percent?: number;
    total?: number;
    used?: number;
  };
  net?: {
    in?: number;
    out?: number;
  };
  os?: {
    arch?: string;
    compiler?: string;
    goOs?: string;
    hostName?: string;
    ip?: string;
    numGoroutine?: number;
    projectDir?: string;
    time?: string;
    version?: string;
  };
  swap?: {
    total?: number;
    used?: number;
  };
}

/**
 * 获取服务器监控信息
 */
export function getServerInfoApi() {
  return requestClient.get<ServerInfoVO>('/monitor/server/info', {
    responseReturn: 'body',
  });
}
