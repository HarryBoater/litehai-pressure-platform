# 力特海网站与客户服务平台

为苏州力特海增压科技有限公司制作的现代化网站，包含推广官网、客户门户和内容管理后台。业务资料整理自用户指定的旧站，全部应用代码重新构建。

## 本地入口

- 官网为 [http://localhost:3000](http://localhost:3000)
- 客户门户为 [http://localhost:3000/portal](http://localhost:3000/portal)
- 管理后台为 [http://localhost:3000/admin](http://localhost:3000/admin)
- 初始本地管理员邮箱为 `admin@litehai.local`，随机密码保存在 `.local/admin-credentials.txt`，该文件已加入忽略规则
- 管理员可通过 `/portal/profile` 修改密码，修改后其他会话失效

## 技术与功能

采用 Next.js 16、React 19、TypeScript、Tailwind CSS 4、Prisma 6、SQLite、Zod 和 Sharp。使用 Node.js 服务端渲染、Server Actions 和数据库持久化。图片转换为 WebP，字体使用本地系统字体。

| 模块 | 已实现能力 |
| --- | --- |
| 推广官网 | 首页、产品分类与搜索、分页、产品详情、行业应用、技术资讯、公司介绍、联系方式 |
| 咨询 | 访客与注册客户提交工况需求、生成咨询编号、数据库保存 |
| 注册与账户 | 注册、登录、退出、资料维护、修改密码、停用账户立即失效 |
| 客户门户 | 查看本账户咨询、处理进度、双向沟通记录 |
| 管理后台 | 运营概览、咨询受理与回复、状态更新、咨询 CSV 导出、客户账户管理 |
| 内容管理 | 产品、文章、行业方案、公司页面的新增、编辑、草稿、发布、下架、推荐排序 |
| 站点维护 | 分类、参数表、SEO 字段、图片上传、首页文案、公司介绍与联系方式 |
| 搜索基础 | 元数据、规范网址、结构化数据、动态站点地图、旧网址 301 映射 |

数据库中有 71 条原站产品记录，其中 70 条公开、1 条因型号冲突保留草稿。另有 14 篇文章、4 个行业应用页面、10 个可维护分类。无公开产品的分类默认隐藏。

## 开发与验证

需要 Node.js 22 LTS 和 npm。

### 同时启动完整业务版与静态展示版

完整业务版位于项目根目录，静态展示版位于 `static-site/`。可以分别在两个 PowerShell 终端中启动。

在第一个终端启动完整业务版。

```powershell
cd D:\szlth
npm run dev
```

访问 `http://localhost:3000`。首次运行时，先按下面的初始化步骤准备 `.env` 和本地数据库。

在第二个终端启动静态展示版。

```powershell
cd D:\szlth\static-site
npm run preview
```

访问 `http://localhost:4173`。如果静态页面或公开内容有更新，先在静态版目录运行 `npm run build`，再运行 `npm run preview`。

```powershell
npm ci
Copy-Item .env.example .env
npm run setup
npm run dev
```

已有 `.env` 或数据库时请保留现有文件。初始化脚本采用 upsert，仅补充缺失记录，不覆盖后台已编辑的内容。

```powershell
npm run typecheck
npm run test
npm run build
npm run start
```

本机网站运行时可执行 `npm run test:smoke`。脚本检查全部站点地图页面、元数据、权限、导出、草稿、站点地图更新、旧网址重定向。测试创建带独立随机标识的临时记录并自动清理，请仅在本地或隔离测试环境执行。

## 数据与项目结构

```text
src/app              官网、客户门户、后台与服务接口
src/components       展示组件、表单与管理界面
src/lib              数据访问、认证、校验与业务操作
prisma               数据模型、迁移、初始化与本地数据库
data/legacy-content.json  旧站内容快照
data/legacy          旧网页原始快照，仅作核对依据
data/uploads         后台上传图片，运行时写入
public/images/legacy 已迁移并转换的产品图片
scripts              导入、密码重置与验收脚本
tests                输入校验与路由工具测试
docs                 设计、内容迁移、部署与验收说明
```

`npm run import:legacy` 会重新读取原站并覆盖本地原始内容快照，不会直接改写网站数据库。当前已整理好的快照可以离线完成初始化。重新导入前应备份快照并核对差异。

## 正式运营边界

- 当前运行于本机，尚未部署到公网，未修改旧站及其域名
- SQLite 面向单实例、持久磁盘的 Node.js 服务，不能直接放在无持久磁盘的函数环境
- 暂未接入邮件、短信、邮箱验证或自动密码找回，回复保存在门户内。密码恢复提供运维脚本，需人工核验身份
- 联系方式、备案、历史参数、现行标准及隐私政策需由企业在正式上线前审核
- 使用了旧站产品实物图，部分清晰度有限。品牌图形为本次重绘的临时视觉方案
- 订单、支付、合同、库存、设备遥控等不在本次实现范围

详见 `docs/DEPLOYMENT.md`、`docs/CONTENT-MIGRATION.md`、`docs/SITE-PLAN.md` 和 `docs/QA.md`。
