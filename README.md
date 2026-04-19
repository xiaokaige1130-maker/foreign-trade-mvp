# 外贸商务后台 MVP

一个可本地运行的中文外贸业务后台，基于 Next.js App Router、TypeScript、Tailwind CSS、PostgreSQL 与 Prisma 构建。

## 核心能力

- 首页总览：查看客户、产品、报价、逾期任务、近期跟进与内容动态。
- 客户管理：支持客户增删改查、标签、搜索筛选、跟进状态与沟通记录。
- 跟进记录：支持记录沟通摘要、下次跟进时间，并自动生成提醒任务。
- 产品中心：维护可报价的产品资料，包括规格、MOQ、价格、包装和交期。
- 报价中心：基于客户与产品快速生成：
  - 简短沟通文案
  - 邮件报价正文
  - 可打印正式报价页（支持浏览器导出 PDF）
- 任务提醒：统一管理客户跟进、报价推进与其他待办。
- 内容发布中心：自动生成 Facebook / Instagram / X 三平台营销文案。
- AI 助理：保留可插拔 AiProvider 抽象，支持真实 OpenAI / 兼容 API 与模拟回退。
- 预留 Facebook / Instagram / X 发布接口，便于后续接入真实平台。

## 技术栈

- Next.js 16 App Router
- React 19
- Tailwind CSS 4
- Prisma ORM
- PostgreSQL
- TypeScript

## 项目结构

- `src/app`：页面、路由与 Server Actions
- `src/components`：通用 UI 与业务组件
- `src/lib`：数据库访问、工具函数、常量与 AI Provider 抽象
- `prisma/schema.prisma`：数据库结构定义
- `prisma/seed.js`：演示数据脚本

## 数据模型

当前包含以下模型：

- `users`
- `customers`
- `customer_followups`
- `products`
- `quotations`
- `quotation_items`
- `content_posts`
- `tasks`

## 本地运行

1. 准备 PostgreSQL 数据库，例如：
   - 数据库名：`foreign_trade_mvp`

2. 复制环境变量模板：

```bash
cp .env.example .env
```

3. 编辑 `.env`，至少配置数据库连接串。

4. 安装依赖：

```bash
npm install
```

5. 生成 Prisma Client：

```bash
npm run prisma:generate
```

6. 推送数据库结构：

```bash
npm run db:push
```

7. 导入演示数据：

```bash
npm run db:seed
```

8. 启动开发环境：

```bash
npm run dev
```

9. 打开 `http://localhost:3000`

## AI Provider 配置说明

系统默认优先使用真实 OpenAI / OpenAI-compatible Chat Completions API；若未配置 `OPENAI_API_KEY`，会自动回退到本地模拟 Provider，因此不会阻塞页面渲染与构建。

支持以下环境变量：

- `OPENAI_API_KEY`：真实模型服务的访问密钥
- `OPENAI_BASE_URL`：兼容 OpenAI 协议的基础地址，默认 `https://api.openai.com/v1`
- `OPENAI_MODEL`：调用模型名称，默认 `gpt-4o-mini`

示例：

```bash
OPENAI_API_KEY="sk-xxx"
OPENAI_BASE_URL="https://api.openai.com/v1"
OPENAI_MODEL="gpt-4o-mini"
```

兼容代理或第三方平台时，只需把 `OPENAI_BASE_URL` 改为对应兼容地址，例如：

```bash
OPENAI_BASE_URL="https://your-proxy.example.com/v1"
```

说明：

- AI 助理页面会明确显示当前是“真实模式”还是“模拟模式”。
- 内容发布中心的三平台文案生成与 AI 助理共用同一套 Provider。
- 如果真实接口调用失败，当前实现会自动回退为本地模拟内容，优先保证业务流程可用。

## 验证命令

```bash
npm run prisma:generate
npm run typecheck
npm run lint
npm run build
```

## 说明

- PDF 导出通过正式报价页配合浏览器打印 / 保存 PDF 实现。
- 社媒平台 API 目前仍为预留接口，返回占位响应。
- 本项目当前通过 Next.js Server Components 与 Server Actions 直接访问 Prisma。
- AI Provider 已接入真实 OpenAI-compatible 调用逻辑，且保留原有抽象接口，后续可继续扩展更多 Provider。

## 演示数据

种子脚本会创建：

- 1 个中文管理员账号示例（张经理）
- 3 个中文客户样例，覆盖重点客户、跨境电商客户、出口代理客户
- 3 个中文产品样例，贴合厨房小家电与家居收纳外贸场景
- 3 条中文客户跟进记录，涵盖微信、邮件、电话沟通
- 1 份中文示例报价单与多条报价明细
- 1 条中文内容发布样例，包含 Facebook / Instagram / X 三平台中文文案
- 4 条中文任务数据，覆盖跟进、报价推进与内容排期

## 后续可优化方向

- 增加登录认证与角色权限
- 将客户等级、状态文案进一步映射为中文展示
- 为 AI 请求增加更细的错误提示与调用日志
- 增加 CSV 导入导出与报价单版式增强
- 补充真实社媒发布接口
