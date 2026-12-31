import { defineOverridesPreferences } from '@vben/preferences';

/**
 * @description 项目配置文件
 * 只需要覆盖项目中的一部分配置，不需要的配置不用覆盖，会自动使用默认配置
 * !!! 更改配置后请清空缓存，否则可能不生效
 */
export const overridesPreferences = defineOverridesPreferences({
  // overrides
  app: {
    // GoAdmin 双 Token 认证：启用 refreshToken 自动刷新（单 flight）
    enableRefreshToken: true,
    name: import.meta.env.VITE_APP_TITLE,
    // GoAdmin：动态菜单由后端下发（menu/list-role），accessMode 切换为 backend
    accessMode: 'backend',
    // 登录后默认落地页：对齐旧前端工作台（dashboard 在 coreRoutes 静态注册，后端种子菜单无此项）
    defaultHomePath: '/dashboard/workspace',
  },
  theme: {
    // 主题跟随系统（框架默认为 dark 深色）
    mode: 'auto',
  },
});
