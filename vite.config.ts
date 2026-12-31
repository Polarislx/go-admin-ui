import { defineConfig } from '@vben/vite-config';

export default defineConfig(async () => {
  return {
    application: {},
    vite: {
      build: {
        license: { fileName: 'THIRD-PARTY-LICENSES.txt' },
      },
      server: {
        proxy: {
          '/admin': {
            changeOrigin: true,
            // /admin 同时是前端动态路由前缀，页面导航交给 SPA，API 请求才代理到后端。
            bypass(req) {
              if (req.headers.accept?.includes('text/html')) {
                return '/index.html';
              }
            },
            // 开发代理原样转发后端真实 API 路径，不做 rewrite。
            target: 'http://localhost:8000',
            ws: true,
          },
        },
      },
    },
  };
});
