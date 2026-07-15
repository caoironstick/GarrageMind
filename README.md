# GarageMind - 微缩车库·AI智造

专为 1:64 车模收藏玩家打造的 AI Native PWA Web 应用，提供专业的收藏管理功能及强大的 AI Agent 服务。

## 🚀 功能特性

### 🏠 核心收藏管理
- **车模信息管理** - 完整的车模信息录入，包括品牌、车型、年份、比例、颜色、制造商、国家、购买价格、购买日期、购买渠道等
- **图片上传** - 支持多图片上传，可设置主图
- **标签系统** - 自定义标签分类管理
- **搜索筛选** - 支持按品牌、车型、比例、国家、成色等多维度筛选
- **收藏统计** - 仪表盘展示收藏总量、品牌分布、成色分布、价值统计等

### 🤖 AI Agent 智能服务

| Agent | 功能描述 |
|-------|----------|
| **收藏识别Agent** | 上传车模图片，AI自动识别品牌、车型、年份、颜色等信息 |
| **真车百科Agent** | 查询车模对应真车的历史背景、技术参数、历史意义与价值 |
| **收藏分析Agent** | 分析收藏结构、识别重复收藏、提供收藏建议和完整性评估 |
| **AI改装设计Agent** | 根据车模信息生成改装方案描述及AI渲染效果图 |
| **收藏规划Agent** | 根据预算和当前收藏制定收藏计划与购买建议 |
| **价值评估Agent** | 评估车模市场价值、保值趋势和投资建议 |

### 💡 特色功能
- **游客模式** - 无需注册即可体验核心功能，数据存储在本地
- **PWA支持** - 可安装为桌面应用，支持离线缓存
- **深色主题** - 专为车模收藏爱好者设计的深色车库风格界面
- **响应式设计** - 完美适配桌面端和移动端

## 🛠️ 技术栈

### 前端框架
- **Next.js 14+** - App Router 架构，服务端渲染
- **TypeScript 5.0+** - 严格类型检查
- **Tailwind CSS 3.0+** - 原子化CSS框架
- **Lucide React** - 图标库

### 后端服务
- **Supabase** - PostgreSQL 数据库 + Auth 认证 + Storage 文件存储

### AI 服务
- **Moonshot Kimi** - 大语言模型（聊天、视觉识别）
- **Agnes AI** - 免费图片生成服务

### PWA 实现
- **next-pwa** - Service Worker 和离线缓存

## 📁 项目结构

```
GarageMind/
├── database/           # 数据库Schema
│   └── schema.sql      # 表结构定义
├── public/             # 静态资源
│   ├── icons/          # PWA图标
│   ├── manifest.json   # PWA配置
│   └── sw.js           # Service Worker
├── src/
│   ├── app/            # 页面路由 (Next.js App Router)
│   │   ├── add-car/    # 添加车模
│   │   ├── ai-test/    # AI功能测试
│   │   ├── dashboard/  # 仪表盘
│   │   ├── edit-car/   # 编辑车模
│   │   ├── login/      # 登录注册
│   │   ├── profile/    # 个人资料
│   │   ├── search/     # 搜索页面
│   │   └── settings/   # 设置页面
│   ├── components/     # UI组件
│   │   ├── AuthForm.tsx     # 认证表单
│   │   ├── CarCard.tsx      # 车模卡片
│   │   ├── CarDetail.tsx    # 车模详情弹窗
│   │   ├── CarGallery.tsx   # 车模画廊
│   │   └── Layout.tsx       # 布局组件
│   ├── data/           # 数据文件
│   │   └── mockData.ts # 模拟数据（游客模式使用）
│   ├── hooks/          # 自定义Hooks
│   │   ├── useAuth.ts      # 认证Hook
│   │   └── useCollection.ts # 收藏管理Hook
│   ├── lib/            # 工具库
│   │   ├── ai.ts       # AI客户端
│   │   └── supabase.ts # Supabase客户端
│   ├── types/          # TypeScript类型定义
│   │   └── index.ts    # 核心数据类型
│   └── utils/          # 工具函数
│       └── helpers.ts  # 通用辅助函数
├── .env.example        # 环境变量示例
├── .gitignore          # Git忽略配置
├── next.config.js      # Next.js配置
├── tailwind.config.js  # Tailwind配置
├── tsconfig.json       # TypeScript配置
└── package.json        # 项目依赖
```

## 🚀 快速开始

### 环境要求
- Node.js 18+
- npm 或 yarn

### 安装依赖

```bash
npm install
```

### 环境配置

复制 `.env.example` 为 `.env` 并填写配置：

```bash
cp .env.example .env
```

#### Supabase 配置
前往 [Supabase](https://supabase.com/) 创建项目，获取以下配置：

```env
NEXT_PUBLIC_SUPABASE_URL=你的Supabase项目URL
NEXT_PUBLIC_SUPABASE_ANON_KEY=你的Supabase发布密钥
```

#### AI 服务配置

**Moonshot Kimi**（聊天和视觉识别）:
```env
NEXT_PUBLIC_AI_API_KEY=你的Moonshot API Key
NEXT_PUBLIC_AI_BASE_URL=https://api.moonshot.cn
NEXT_PUBLIC_AI_MODEL=moonshot-v1-8k-vision-preview
```

**Agnes AI**（图片生成，免费）:
```env
NEXT_PUBLIC_IMAGE_API_KEY=你的Agnes AI API Key
NEXT_PUBLIC_IMAGE_BASE_URL=https://apihub.agnes-ai.com
```

#### 数据库初始化

在 Supabase SQL 编辑器中执行 `database/schema.sql` 文件创建表结构和权限策略。

### 开发模式

```bash
npm run dev
```

访问 http://localhost:3000

### 生产构建

```bash
npm run build
npm run start
```

## 🔧 功能使用说明

### 1. 用户认证
- 支持邮箱注册和登录
- 支持游客模式体验（数据存储在浏览器本地）

### 2. 车模管理
- **添加车模** - 手动录入或使用AI识别自动填充
- **编辑车模** - 修改车模信息和图片
- **删除车模** - 删除收藏的车模
- **查看详情** - 查看完整车模信息和AI功能入口

### 3. AI功能
- 在车模详情页直接点击AI功能按钮，自动携带车模信息
- 或前往 AI助手页面进行综合测试
- 支持图片上传识别和选择已有车模两种方式

### 4. 数据分析
- 仪表盘展示收藏统计
- 收藏分析Agent提供深度分析报告

## 🎨 界面预览

### 主界面特色
- 深色车库主题配色（深灰背景 + 金色/铜色点缀）
- 卡片式布局展示车模收藏
- 流畅的动画过渡效果

## 📄 许可证

MIT License

## 🤝 贡献

欢迎提交 Issue 和 Pull Request！

## 📧 联系方式

如有问题或建议，请通过 GitHub Issues 联系。

---

**GarageMind - 让车模收藏更智能！** 🚗💨