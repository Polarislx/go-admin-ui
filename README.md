# Go Admin UI

**基于 Vue 3、TypeScript、Vite 和 antdv-next 的管理后台**

[仓库地址](#仓库地址) · [效果演示](#效果演示) · [快速开始](#快速开始) · [内置功能](#内置功能) · [技术栈](#技术栈) · [环境配置](#环境配置) · [接口与权限](#接口与权限) · [二次开发](#二次开发) · [生产部署](#生产部署)

## 仓库地址

| 项目 | Gitee | GitHub |
| --- | --- | --- |
| 后端 | [https://gitee.com/polaris_dev/go-admin.git](https://gitee.com/polaris_dev/go-admin) | [https://github.com/Polarislx/go-admin.git](https://github.com/Polarislx/go-admin) |
| **前端（本仓库）** | [https://gitee.com/polaris_dev/go-admin-ui.git](https://gitee.com/polaris_dev/go-admin-ui) | [https://github.com/Polarislx/go-admin-ui.git](https://github.com/Polarislx/go-admin-ui) |

## 平台简介

Go Admin UI 是 [Go Admin](https://github.com/Polarislx/go-admin) 的配套管理端。用户登录后，系统按角色加载菜单和按钮权限。管理员可以维护组织、分配角色、查看日志和管理定时任务，开发者可以从数据库表生成页面、设计表单并调试接口。

项目基于 [Vue Vben Admin 5.7.0](https://github.com/vbenjs/vue-vben-admin/tree/v5.7.0) 的 `web-antdv-next` 应用整理。仓库包含页面、组件、工作区依赖和构建工具，安装时请在仓库根目录执行 pnpm 命令。

## 新手必读

- **先启动后端**。默认开发配置关闭 Mock，验证码、登录和菜单均来自 Go 服务。先确认 [后端就绪检查](http://localhost:8000/ready) 通过。
- 第一次联调时，从登录页进入 **系统管理 → 用户管理**。如果验证码或用户列表加载失败，可按[常见问题](#常见问题)逐项检查请求。
- 对外部署前，请更换初始密码并检查新增用户的预填值。前端环境变量会进入浏览器，Mock 示例账号和签名值仅供本地演示。

## 内置功能

### 系统管理

| 功能 | 说明 | 页面源码 |
| --- | --- | --- |
| 工作台 | 工作台、分析页与示例图表 | [工作台](./src/views/dashboard/workspace) · [分析页](./src/views/dashboard/analytics) |
| 账号与个人中心 | 验证码登录、资料维护、密码修改与偏好设置 | [登录](./src/views/_core/authentication/login.vue) · [个人中心](./src/views/_core/profile) |
| 组织管理 | 按部门查询用户，维护用户、部门和岗位 | [用户](./src/views/admin/sys-user) · [部门](./src/views/admin/sys-dept) · [岗位](./src/views/admin/sys-post) |
| 角色与权限 | 分配菜单和按钮权限，管理路由与接口关联 | [角色](./src/views/admin/sys-role) · [菜单](./src/views/admin/sys-menu) · [接口](./src/views/admin/sys-api) |
| 字典与日志 | 字典数据维护、登录记录与操作追踪 | [字典](./src/views/admin/dict) · [登录日志](./src/views/admin/sys-login-log) · [操作日志](./src/views/admin/sys-oper-log) |
| 邮件管理 | 维护邮箱账号与模板，查看发送记录 | [账号](./src/views/admin/mail/account) · [模板](./src/views/admin/mail/template) · [记录](./src/views/admin/mail/log) |

### 基础设施与开发工具

| 功能 | 说明 | 页面源码 |
| --- | --- | --- |
| 代码生成 | 导入业务表、配置查询与表单字段、同步表结构、预览和下载前后端代码 | [代码生成](./src/views/dev-tools/gen) |
| 表单设计 | 拖放控件、编辑属性、预览并保存表单配置 | [表单构建](./src/views/dev-tools/build) · [设计器](./src/views/dev-tools/build/designer) |
| 接口调试 | 查看接口定义、发送请求并检查响应 | [系统接口](./src/views/dev-tools/swagger) |
| 任务与监控 | 管理定时任务的启停，查看服务器运行状态 | [定时任务](./src/views/admin/sys-job) · [服务器监控](./src/views/admin/monitor) |

## 效果演示

以下截图来自连接 [Go Admin 后端](https://github.com/Polarislx/go-admin) 的管理端。工作台和分析页使用内置示例数据。点击图片可查看原图。

### 数据概览与登录

| 流量趋势 · 浅色 | 月访问量 · 深色 |
| :---: | :---: |
| [![分析页的流量趋势、访问数量和访问来源](./docs/screenshots/analytics-light.png)](./docs/screenshots/analytics-light.png) | [![深色主题下按月份展示访问量](./docs/screenshots/analytics-dark.png)](./docs/screenshots/analytics-dark.png) |

| 验证码登录 | 工作台 |
| :---: | :---: |
| [![管理端登录页与图形验证码](./docs/screenshots/login.png)](./docs/screenshots/login.png) | [![工作台的项目、快捷导航、动态和待办事项](./docs/screenshots/workspace.png)](./docs/screenshots/workspace.png) |

### 系统管理

| 菜单管理 | 角色授权 |
| :---: | :---: |
| [![系统菜单、组件路径和按钮权限标识](./docs/screenshots/menus.png)](./docs/screenshots/menus.png) | [![系统管理员的菜单和按钮权限树](./docs/screenshots/role-permissions.png)](./docs/screenshots/role-permissions.png) |

| 字典管理 | 接口管理 |
| :---: | :---: |
| [![操作类型字典与对应的字典数据](./docs/screenshots/dictionaries.png)](./docs/screenshots/dictionaries.png) | [![接口名称、请求方式和路由列表](./docs/screenshots/api-registry.png)](./docs/screenshots/api-registry.png) |

### 开发工具

代码生成器可从 MySQL 选择业务表。表单设计器以会议预约为例，展示从配置字段到预览填写效果的过程。

| 代码生成 · 选择数据表 | 系统接口 · 查询用户 API |
| :---: | :---: |
| [![代码生成器中可导入的 MySQL 表与注释](./docs/screenshots/codegen.png)](./docs/screenshots/codegen.png) | [![按路径筛选的用户接口、请求方式与说明](./docs/screenshots/api-explorer.png)](./docs/screenshots/api-explorer.png) |

| 表单设计 | 表单预览 |
| :---: | :---: |
| [![在表单设计器中配置会议预约字段](./docs/screenshots/form-designer.png)](./docs/screenshots/form-designer.png) | [![会议预约表单的填写效果](./docs/screenshots/form-preview.png)](./docs/screenshots/form-preview.png) |

[前往快速开始](#快速开始)

## 技术栈

| 技术 | 版本 | 用途 |
| --- | --- | --- |
| [Vue](https://vuejs.org/) | 3.5.34 | 页面和组件 |
| [TypeScript](https://www.typescriptlang.org/) | 6.0.3 | 类型检查 |
| [Vite](https://vite.dev/) | 8.0.13 | 开发服务器、请求代理和生产构建 |
| [Vue Router](https://router.vuejs.org/) | 5.0.7 | 路由与导航守卫 |
| [Pinia](https://pinia.vuejs.org/) | 3.0.4 | 用户信息、访问状态和偏好设置 |
| antdv-next | 1.3.0 | 表单、弹窗等界面组件 |
| FormCreate | 3.4.0 / 3.3.1 | 表单设计器与 antdv-next 适配器 |
| TinyMCE | 7.9.1 | 富文本编辑，请阅读[分发许可](#致谢与许可) |

## 快速开始

### 1. 准备后端和工具链

默认开发配置关闭了 Mock。登录、验证码和业务页面使用真实 API。请先按照 [后端快速开始](https://gitee.com/polaris_dev/go-admin#快速开始) 初始化 MySQL、配置缓存并启动 Go 服务。打开 [http://localhost:8000/ready](http://localhost:8000/ready)，确认 `database` 和 `cache` 检查均通过。

建议使用 **Node.js 24.11.0 或更新的 24.x 版本**，也可使用 22.18.0 及以上的 22.x 版本。包管理器使用 [package.json](./package.json) 指定的 **pnpm 10.33.4**。如果尚未安装 pnpm，可执行 `npm install -g pnpm@10.33.4`。使用 Corepack 时，可在项目目录执行 `corepack enable`，让它按 `packageManager` 选择版本。

选择一个平台克隆仓库。

```bash
# Gitee
git clone https://gitee.com/polaris_dev/go-admin-ui.git

# 或使用 GitHub
# git clone https://github.com/Polarislx/go-admin-ui.git

cd go-admin-ui
node -v
pnpm -v
```

### 2. 安装并启动

```bash
pnpm install --frozen-lockfile
pnpm dev
```

从仓库根目录安装依赖。安装后的 `postinstall` 会为工作区内部包执行 `stub` 脚本。请保留 [packages](./packages)、[internal](./internal) 和 [patches](./patches)，其中包含本地依赖和组件补丁。

打开 [本地管理后台](http://localhost:5999/)。如果使用初始化演示库，保留开发版登录页预填的信息，输入当前验证码即可登录。使用其他环境时请填写自己的账号。生产构建的登录表单默认留空。

### 3. 验证前后端联调

登录后默认进入 `/dashboard/workspace`。打开 **系统管理 → 用户管理**，在浏览器开发者工具的 Network 面板检查下面几项。

| 操作 | 浏览器请求 | 预期结果 |
| --- | --- | --- |
| 打开登录页 | `GET /admin/system/auth/captcha` | 返回图片 `data` 和验证码 `id` |
| 提交登录 | `POST /admin/system/auth/login` | 返回访问令牌及刷新令牌 |
| 加载身份与菜单 | `GET /admin/system/auth/get-info`、`GET /admin/system/menu/list-role` | 获得权限码和当前角色的菜单树 |
| 查看用户列表 | `GET /admin/system/user/page` | 表格显示用户数据，分页总数来自 `data.count` |

## 环境配置

### 修改开发端口或后端地址

默认请求链路如下。Vite 将 API 请求原样转给后端，保留 `/admin` 前缀。

```text
业务代码          /system/user/page
请求客户端        /admin/system/user/page
浏览器请求        http://localhost:5999/admin/system/user/page
Vite 转发         http://localhost:8000/admin/system/user/page
```

- **修改前端端口**。在仓库根目录新建 `.env.development.local`，写入 `VITE_PORT=6000` 后重启 `pnpm dev`。
- **修改后端主机或端口**。修改 [vite.config.ts](./vite.config.ts) 中 `server.proxy['/admin'].target`，例如 `http://127.0.0.1:9000`。保留 `VITE_GLOB_API_URL=/admin`。
- **页面刷新**。开发环境中，页面路由和 API 都可能以 `/admin` 开头。代理的 `bypass` 会把接受 `text/html` 的页面导航交回 `index.html`。检查接口请使用 Network 面板或 `curl`，直接在地址栏打开代理地址可能看到前端页面。

### 配置文件

| 文件 | 关键配置 | 说明 |
| --- | --- | --- |
| [.env](./.env) | `VITE_APP_TITLE`、`VITE_APP_NAMESPACE` | 应用名称与本地缓存命名空间 |
| [.env.development](./.env.development) | `VITE_PORT=5999`、`VITE_NITRO_MOCK=false` | 开发端口与 Mock 开关 |
| [.env.production](./.env.production) | `VITE_BASE=/`、`VITE_ROUTER_HISTORY=hash`、`VITE_ARCHIVER=true` | 部署路径、路由模式和 ZIP 打包 |
| [.env.analyze](./.env.analyze) | `VITE_VISUALIZER=true` | 构建产物体积分析 |
| [src/preferences.ts](./src/preferences.ts) | `accessMode`、`defaultHomePath`、`enableRefreshToken` | 后端菜单模式、默认首页、令牌刷新 |

开发和生产环境的 `VITE_GLOB_API_URL` 均默认为 `/admin`。本机覆盖配置可放在 `.env.development.local` 或 `.env.production.local`。`VITE_APP_STORE_SECURE_KEY` 用于浏览器本地持久化，不能用来保管服务端密钥。

## 接口与权限

### 业务请求

[请求客户端](./src/api/request.ts) 统一设置基础路径、语言和 `Authorization: Bearer <accessToken>`，并处理响应和错误提示。业务接口路径从 `/system`、`/infra`、`/monitor` 或 `/tool` 等模块开始，避免重复拼接 `/admin`。

以 [用户接口](./src/api/system/user/index.ts) 为例，页面直接使用封装后的返回数据。

```ts
import { getUserPageApi } from '#/api/system/user';

const { list, count } = await getUserPageApi({
  pageIndex: 1,
  pageSize: 10,
});
```

- 普通业务响应以 `code === 200` 表示成功。`requestClient` 默认返回 `data`，错误提示读取 `msg`。需要完整响应体时可设置 `responseReturn: 'body'`，例如验证码的 `id` 在顶层。
- 分页使用 [PageQuery 和 PageResult](./src/api/types.ts)。`Id` 定义为字符串，长整型 ID 应保留原值，避免转换成 JavaScript `number` 后丢失精度。
- [认证接口](./src/api/core/auth.ts) 使用双令牌。会话失效时，请求客户端合并并发刷新并更新两个令牌。刷新失败后要求重新登录。登录时账号、密码或验证码错误走业务错误提示。

### 动态菜单与按钮

[认证 Store](./src/store/auth.ts) 将 `get-info` 返回的 `permissions` 写入 `accessCodes`。[路由守卫](./src/router/guard.ts) 通过 [菜单转换](./src/api/core/menu.ts) 和 [组件映射](./src/router/access.ts) 生成可访问的路由。概览页由 [静态路由](./src/router/routes/core.ts) 提供。

以用户管理为例，菜单路径、组件路径和接口路径各有用途。

| 配置 | 示例 | 对应位置 |
| --- | --- | --- |
| 菜单路由 `path` | `/admin/sys-user` | 用户在浏览器打开的页面 |
| 菜单组件 `component` | `/admin/sys-user/index` | [src/views/admin/sys-user/index.vue](./src/views/admin/sys-user/index.vue) |
| 新增按钮权限码 | `admin:sysUser:add` | `v-access:code` 指令 |
| 后端接口 | `POST /admin/system/user/create` | 后端按角色和接口策略鉴权 |

```vue
<Button v-access:code="['admin:sysUser:add']" type="primary" @click="handleAdd">
  新增
</Button>
```

按钮指令控制页面显示。新增功能时还要在后端登记接口、关联菜单并授权给角色。建议用普通角色验证可见菜单、可用按钮和实际接口权限。

## 二次开发

### 目录与入口

| 路径 | 用途 |
| --- | --- |
| [src/main.ts](./src/main.ts) · [src/bootstrap.ts](./src/bootstrap.ts) | 初始化偏好设置、注册组件和插件、挂载应用 |
| [src/api](./src/api) | `core` 认证与菜单、`system` 系统管理、`infra` 基础设施、`development-tools` 接口调试 |
| [src/router](./src/router) · [src/store](./src/store) | 路由定义、访问守卫和登录状态 |
| [src/views](./src/views) | 按业务模块组织的页面 |
| [src/adapter](./src/adapter) · [src/components](./src/components) | 表单、VxeTable 适配器和公共组件 |
| [src/layouts](./src/layouts) · [src/locales](./src/locales) | 布局和多语言资源 |
| [packages](./packages) · [internal](./internal) | Vben 工作区包、Vite 插件、TypeScript 和样式配置 |
| [pnpm-workspace.yaml](./pnpm-workspace.yaml) | 工作区范围、依赖版本及补丁声明 |

### 新增一个列表页

1. **定义请求和类型**。参考 [用户 API](./src/api/system/user/index.ts)，在 `src/api/` 对应模块中定义查询参数、数据类型和增删改查方法。
2. **配置查询和表格**。参考 [data.ts](./src/views/admin/sys-user/data.ts)，将查询表单、表格列和选项移到独立文件。
3. **实现页面和弹窗**。参考 [index.vue](./src/views/admin/sys-user/index.vue) 接入 `useVbenVxeGrid`。将新增和编辑逻辑集中到一个表单组件中，保存成功后刷新列表，具体写法见 [UserForm.vue](./src/views/admin/sys-user/components/UserForm.vue)。
4. **配置菜单与权限**。在后端填入组件相对 `src/views` 的路径，省略 `.vue`，保证文件名大小写一致。配置按钮权限码和角色授权，重新登录验证。

### 使用代码生成与表单设计

- **开发工具 → 代码生成**。导入当前数据库的表，配置列表、查询和表单字段。对树形或主子表补齐关联信息。表结构变化后使用同步功能查看差异，再预览和下载 ZIP。前端代码合入本仓库，Go 文件和菜单 SQL 交由 [后端项目](https://gitee.com/polaris_dev/go-admin#二次开发) 处理。生成操作不会直接修改本地源码。
- **开发工具 → 表单构建**。在 [设计器](./src/views/dev-tools/build/designer/index.vue) 中编排组件、配置属性并预览，表单配置通过 `/admin/infra/form-designer` 保存。
- **开发工具 → 系统接口**。通过 [调试页](./src/views/dev-tools/swagger/index.vue) 查看接口定义和响应。请求会发到当前配置的后端，执行写操作前请确认使用的是测试环境。

## 生产部署

### 验证并打包

```bash
pnpm typecheck
pnpm build
```

默认生成 `dist/` 和 `dist.zip`。部署时将 `dist/` **内的全部文件**放入静态站点目录，包括 `index.html`、`_app.config.js` 和许可文件。向用户分发前端时请同时提供对应版本的完整源码，详见[致谢与许可](#致谢与许可)。可用 `pnpm preview` 在本机预览已构建的页面，或用 `pnpm build:analyze` 分析包体积。

默认采用 Hash 路由，例如 `/#/admin/sys-user`。浏览器只将 `#` 前面的路径发给静态服务器，生产环境可以把 `/admin/` 直接转给 Go 服务。

### Nginx 同源部署

以下示例假设站点位于域名根路径，静态文件目录为 `/var/www/go-admin-ui/dist`，Go 服务监听 `127.0.0.1:8000`。对外提供服务时请配置 HTTPS。

```nginx
server {
    listen 80;
    server_name example.com;

    root /var/www/go-admin-ui/dist;
    index index.html;

    location = /_app.config.js {
        add_header Cache-Control "no-cache";
        try_files $uri =404;
    }

    location /admin/ {
        proxy_pass http://127.0.0.1:8000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    # 使用后端本地上传功能时，转发头像等文件请求
    location /static/uploadfile/ {
        proxy_pass http://127.0.0.1:8000;
    }

    location / {
        try_files $uri $uri/ /index.html;
    }
}
```

- `proxy_pass` 上游地址末尾不加 `/`，这样才能保留 `/admin/`。Vite 开发代理不会随静态文件部署。
- 生产请求地址从 [构建插件](./internal/vite-config/src/plugins/extra-app-config.ts) 生成的 `_app.config.js` 读取。修改 `.env.production` 后请重新构建。若在部署时替换运行时配置，请保留原文件结构，并更新缓存。
- 部署到子目录时，将 `VITE_BASE` 设为对应路径（例如 `/console/`），重新构建并调整静态文件映射。若改用 History 路由，请为页面和 API 规划可区分的路径，避免刷新 `/admin/` 下的页面时进入后端。
- 部署后打开登录页，确认 `_app.config.js` 和验证码请求均成功，再登录并刷新用户管理页面。

## 常见问题

| 现象 | 排查方法 |
| --- | --- |
| 安装失败或无法解析 `@vben/*` | 确认 Node.js 与 pnpm 版本，从仓库根目录安装，检查工作区目录和 `postinstall` 是否完整执行 |
| 验证码加载失败 | 先访问后端 [就绪检查](http://localhost:8000/ready)，再核对 Vite 代理目标。后端只监听 IPv4 时可将 `localhost` 换为 `127.0.0.1` |
| 登录后找不到菜单或按钮 | 检查 `list-role` 菜单树、`get-info` 的 `permissions` 和页面权限码，修改角色后重新登录 |
| 菜单存在但页面打不开 | 检查 `component` 是否能匹配 `src/views` 下的 Vue 文件，尤其注意 Linux 文件名大小写 |
| 头像上传成功但无法显示 | 检查文件 URL。当前开发代理只处理 `/admin`，使用本地文件时可为 `/static/uploadfile` 添加同目标代理 |
| 上线后 API 返回 404 或 HTML | 在 Network 面板检查 `_app.config.js` 和最终请求路径，确认代理保留 `/admin`，且请求未落入静态站点回退规则 |

## 参与贡献

欢迎通过 [GitHub Issues](https://github.com/Polarislx/go-admin-ui/issues) 或 [Gitee Issues](https://gitee.com/polaris_dev/go-admin-ui/issues) 反馈问题。请附上 Node.js、pnpm 和浏览器版本、复现步骤及脱敏截图。接口问题请注明后端版本，避免上传令牌或个人资料。提交合并请求前请执行类型检查和生产构建。

## 致谢与许可

感谢 [Vue Vben Admin](https://github.com/vbenjs/vue-vben-admin)、[Vue](https://vuejs.org/)、[Vite](https://vite.dev/) 和相关开源项目的维护者。

Go Admin UI 自有代码和随仓库提供的 Vben 源码沿用 [MIT 许可证](./LICENSE)。[package.json](./package.json) 中的 MIT 声明仅覆盖适用该许可的代码。第三方依赖各自保留原许可证。

[富文本组件](./src/components/form-create/components/tinymce.vue) 本地打包 TinyMCE 7.9.1，配置为 `license_key: 'gpl'`。根据 [TinyMCE 7 官方说明](https://www.tiny.cloud/docs/tinymce/7/license-key/)，该组件允许使用 GPL 第 2 版或后续版本。当前构建选择按 **GPL 第 3 版** 分发包含 TinyMCE 的组合前端。

- 向用户提供 `dist/`、`dist.zip` 或浏览器下载的 JavaScript 时，请保留构建产物内的 `LICENSE.txt`、`LICENSE-NOTICE.txt`、`GPL-3.0.txt` 和 `THIRD-PARTY-LICENSES.txt`。
- 在同一下载页面或站点提供与构建版本一致的完整对应源码和构建说明，包括修改、工作区包、依赖补丁和必要的构建脚本。请明确标出版本及源码下载地址，并按适用条款提供所需依赖源码。仅链接到持续变动的默认分支可能无法对应已分发版本。
- 若要采用不符合 GPL 分发条件的方式，请先取得适用的 [TinyMCE 商业授权](https://www.tiny.cloud/pricing/) 并按授权修改配置，或替换编辑器并重新核对依赖许可。

详见 [分发声明](./public/LICENSE-NOTICE.txt) 与 [GPLv3 全文](./public/GPL-3.0.txt)。
