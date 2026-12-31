import type { Id, PageQuery, PageResult } from '#/api/types';

import { requestClient } from '#/api/request';

/** 岗位信息 */
export interface SysPostVO {
  postId?: Id;
  postName?: string;
  postCode?: string;
  sort?: number;
  status?: string;
  remark?: string;
  createdAt?: string;
}

/** 岗位分页查询参数 */
export interface SysPostPageReqVO extends PageQuery {
  postCode?: string;
  postName?: string;
  status?: string;
}

/** 岗位新增或修改参数 */
export type SysPostSaveReqVO = SysPostVO;

/**
 * 获取岗位分页列表
 */
export function getPostPageApi(params?: SysPostPageReqVO) {
  return requestClient.get<PageResult<SysPostVO>>('/system/post/page', {
    params,
  });
}

/**
 * 获取岗位详情
 */
export function getPostApi(id: Id) {
  return requestClient.get<SysPostVO>('/system/post/get', { params: { id } });
}

/**
 * 新增岗位
 */
export function createPostApi(data: SysPostSaveReqVO) {
  return requestClient.post('/system/post/create', data);
}

/**
 * 修改岗位
 */
export function updatePostApi(data: SysPostSaveReqVO) {
  return requestClient.put('/system/post/update', data);
}

/**
 * 删除岗位
 * 注意：后端 Delete 接口绑定 query（binding.Query），ids 需以逗号分隔拼到 URL 上
 */
export function deletePostApi(ids: Id[]) {
  return requestClient.delete('/system/post/delete', {
    params: { ids: ids.join(',') },
  });
}
