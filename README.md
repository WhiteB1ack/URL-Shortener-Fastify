# URL Shortener Fullstack (极简短链接生成与统计服务)

基于 **Fastify 5 + TypeBox + Prisma + PostgreSQL + Vue 3** 构建的轻量级全栈短链接应用。支持随机与自定义短码生成、302 重定向跳转、访问量统计与点击明细日志记录，内置 Swagger OpenAPI 文档。

## ✨ 核心特性

- **短链生成**：支持自动生成 6 位随机短码（`nanoid`），也支持 4~12 位自定义短码及系统保留字拦截。
- **模块化与类型安全**：后端按 `route / schema / service` 分层，基于 `@sinclair/typebox` 实现运行时参数校验与 TypeScript 静态类型推导；数据库层通过唯一索引与 `P2002` 异常捕获防止并发冲突。
- **302 跳转与访问明细**：重定向时不阻塞响应，异步累加点击次数并写入 `ClickLog` 明细表（记录 `referer`、`userAgent`、`ip` 与访问时间），支持级联删除与时间联合索引查询。
- **自动接口文档**：集成 `@fastify/swagger` 与 `@fastify/swagger-ui`，启动后可直接访问 `/docs` 在线调试接口。
- **轻量前端工作台**：采用极简暗色主题单页设计，支持表单预校验、短链列表与点击明细查看及本地历史记录管理。

## 🛠️ 技术栈

- **后端 (`backend/`)**：Node.js, TypeScript, Fastify 5, `@fastify/type-provider-typebox`, `@fastify/sensible`, `@fastify/cors`, `@fastify/swagger`, Prisma 6 (PostgreSQL)
- **前端 (`frontend/`)**：Vue 3, TypeScript, Vite, Vue Router, Axios

## 📁 目录结构

```text
url-shortener-fullstack/
├── backend/                          # Fastify 后端服务
│   ├── prisma/                       # Prisma Schema 与数据库迁移记录
│   └── src/
│       ├── modules/
│       │   └── shortener/            # 短链核心模块
│       │       ├── shortener.route.ts    # 路由定义与 Schema 绑定
│       │       ├── shortener.schema.ts   # TypeBox 请求/响应校验
│       │       └── shortener.service.ts  # 业务逻辑与数据库交互
│       ├── plugins/                  # Fastify 插件封装 (prisma / redis)
│       ├── app.ts                    # Fastify 实例与插件组装
│       └── server.ts                 # HTTP 服务启动入口
└── frontend/                         # Vue 3 前端界面
    └── src/
        ├── api/                      # Axios 接口封装
        ├── components/               # 表单、统计面板与历史记录组件
        ├── composables/              # localStorage 历史记录状态管理
        ├── types/                    # 前后端对齐的 TS 类型定义
        ├── utils/                    # URL 与短码格式校验工具
        └── App.vue                   # 主交互面板
```

## 🚀 快速启动

### 1. 环境准备

- Node.js >= 20
- PostgreSQL >= 15

### 2. 启动后端服务

```bash
cd backend
npm install
```

在 `backend/` 目录下创建 `.env` 文件：

```env
PORT=3000
BASE_URL="http://localhost:3000"
DATABASE_URL="postgresql://postgres:your_password@localhost:5432/shorturl"
```

初始化数据库表结构并启动服务：

```bash
# 执行数据库迁移并生成 Prisma Client
npx prisma migrate dev

# 启动开发服务器（默认监听 http://localhost:3000）
npm run dev
```

启动后可访问 `http://localhost:3000/docs` 查看 Swagger 在线接口文档。

### 3. 启动前端应用

新开一个终端窗口：

```bash
cd frontend
npm install

# 启动 Vite 开发服务器（默认监听 http://localhost:5173）
npm run dev
```

## 📡 API 接口一览

| 方法 | 路径 | 说明 | 请求体 / 返回说明 |
| :--- | :--- | :--- | :--- |
| `POST` | `/shorten` | 创建短链接 | `{ "url": "https://fastify.dev", "customCode": "fastify" }` |
| `GET` | `/:code` | 短链 302 重定向跳转 | 路径参数 `code`（4~12 位），异步记录点击与访问日志 |
| `GET` | `/stats` | 获取短链列表 | 返回 `{ "list": [...] }` |
| `GET` | `/stats/:code` | 查询单条短链详情与明细 | 返回原始链接、点击数、创建时间及最近 50 条 `logs` |
| `GET` | `/ping` | 服务健康检测 | 返回 `{ "message": "pong" }` |
| `GET` | `/docs` | Swagger UI 接口文档 | 在线交互式 OpenAPI 文档 |

## 🗺️ 后续升级计划

- [ ] 接入 Redis 实现热点短链 Cache-Aside 缓存与空值防穿透
- [ ] 接入 `@fastify/rate-limit` 对创建接口做 IP 防刷限流
- [ ] 支持短链有效期（`expiresAt`）与过期返回 `410 Gone`
- [ ] 补齐基于 `app.inject()` 的自动化集成测试
