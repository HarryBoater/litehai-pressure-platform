# Cloudflare 部署方案

## 结论

当前项目不能直接原封不动部署到 Cloudflare Pages。

项目目前使用以下能力：

- Next.js Node.js 服务端运行时
- Prisma SQLite 文件数据库
- 本地持久化上传目录
- Sharp 图片处理
- 客户登录、后台管理和 Server Actions

Cloudflare Pages 或 Workers 的运行模型没有可供当前 SQLite 文件长期写入的本地磁盘，也不能直接运行当前 Prisma SQLite 的 Node.js 查询引擎。把项目上传到 Pages 后，静态页面可能可以构建，注册、咨询、客户门户、后台和图片上传会失去可靠的数据持久化。

推荐先采用 **Cloudflare 作为边缘代理，Node.js 作为应用源站** 的方案。这样可以保留现有功能，之后再根据访问量决定是否迁移数据库和运行时。

## 方案 A：Cloudflare 代理现有 Node.js 源站（推荐）

### 架构

```text
访客
  ↓ HTTPS
Cloudflare DNS / CDN / WAF / DDoS 防护
  ↓ HTTPS 或 Cloudflare Tunnel
Node.js 22 + Next.js
  ├─ Prisma SQLite 持久数据库
  ├─ public/images 静态资源
  └─ UPLOAD_DIR 上传目录
```

### 适用情况

- 希望尽快上线
- 需要保留客户注册、咨询、客户门户和管理后台
- 当前访问量属于企业官网和中小规模咨询业务
- 希望继续使用 SQLite 和现有后台内容管理

### 第一步：准备应用服务器

准备一台带持久磁盘的 Linux 云服务器。服务器需要安装 Node.js 22 LTS，并为应用建立独立目录和服务账户。

```sh
git clone <你的代码仓库地址> /srv/litehai
cd /srv/litehai
npm ci
```

不要把 `.env`、`prisma/dev.db`、`.local` 和测试结果提交到公开仓库。正式环境应使用独立数据库文件和独立管理员凭据。

### 第二步：配置生产环境变量

在服务器创建生产环境配置文件。示例：

```env
NODE_ENV=production
LITEHAI_DATABASE_URL="file:/srv/litehai-data/site.db"
SITE_URL="https://www.szlth.cn"
ADMIN_EMAIL="实际管理员邮箱"
ADMIN_PASSWORD="至少12位的随机强密码"
COOKIE_SECURE="true"
SITE_INDEXABLE="false"
TRUST_PROXY="true"
UPLOAD_DIR="/srv/litehai-data/uploads"
```

验收阶段保持 `SITE_INDEXABLE=false`。确认域名、内容和权限无误后，再改为 `true`。

### 第三步：初始化数据库并构建

```sh
mkdir -p /srv/litehai-data/uploads
npm run setup
npm run build
```

如果已有本地正式数据，需要先做一致性备份，再将 SQLite 数据库和上传目录迁移到服务器。不要用空数据库重新运行 seed 后直接覆盖正式数据。

### 第四步：启动 Node.js 服务

可以使用 systemd、Docker 或进程管理器。简单的 systemd 服务示例：

```ini
[Unit]
Description=Litehai website
After=network.target

[Service]
Type=simple
User=litehai
WorkingDirectory=/srv/litehai
EnvironmentFile=/srv/litehai/.env
ExecStart=/usr/bin/npm run start
Restart=always
RestartSec=5

[Install]
WantedBy=multi-user.target
```

启动后先在服务器内部检查：

```sh
curl -I http://127.0.0.1:3000/
```

### 第五步：将域名接入 Cloudflare

1. 在 Cloudflare 添加 `szlth.cn` 域名。
2. 按 Cloudflare 提示，把域名的 Nameserver 修改到 Cloudflare。
3. 创建 `www` 和根域名记录，指向源站公网 IP，并打开橙色云代理。
4. 在 SSL/TLS 中选择 `Full (strict)`。
5. 在源站配置有效的 HTTPS 证书。可以使用 Cloudflare Origin Certificate 或 Let’s Encrypt。
6. 配置根域名和 `www` 的统一跳转策略。

不要在 Cloudflare 中同时配置多个互相冲突的根域名跳转。先确定正式地址是 `https://www.szlth.cn` 还是 `https://szlth.cn`，再把 `SITE_URL` 设置成同一个地址。

### 第六步：使用 Cloudflare Tunnel（可选）

如果不想把源站 3000 端口直接暴露到公网，可以在服务器安装 `cloudflared`，由服务器主动连接 Cloudflare Tunnel。

Tunnel 的本地服务地址指向：

