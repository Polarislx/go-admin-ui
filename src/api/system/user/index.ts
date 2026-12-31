import type { Id, PageQuery, PageResult } from '#/api/types';
import type { SysDeptVO } from '#/api/system/dept';
import type { SysPostVO } from '#/api/system/post';
import type { SysRoleVO } from '#/api/system/role';

import { requestClient } from '#/api/request';

/** 用户信息（status：1 禁用 / 2 正常；编辑时 password 留空则不修改） */
export interface SysUserVO {
  userId?: Id;
  deptId?: Id;
  postId?: Id;
  roleId?: Id;
  username?: string;
  nickName?: string;
  password?: string;
  phone?: string;
  email?: string;
  sex?: string;
  status?: string;
  avatar?: string;
  remark?: string;
  dept?: SysDeptVO;
  createdAt?: string;
}

/** 用户分页查询参数 */
export interface SysUserPageReqVO extends PageQuery {
  username?: string;
  phone?: string;
  status?: string;
  deptId?: Id;
}

/** 用户新增或修改参数 */
export type SysUserSaveReqVO = Omit<SysUserVO, 'createdAt' | 'dept'>;

/** 用户状态修改参数 */
export interface SysUserStatusUpdateReqVO {
  userId: Id;
  status: string;
}

/** 重置用户密码参数 */
export interface SysUserResetPasswordReqVO {
  userId: Id;
  password: string;
}

/** 个人中心用户信息（含所属部门） */
export interface SysUserProfileInfoVO extends SysUserVO {
  dept?: SysDeptVO;
}

/** 个人中心信息（岗位 / 角色 / 用户） */
export interface SysUserProfileVO {
  post?: null | SysPostVO;
  role?: null | SysRoleVO;
  user: SysUserProfileInfoVO;
}

/** 个人资料修改参数 */
export interface SysUserProfileUpdateReqVO {
  nickName?: string;
  phone?: string;
  email?: string;
  sex?: string;
  avatar?: string;
}

/** 个人密码修改参数 */
export interface SysUserPasswordUpdateReqVO {
  newPassword: string;
  oldPassword: string;
}

/** 用户个性化配置 */
export type SysUserPreferenceVO = Record<string, unknown>;

/** 用户个性化配置修改参数 */
export type SysUserPreferenceUpdateReqVO = Record<string, unknown>;

/** 获取用户分页列表 */
export function getUserPageApi(params?: SysUserPageReqVO) {
  return requestClient.get<PageResult<SysUserVO>>('/system/user/page', {
    params,
  });
}

/** 获取用户详情 */
export function getUserApi(id: Id) {
  return requestClient.get<SysUserVO>('/system/user/get', { params: { id } });
}

/** 新增用户 */
export function createUserApi(data: SysUserSaveReqVO) {
  return requestClient.post('/system/user/create', data);
}

/** 修改用户 */
export function updateUserApi(data: SysUserSaveReqVO) {
  return requestClient.put('/system/user/update', data);
}

/** 删除用户，ids 以逗号分隔 */
export function deleteUserApi(ids: Id[]) {
  return requestClient.delete('/system/user/delete', {
    params: { ids: ids.join(',') },
  });
}

/** 修改用户状态 */
export function updateUserStatusApi(data: SysUserStatusUpdateReqVO) {
  return requestClient.put('/system/user/update-status', data);
}

/** 重置用户密码 */
export function resetUserPasswordApi(data: SysUserResetPasswordReqVO) {
  return requestClient.put('/system/user/reset-password', data);
}

/** 获取当前登录用户的个人中心信息 */
export function getUserProfileApi() {
  return requestClient.get<SysUserProfileVO>('/system/user/profile');
}

/** 修改当前登录用户的个人资料 */
export function updateUserProfileApi(data: SysUserProfileUpdateReqVO) {
  return requestClient.put('/system/user/update-profile', data);
}

/** 修改当前登录用户的密码 */
export function updateUserPasswordApi(data: SysUserPasswordUpdateReqVO) {
  return requestClient.put('/system/user/update-password', data);
}

/**
 * 上传当前登录用户的头像（multipart/form-data）
 * 后端读取表单字段 upload[]，返回上传后的相对路径（如 static/uploadfile/xxx.jpg）
 */
export function updateUserAvatarApi(file: Blob | File) {
  const formData = new FormData();
  formData.append('upload[]', file);
  return requestClient.post<string>('/system/user/update-avatar', formData);
}

/** 获取当前登录用户的个性化配置 */
export function getUserPreferenceApi() {
  return requestClient.get<SysUserPreferenceVO>('/system/user/preference');
}

/** 保存当前登录用户的个性化配置 */
export function updateUserPreferenceApi(data: SysUserPreferenceUpdateReqVO) {
  return requestClient.put('/system/user/preference', data);
}
