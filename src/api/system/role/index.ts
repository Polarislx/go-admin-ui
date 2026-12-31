import type { Id, PageQuery, PageResult } from '#/api/types';
import type { DeptTreeNode } from '#/api/system/dept';
import type { MenuTreeNode } from '#/api/system/menu';

import { requestClient } from '#/api/request';

/** 角色信息 */
export interface SysRoleVO {
  roleId?: Id;
  roleName?: string;
  roleKey?: string;
  roleSort?: number;
  dataScope?: string;
  status?: string;
  remark?: string;
  menuIds?: Id[];
  deptIds?: Id[];
  createdAt?: string;
}

/** 角色分页查询参数 */
export interface SysRolePageReqVO extends PageQuery {
  roleName?: string;
  roleKey?: string;
  status?: string;
  beginTime?: string;
  endTime?: string;
}

/** 角色新增或修改参数 */
export type SysRoleSaveReqVO = Omit<
  SysRoleVO,
  'createdAt' | 'deptIds' | 'menuIds'
>;

/** 角色状态修改参数 */
export interface SysRoleStatusUpdateReqVO {
  roleId: Id;
  status: string;
}

/** 角色数据权限修改参数（dataScope：1 全部 2 指定部门 3 本部门 4 本部门及以下 5 仅本人） */
export interface SysRoleDataScopeUpdateReqVO {
  roleId: Id;
  dataScope: string;
  deptIds?: Id[];
}

/** 角色菜单权限分配参数 */
export interface SysRoleMenuUpdateReqVO {
  roleId: Id;
  menuIds: Id[];
}

/** 角色菜单树（含已勾选菜单） */
export interface SysRoleMenuTreeVO {
  menus: MenuTreeNode[];
  checkedKeys: Id[];
}

/** 角色部门树（含已勾选部门，用于自定义数据权限） */
export interface SysRoleDeptTreeVO {
  depts: DeptTreeNode[];
  checkedKeys: Id[];
}

/** 获取角色分页列表 */
export function getRolePageApi(params?: SysRolePageReqVO) {
  return requestClient.get<PageResult<SysRoleVO>>('/system/role/page', {
    params,
  });
}

/** 获取角色详情 */
export function getRoleApi(id: Id) {
  return requestClient.get<SysRoleVO>('/system/role/get', { params: { id } });
}

/** 新增角色 */
export function createRoleApi(data: SysRoleSaveReqVO) {
  return requestClient.post('/system/role/create', data);
}

/** 修改角色 */
export function updateRoleApi(data: SysRoleSaveReqVO) {
  return requestClient.put('/system/role/update', data);
}

/** 删除角色，ids 以逗号分隔 */
export function deleteRoleApi(ids: Id[]) {
  return requestClient.delete('/system/role/delete', {
    params: { ids: ids.join(',') },
  });
}

/** 修改角色状态 */
export function updateRoleStatusApi(data: SysRoleStatusUpdateReqVO) {
  return requestClient.put('/system/role/update-status', data);
}

/** 修改角色数据权限 */
export function updateRoleDataScopeApi(data: SysRoleDataScopeUpdateReqVO) {
  return requestClient.put('/system/role/update-data-scope', data);
}

/** 分配角色菜单权限 */
export function updateRoleMenuApi(data: SysRoleMenuUpdateReqVO) {
  return requestClient.put('/system/role/update-menu', data);
}

/** 获取角色菜单树（角色授权菜单使用，返回整棵树及该角色已勾选的菜单 ID） */
export function getRoleMenuTreeApi(roleId: Id) {
  return requestClient.get<SysRoleMenuTreeVO>('/system/role/list-menu', {
    params: { roleId },
  });
}

/** 获取角色部门树（自定义数据权限使用，返回部门树及该角色已勾选的部门 ID） */
export function getRoleDeptTreeApi(roleId: Id) {
  return requestClient.get<SysRoleDeptTreeVO>('/system/role/list-dept', {
    params: { roleId },
  });
}