```text
http://127.0.0.1:3000
```

这种方式仍然需要服务器上的 Node.js、SQLite 和上传目录，但入站防火墙规则可以更严格。Cloudflare Tunnel 不会替代数据库备份，也不会让 SQLite 自动变成分布式数据库。

### 第七步：上线前验证

在 Cloudflare 域名上依次检查：

- 首页、产品目录和产品详情
- 型号搜索和分类筛选
- 访客咨询提交
- 客户注册、登录和客户门户
- 管理员登录
- 后台产品、文章、方案和站点设置编辑
- 图片上传与图片访问
- CSV 导出权限
- 手机端导航和表单
- 旧网址跳转
- HTTPS、Secure Cookie 和安全响应头

应用部署后可以运行项目自带的回归测试。测试需要指向验收域名，并避免在生产数据库中制造测试数据。

## 方案 B：完全迁移到 Cloudflare Workers / D1 / R2

如果目标是让应用完全运行在 Cloudflare 边缘，需要进行一次架构迁移。这不是把现有项目上传到 Pages 的简单操作。

### 目标架构

```text
Cloudflare Workers + OpenNext
  ├─ D1：用户、产品、文章、咨询和会话
  ├─ R2：后台上传图片
  ├─ Workers Secrets：管理员和加密配置
  └─ CDN：静态资源与图片缓存
```

### 必须改造的部分

1. **数据库**

   将当前 SQLite 文件迁移到 Cloudflare D1。需要评估 Prisma 的 D1 适配方式，或者改用适合 Workers 的数据库访问层。当前 `LITEHAI_DATABASE_URL=file:...` 配置不能直接用于 D1。

2. **Prisma Client**

   当前 Prisma Node.js 查询引擎依赖服务器运行时。需要替换为 Cloudflare Workers 可用的适配器或 ORM 方案，并逐项验证事务、分页、关系查询和迁移脚本。

3. **图片上传**

   当前上传流程写入 `UPLOAD_DIR`。Workers 中应改为写入 R2，并通过 Worker Route 或公开 CDN URL 读取。不能依赖 `fs` 写入本地目录。

4. **Sharp 图片处理**

   当前项目使用 Sharp 进行图片验证和 WebP 处理。需要将图片处理改到构建阶段、Cloudflare Images，或使用 Workers 兼容的图片服务。不能假设 Sharp 的原生 Node.js 运行方式能在 Worker 中工作。

5. **Node.js API**

   需要检查所有 Node.js 专用 API、文件系统调用、进程环境访问、流式响应和依赖包。每个路由、Server Action 和认证流程都要在 Workers 运行时单独验证。

6. **密码与会话**

   当前使用 bcrypt 哈希和数据库会话。需要确认密码哈希库在 Workers 运行时的兼容性和 CPU 限制，并为 D1 会话查询增加索引。密码哈希算法一旦改变，必须设计已有账户的迁移流程，不能直接清空客户密码。

7. **构建和部署**

   通常需要引入 OpenNext 的 Cloudflare 适配层、`wrangler.toml`、D1 数据库绑定、R2 绑定和 Worker 环境变量。部署前必须以 Cloudflare 兼容运行时完成完整的注册、咨询、门户和后台回归测试。

### 何时选择方案 B

- 需要全球边缘部署
- 访问量已经超出单实例 Node.js 源站能力
- 团队愿意维护 D1、R2 和 Workers 运行时
- 可以接受一次数据库、上传和运行时迁移
- 已经准备好完整的备份、回滚和账户迁移方案

对于当前企业官网，建议先采用方案 A。Cloudflare 的 DNS、HTTPS、缓存、WAF 和 Tunnel 已经能解决大部分上线需求，系统的后台和客户门户也可以完整保留。

## 不建议的做法

- 直接把当前项目导入 Cloudflare Pages，然后继续使用 `file:./dev.db`
- 把 SQLite 数据库放进 `public` 目录或 Git 仓库
- 把客户上传图片放在临时运行目录
- 在没有备份的情况下切换数据库驱动
- 在还没有完成域名验收时开启搜索引擎索引
- 把 Cloudflare CDN 缓存应用的登录页、客户门户或管理后台

## 推荐上线顺序

1. 先在 Node.js 源站完成生产初始化和备份。
2. 用临时验收域名接入 Cloudflare。
3. 通过 Cloudflare 访问并完成全站功能测试。
4. 配置正式域名、HTTPS、DNS 和缓存规则。
5. 保留旧站回滚入口，确认一段时间后再切换业务入口。
6. 根据实际访问量决定是否迁移到 D1、R2 和 Workers。
