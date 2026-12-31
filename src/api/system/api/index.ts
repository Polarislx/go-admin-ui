import type { Id, PageQuery, PageResult } from '#/api/types';

import { requestClient } from '#/api/request';

/** API 接口信息 */
export interface SysApiVO {
  id?: Id;
  path?: string;
  handle?: string;
  title?: string;
  type?: string;
  action?: string;
  createdAt?: string;
}

/** API 分页查询参数 */
export interface SysApiPageReqVO extends PageQuery {
  title?: string;
  path?: string;
  action?: string;
  type?: string;
}

/** API 新增或修改参数 */
export type SysApiSaveReqVO = SysApiVO;

/**
 * 获取 API 分页列表
 */
export function getSysApiPageApi(params?: SysApiPageReqVO) {
  return requestClient.get<PageResult<SysApiVO>>('/system/api/page', {
    params,
  });
}

/**
 * 获取 API 详情
 */
export function getSysApiApi(id: Id) {
  return requestClient.get<SysApiVO>('/system/api/get', { params: { id } });
}

/**
 * 修改 API（API 由后端扫描注册，仅允许编辑，无新增/删除接口）
 */
export function updateSysApiApi(data: SysApiSaveReqVO) {
  return requestClient.put('/system/api/update', data);
}
