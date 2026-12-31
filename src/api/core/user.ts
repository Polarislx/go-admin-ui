import type { UserInfo } from '@vben/types';

import { requestClient } from '#/api/request';

/** GoAdmin `GET /system/auth/get-info` 原始返回结构 */
export interface GoAdminUserInfo {
  avatar: string;
  /** 按钮权限标识（同 permissions） */
  buttons: string[];
  deptId: number | string;
  introduction: string;
  /** 昵称 */
  name: string;
  /** 权限码（admin 为 ["*:*:*"]），适配为 Vben accessCodes */
  permissions: string[];
  /** 角色名列表（仅展示用，权限判断走 permissions） */
  roles: string[];
  userId: number | string;
  /** 登录名 */
  userName: string;
}

export interface UserInfoResult {
  /** 权限码，写入 accessStore.accessCodes */
  permissions: string[];
  userInfo: UserInfo;
}

/**
 * 获取当前用户信息（GoAdmin 无独立权限码接口，permissions 随 get-info 一并返回）
 */
export async function getUserInfoApi(): Promise<UserInfoResult> {
  const raw = await requestClient.get<GoAdminUserInfo>('/system/auth/get-info');
  return {
    permissions: raw.permissions ?? [],
    userInfo: {
      avatar: raw.avatar ?? '',
      desc: raw.introduction ?? '',
      homePath: '',
      realName: raw.name || raw.userName,
      roles: raw.roles ?? [],
      token: '',
      userId: String(raw.userId),
      username: raw.userName,
    },
  };
}
