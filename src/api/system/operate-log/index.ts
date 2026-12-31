import type { Id, PageQuery, PageResult } from '#/api/types';

import { requestClient } from '#/api/request';

/** 操作日志信息 */
export interface SysOperaLogVO {
  id?: Id;
  title?: string;
  businessType?: string;
  method?: string;
  requestMethod?: string;
  operUrl?: string;
  operIp?: string;
  operName?: string;
  status?: string;
  operTime?: string;
  operLocation?: string;
  operParam?: string;
  jsonResult?: string;
  latencyTime?: string;
  createdAt?: string;
}

/** 操作日志分页查询参数 */
export interface SysOperaLogPageReqVO extends PageQuery {
  operUrl?: string;
  status?: string;
  beginTime?: string;
  endTime?: string;
}

/**
 * 获取操作日志分页列表
 */
export function getOperateLogPageApi(params?: SysOperaLogPageReqVO) {
  return requestClient.get<PageResult<SysOperaLogVO>>('/system/operate-log/page', {
    params,
  });
}

/**
 * 删除操作日志（后端无 clean 清空接口）
 * 注意：后端 Delete 接口绑定 query（binding.Query），ids 需以逗号分隔拼到 URL 上
 */
export function deleteOperateLogApi(ids: Id[]) {
  return requestClient.delete('/system/operate-log/delete', {
    params: { ids: ids.join(',') },
  });
}
