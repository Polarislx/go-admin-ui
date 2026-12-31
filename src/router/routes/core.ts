import type { RouteRecordRaw } from 'vue-router';

import { LOGIN_PATH } from '@vben/constants';
import { preferences } from '@vben/preferences';

import { $t } from '#/locales';

const BasicLayout = () => import('#/layouts/basic.vue');
const AuthPageLayout = () => import('#/layouts/auth.vue');
/** 全局404页面 */
const fallbackNotFoundRoute: RouteRecordRaw = {
  component: () => import('#/views/_core/fallback/not-found.vue'),
  meta: {
    hideInBreadcrumb: true,
    hideInMenu: true,
    hideInTab: true,
    title: '404',
  },
  name: 'FallbackNotFound',
  path: '/:path(.*)*',
};

/** 基本路由，这些路由是必须存在的 */
const coreRoutes: RouteRecordRaw[] = [
  /**
   * 根路由
   * 使用基础布局，作为所有页面的父级容器，子级就不必配置BasicLayout。
   * 此路由必须存在，且不应修改
   */
  {
    component: BasicLayout,
    meta: {
      hideInBreadcrumb: true,
      title: 'Root',
    },
    name: 'Root',
    path: '/',
    redirect: preferences.app.defaultHomePath,
    children: [
      /**
       * 概览（登录后默认落地页）
       * 后端 GoAdmin 种子菜单无 dashboard，由前端静态路由保留；
       * 必须放在 Root 的 children 中，才会被 BasicLayout 包裹
       * （否则页面没有侧边菜单/页头/标签页）
       */
      {
        meta: {
          icon: 'lucide:layout-dashboard',
          order: -1,
          title: $t('page.dashboard.title'),
        },
        name: 'Dashboard',
        path: '/dashboard',
        redirect: '/dashboard/workspace',
        children: [
          {
            name: 'Workspace',
            path: '/dashboard/workspace',
            component: () => import('#/views/dashboard/workspace/index.vue'),
            meta: {
              affixTab: true,
              icon: 'carbon:workspace',
              title: $t('page.dashboard.workspace'),
            },
          },
          {
            name: 'Analytics',
            path: '/dashboard/analytics',
            component: () =>
              import('#/views/dashboard/analytics/index.vue'),
            meta: {
              icon: 'lucide:area-chart',
              title: $t('page.dashboard.analytics'),
            },
          },
        ],
      },
      {
        path: '/dev-tools/build/designer',
        name: 'InfraFormDesigner',
        component: () =>
          import('#/views/dev-tools/build/designer/index.vue'),
        meta: {
          activeMenu: '/dev-tools/build',
          hideInMenu: true,
          title: '表单设计',
        },
      },
    ],
  },
  {
    component: AuthPageLayout,
    meta: {
      hideInTab: true,
      title: 'Authentication',
    },
    name: 'Authentication',
    path: '/auth',
    redirect: LOGIN_PATH,
    children: [
      {
        name: 'Login',
        path: 'login',
        component: () => import('#/views/_core/authentication/login.vue'),
        meta: {
          title: $t('page.auth.login'),
        },
      },
      {
        name: 'CodeLogin',
        path: 'code-login',
        component: () => import('#/views/_core/authentication/code-login.vue'),
        meta: {
          title: $t('page.auth.codeLogin'),
        },
      },
      {
        name: 'QrCodeLogin',
        path: 'qrcode-login',
        component: () =>
          import('#/views/_core/authentication/qrcode-login.vue'),
        meta: {
          title: $t('page.auth.qrcodeLogin'),
        },
      },
      {
        name: 'ForgetPassword',
        path: 'forget-password',
        component: () =>
          import('#/views/_core/authentication/forget-password.vue'),
        meta: {
          title: $t('page.auth.forgetPassword'),
        },
      },
      {
        name: 'Register',
        path: 'register',
        component: () => import('#/views/_core/authentication/register.vue'),
        meta: {
          title: $t('page.auth.register'),
        },
      },
    ],
  },
  {
    name: 'Profile',
    path: '/profile',
    component: () => import('#/views/_core/profile/index.vue'),
    meta: {
      icon: 'lucide:user',
      hideInMenu: true,
      title: $t('page.auth.profile'),
    },
  },
];

export { coreRoutes, fallbackNotFoundRoute };
