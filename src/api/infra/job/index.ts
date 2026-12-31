import type { Id, PageQuery, PageResult } from '#/api/types';

import { requestClient } from '#/api/request';
import { useAccessStore } from '@vben/stores';

/**
 * 定时任务信息（jobType：1 Api 调用 / 2 函数调用）
 * 注意：entry_id 为列表接口返回的蛇形字段，entryId 为详情接口返回的驼峰字段（后端两个接口序列化不一致）
 */
export interface SysJobVO {
  jobId?: Id;
  jobName?: string;
  jobGroup?: string;
  jobType?: number;
  cronExpression?: string;
  invokeTarget?: string;
  args?: string;
  misfirePolicy?: number;
  concurrent?: number;
  status?: number | string;
  entry_id?: number;
  entryId?: number;
  createdAt?: string;
}

/** 定时任务分页查询参数 */
export interface SysJobPageReqVO extends PageQuery {
  jobName?: string;
  jobGroup?: string;
  status?: number | string;
}

/** 定时任务新增或修改参数 */
export type SysJobSaveReqVO = Omit<
  SysJobVO,
  'createdAt' | 'entry_id' | 'entryId'
>;

/**
 * 获取定时任务分页列表
 */
export function getJobPageApi(params?: SysJobPageReqVO) {
  return requestClient.get<PageResult<SysJobVO>>('/monitor/job/page', {
    params,
  });
}

/**
 * 获取定时任务详情
 */
export function getJobApi(id: Id) {
  return requestClient.get<SysJobVO>('/monitor/job/get', { params: { id } });
}

/**
 * 新增定时任务
 */
export function createJobApi(data: SysJobSaveReqVO) {
  return requestClient.post('/monitor/job/create', data);
}

/**
 * 修改定时任务
 */
export function updateJobApi(data: SysJobSaveReqVO) {
  return requestClient.put('/monitor/job/update', data);
}

/**
 * 删除定时任务
 * 注意：后端 Delete 接口绑定 query（ShouldBindQuery），ids 需以逗号分隔拼到 URL 上
 */
export function deleteJobApi(ids: Id[]) {
  return requestClient.delete('/monitor/job/delete', {
    params: { ids: ids.join(',') },
  });
}

/**
 * 停止（移除）定时任务调度，id 通过 query 传递
 */
export function removeJobApi(id: Id) {
  return requestClient.put('/monitor/job/remove', undefined, {
    params: { id },
  });
}

/**
 * 启动定时任务调度，id 通过 query 传递
 */
export function startJobApi(id: Id) {
  return requestClient.put('/monitor/job/start', undefined, {
    params: { id },
  });
}

/**
 * 关闭指定 channel 的 WebSocket 日志流（定时任务日志页用）
 * 注意：后端 /wslogout 注册在根路径，需用原生 fetch 直连框架级端点
 */
export function unWsLogoutApi(id: string, group: string) {
  // 开发环境直连后端 8000；生产环境同源
  const base = import.meta.env.DEV
    ? 'http://localhost:8000'
    : window.location.origin;
  return fetch(`${base}/wslogout/${id}/${group}`, {
    headers: {
      Authorization: `Bearer ${useAccessStore().accessToken ?? ''}`,
    },
  });
}
