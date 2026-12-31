import type { RouteRecordStringComponent } from '@vben/types';

import { requestClient } from '#/api/request';

/**
 * GoAdmin 菜单对象（对齐 yudao：menuType 1=目录 2=菜单；3=按钮不进路由，
 * 后端 list-role 已过滤 type in (1,2) 且 status=0，这里仍做防御性跳过）
 */
export interface GoAdminMenu {
  children?: GoAdminMenu[];
  /** 前端组件：目录为 'Layout'，页面为路径（如 /sys-user/index） */
  component?: string;
  /** 组件名称（keep-alive 缓存依赖，作为路由 name 优先于显示名） */
  componentName?: string;
  icon?: string;
  /** 是否外链（'0' 是 / '1' 否，注意与直觉相反，同 RuoYi 约定） */
  isFrame?: string;
  menuId: string;
  /** 菜单类型：1=目录 2=菜单（3=按钮不会出现） */
  menuType: number;
  /** 菜单显示名（路由 title） */
  name: string;
  parentId: string;
  path: string;
  /** 权限编码（按钮权限标识来源，不进入路由） */
  permission?: string;
  sort?: number;
  /** 状态：0=开启 1=关闭 */
  status?: number;
  /** 是否可见（false 时 hideInMenu，路由仍可访问） */
  visible?: boolean;
  /** 是否被 keep-alive 缓存 */
  keepAlive?: boolean;
  /** 是否总是显示（false 且只有一个子菜单时，不展示自己直接展示子菜单） */
  alwaysShow?: boolean;
}

/**
 * 转换中间类型：RouteRecordStringComponent 的 component 在类型上必填，
 * 但 Vben 运行时允许目录路由不带 component（见 mock-server/utils/mock-data.ts
 * 及 generate-routes-backend.ts 的 convertRoutes），这里还原该约定。
 */
type GoAdminRoute = Omit<RouteRecordStringComponent, 'children' | 'component'> & {
  children?: GoAdminRoute[];
  component?: string;
};

const HTTP_URL_RE = /^https?:\/\//i;

/**
 * 组件路径别名映射：兼容后端种子菜单中的旧组件路径
 * key 为后端 sys_menu.component 原始值，value 为 src/views 下的实际页面路径
 */
const COMPONENT_ALIAS: Record<string, string> = {
  '/schedule/index': '/sys-job/index',
  '/schedule/log': '/sys-job/log',
  '/sys-tools/monitor': '/admin/monitor/index',
};

/**
 * GoAdmin 菜单树 → Vben RouteRecordStringComponent 转换（适配层）
 * 映射规则对齐 yudao convertServerMenuToRouteRecordStringComponent：
 * - 路由 name 取 componentName（keep-alive 依赖），为空时回退显示名；
 *   name 重复时追加 menuId 防冲突
 * - meta.title=菜单名 / icon / order=sort / keepAlive=keepAlive /
 *   hideInMenu=!visible
 * - 目录（type=1）不设 component：顶层动态路由会被挂载到 BasicLayout 下，
 *   且有 children 时 component 会被 @vben/access 删除；redirect 由
 *   generateRoutes 自动指向第一个子路由
 * - 页面组件 'Layout' → 'BasicLayout'（命中 layoutMap）
 * - 子路由 path 不以 / 开头时拼父级前缀（兼容旧数据子路径为绝对路径的写法）
 * - 外链：path 为 http(s) URL 时，component 固定为 'IFrameView'，
 *   URL 放入 meta.iframeSrc 内嵌展示，路由 path 用 menuId 合成合法本地路径
 * - alwaysShow=false 且只有一个子菜单的目录：不上屏自身，子菜单提升一级
 */
function convertGoAdminMenus(
  menus: GoAdminMenu[],
  parentPath = '',
  nameSet: Set<string> = new Set(),
): RouteRecordStringComponent[] {
  const routes: GoAdminRoute[] = [];
  for (const menu of menus) {
    // 按钮不进路由；禁用菜单不进路由（后端已过滤，防御性跳过）
    if (menu.menuType === 3 || menu.status === 1) {
      continue;
    }

    const isHttpUrl = HTTP_URL_RE.test(menu.path);

    // 拼接 path：子路径不以 / 开头时补父级前缀（yudao 约定），
    // 已是绝对路径则直接使用（兼容旧数据）
    let fullPath = menu.path;
    if (!isHttpUrl && parentPath && !fullPath.startsWith('/')) {
      fullPath = `${parentPath}/${fullPath}`;
    }

    // 路由 name：componentName 优先（keep-alive 按 name 匹配组件）
    let routeName = menu.componentName || menu.name;
    if (!routeName) {
      console.error('[menu] 菜单缺少 name 与 componentName，已跳过：', menu);
      continue;
    }
    if (nameSet.has(routeName)) {
      routeName = `${routeName}${menu.menuId}`;
      console.error(`[menu] 路由 name 重复，已追加 id：${routeName}`, menu);
    }
    nameSet.add(routeName);

    const route: GoAdminRoute = {
      meta: {
        icon: menu.icon ?? '',
        keepAlive: menu.keepAlive ?? false,
        order: menu.sort ?? 0,
        title: menu.name,
      },
      name: routeName,
      path: isHttpUrl ? `/${menu.menuId}` : fullPath,
    };

    // 组件映射
    if (isHttpUrl) {
      // 外链：iframe 内嵌，原始 URL 作为 iframeSrc
      route.component = 'IFrameView';
      route.meta!.iframeSrc = menu.path;
    } else if (menu.menuType !== 1) {
      // 页面：'Layout' 命中 Vben layoutMap；其余为 src/views 下的页面路径
      if (menu.component === 'Layout') {
        route.component = 'BasicLayout';
      } else if (menu.component) {
        route.component = COMPONENT_ALIAS[menu.component] ?? menu.component;
      }
    }
    // 目录（type=1）不设 component，由 Vben 自动补 redirect

    // 隐藏菜单
    if (menu.visible === false) {
      route.meta!.hideInMenu = true;
    }

    const children = menu.children
      ? (convertGoAdminMenus(menu.children, fullPath, nameSet) as GoAdminRoute[])
      : [];

    // alwaysShow=false 且只有一个子路由的目录：子路由提升一级，自身不上屏
    if (
      menu.menuType === 1 &&
      menu.alwaysShow === false &&
      children.length === 1
    ) {
      routes.push(children[0]!);
      continue;
    }

    if (children.length > 0) {
      route.children = children;
    }

    routes.push(route);
  }
  return routes as RouteRecordStringComponent[];
}

/**
 * 获取当前用户可见菜单（动态路由数据源）
 * GoAdmin：GET /api/v1/system/menu/list-role（仅目录/菜单，按 sort 排序）
 */
export async function getAllMenusApi() {
  const menus = await requestClient.get<GoAdminMenu[]>(
    '/system/menu/list-role',
  );
  return convertGoAdminMenus(menus ?? []);
}
