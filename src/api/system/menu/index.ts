import type { Id } from '#/api/types';
import type { SysApiVO } from '#/api/system/api';

import { requestClient } from '#/api/request';

/** 菜单类型（对齐 yudao SystemMenuTypeEnum）：1=目录 2=菜单 3=按钮 */
export enum MenuType {
  DIR = 1,
  MENU = 2,
  BUTTON = 3,
}

/** 菜单状态（对齐 yudao CommonStatusEnum）：0=开启 1=关闭 */
export enum MenuStatus {
  ENABLE = 0,
  DISABLE = 1,
}

/** 菜单信息 */
export interface SysMenuVO {
  menuId?: Id;
  /** 菜单名称 */
  name?: string;
  /** 权限标识，如 system:menu:create */
  permission?: string;
  /** 菜单类型：1=目录 2=菜单 3=按钮 */
  menuType?: number;
  sort?: number;
  parentId?: Id;
  /** 路由地址 */
  path?: string;
  icon?: string;
  /** 组件路径 */
  component?: string;
  /** 组件名称（keep-alive 缓存依赖） */
  componentName?: string;
  /** 菜单状态：0=开启 1=关闭 */
  status?: number;
  /** 是否可见（隐藏后不出现在侧边栏，但路由仍可访问） */
  visible?: boolean;
  /** 是否被 keep-alive 缓存 */
  keepAlive?: boolean;
  /** 是否总是显示（只有一个子菜单时仍展示自己） */
  alwaysShow?: boolean;
  /** 是否外链：0=是 1=否 */
  isFrame?: string;
  /** 关联的 API id 列表（提交用） */
  apis?: Id[];
  /** 关联的 API 对象（详情返回） */
  sysApi?: SysApiVO[];
  children?: SysMenuVO[];
  createdAt?: string;
}

/** 菜单查询参数 */
export interface SysMenuQueryReqVO {
  name?: string;
  status?: number;
  type?: number;
}

/** 菜单新增或修改参数 */
export type SysMenuSaveReqVO = Omit<
  SysMenuVO,
  'children' | 'createdAt' | 'sysApi'
>;

/** 菜单精简信息（上级菜单选择器） */
export interface SysMenuSimpleVO {
  menuId: Id;
  name: string;
  parentId: Id;
  menuType: number;
}

/** 菜单下拉树节点（角色授权菜单树使用） */
export interface MenuTreeNode {
  id: Id;
  label: string;
  children?: MenuTreeNode[];
}

/** 获取菜单列表（扁平结构，前端组树，非分页） */
export function getMenuListApi(params?: SysMenuQueryReqVO) {
  return requestClient.get<SysMenuVO[]>('/system/menu/list', { params });
}

/** 获取菜单精简列表（仅目录与菜单，用于上级菜单选择器） */
export function getSimpleMenuListApi() {
  return requestClient.get<SysMenuSimpleVO[]>('/system/menu/simple-list');
}

/** 获取菜单详情 */
export function getMenuApi(id: Id) {
  return requestClient.get<SysMenuVO>('/system/menu/get', { params: { id } });
}

/** 新增菜单 */
export function createMenuApi(data: SysMenuSaveReqVO) {
  return requestClient.post('/system/menu/create', data);
}

/** 修改菜单 */
export function updateMenuApi(data: SysMenuSaveReqVO) {
  return requestClient.put('/system/menu/update', data);
}

/** 删除菜单，ids 以逗号分隔 */
export function deleteMenuApi(ids: Id[]) {
  return requestClient.delete('/system/menu/delete', {
    params: { ids: ids.join(',') },
  });
}
