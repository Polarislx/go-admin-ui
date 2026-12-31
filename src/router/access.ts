import type {
  ComponentRecordType,
  GenerateMenuAndRoutesOptions,
} from '@vben/types';

import { generateAccessible } from '@vben/access';
import { preferences } from '@vben/preferences';

import { message } from 'antdv-next';

import { getAllMenusApi } from '#/api';
import { BasicLayout, IFrameView } from '#/layouts';
import { $t } from '#/locales';

const forbiddenComponent = () => import('#/views/_core/fallback/forbidden.vue');

async function generateAccess(options: GenerateMenuAndRoutesOptions) {
  const pageMap: ComponentRecordType = import.meta.glob('../views/**/*.vue');

  const layoutMap: ComponentRecordType = {
    BasicLayout,
    IFrameView,
  };

  const result = await generateAccessible(preferences.app.accessMode, {
    ...options,
    fetchMenuListAsync: async () => {
      message.loading({
        content: `${$t('common.loadingMenu')}...`,
        duration: 1.5,
      });
      return await getAllMenusApi();
    },
    // 可以指定没有权限跳转403页面
    forbiddenComponent,
    // 如果 route.meta.menuVisibleWithForbidden = true
    layoutMap,
    pageMap,
  });

  // GoAdmin 后端种子菜单无"概览"：菜单仅由后端路由生成，
  // 这里把 coreRoutes 中静态注册的 Dashboard 合并到菜单最前
  // （路由本身已在 core.ts Root children 中注册，会由 BasicLayout 包裹）
  result.accessibleMenus.unshift({
    icon: 'lucide:layout-dashboard',
    name: $t('page.dashboard.title'),
    order: -1,
    path: '/dashboard',
    show: true,
    children: [
      {
        icon: 'carbon:workspace',
        name: $t('page.dashboard.workspace'),
        order: -1,
        parent: '/dashboard',
        parents: ['/dashboard'],
        path: '/dashboard/workspace',
        show: true,
      },
      {
        icon: 'lucide:area-chart',
        name: $t('page.dashboard.analytics'),
        order: 0,
        parent: '/dashboard',
        parents: ['/dashboard'],
        path: '/dashboard/analytics',
        show: true,
      },
    ],
  });

  return result;
}

export { generateAccess };
