import type { Id } from '#/api/types';

import { requestClient } from '#/api/request';

/** 部门信息 */
export interface SysDeptVO {
  deptId?: Id;
  parentId?: Id;
  deptName?: string;
  sort?: number | string;
  /** 负责人用户 ID（0 表示未设置） */
  leaderUserId?: Id;
  /** 负责人姓名（后端按 leaderUserId 回填，仅展示用） */
  leaderName?: string;
  phone?: string;
  email?: string;
  status?: number | string;
  children?: SysDeptVO[];
  createdAt?: string;
}

/** 部门查询参数 */
export interface SysDeptQueryReqVO {
  deptName?: string;
  status?: number | string;
}

/** 部门新增或修改参数 */
export type SysDeptSaveReqVO = Omit<
  SysDeptVO,
  'children' | 'createdAt' | 'leaderName'
>;

/** 部门下拉树节点 */
export interface DeptTreeNode {
  id: Id;
  label: string;
  children?: DeptTreeNode[];
}

/** 获取部门列表（树形结构，非分页） */
export function getDeptListApi(params?: SysDeptQueryReqVO) {
  return requestClient.get<SysDeptVO[]>('/system/dept/list', { params });
}

/** 获取部门下拉树（表单选择上级部门使用） */
export function getDeptTreeApi() {
  return requestClient.get<DeptTreeNode[]>('/system/dept/tree');
}

/** 获取部门详情 */
export function getDeptApi(id: Id) {
  return requestClient.get<SysDeptVO>('/system/dept/get', { params: { id } });
}

/** 新增部门 */
export function createDeptApi(data: SysDeptSaveReqVO) {
  return requestClient.post('/system/dept/create', data);
}

/** 修改部门 */
export function updateDeptApi(data: SysDeptSaveReqVO) {
  return requestClient.put('/system/dept/update', data);
}

/** 删除部门，ids 以逗号分隔 */
export function deleteDeptApi(ids: Id[]) {
  return requestClient.delete('/system/dept/delete', {
    params: { ids: ids.join(',') },
  });
}
