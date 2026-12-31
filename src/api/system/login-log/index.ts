import type { Id, PageQuery, PageResult } from '#/api/types';

import { requestClient } from '#/api/request';

/** 登录日志信息 */
export interface SysLoginLogVO {
  id?: Id;
  username?: string;
  ipaddr?: string;
  loginLocation?: string;
  browser?: string;
  os?: string;
  platform?: string;
  status?: string;
  msg?: string;
  loginTime?: string;
  createdAt?: string;
}

/** 登录日志分页查询参数 */
export interface SysLoginLogPageReqVO extends PageQuery {
  username?: string;
  status?: string;
  ipaddr?: string;
}

/**
 * 获取登录日志分页列表
 */
export function getLoginLogPageApi(params?: SysLoginLogPageReqVO) {
  return requestClient.get<PageResult<SysLoginLogVO>>('/system/login-log/page', {
    params,
  });
}

/**
 * 删除登录日志
 * 注意：后端 Delete 接口绑定 query（binding.Query），ids 需以逗号分隔拼到 URL 上
 */
export function deleteLoginLogApi(ids: Id[]) {
  return requestClient.delete('/system/login-log/delete', {
    params: { ids: ids.join(',') },
  });
}
