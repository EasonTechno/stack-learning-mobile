# 压栈学习

基于**压栈学习法**的移动端知识管理工具。将待学知识点像栈一样压入，按不同策略弹出学习，配合番茄钟专注计时，高效掌握每一个知识点。

## 功能特性

### 学习规划
- **FIFO 队列**：先添加的任务先执行，按顺序逐个学习
- **FILO 栈式**：最新知识点优先，深度优先覆盖
- **FILO 批次**：按批次深度覆盖，同批次内最新优先

### 番茄钟
- 专注/短休息/长休息三阶段循环
- 可自定义时长和长休息间隔
- 实时圆形进度环，边缘发光玻璃卡片
- 本地通知提醒

### 知识点管理
- 快速添加：首页和学习页随时输入新知识点
- 详细表单：支持科目、难度、来源题目、笔记
- 批量添加：创建学习回合时一次添加多个
- 状态流转：待学习 → 学习中 → 已掌握/暂缓

### 学习回顾
- 学习思路记录：为每个知识点记录思考过程
- 学习总结：回合结束后查看统计
- 知识栈浏览：首页查看待学队列

### 数据统计
- 总学习时长
- 今日番茄数
- 已掌握知识点数
- 今日掌握数

### 应用设置
- AI 助手配置（OpenAI API Key / 自定义 API 地址 / 模型）
- 番茄钟参数调整
- 规划模式切换
- 数据清除

## 技术栈

| 层级 | 技术 |
|------|------|
| 框架 | React 19 + TypeScript |
| 路由 | React Router 7 |
| 状态管理 | Zustand（持久化到 localStorage） |
| 样式 | Tailwind CSS 4 + 自定义设计系统 |
| 图标 | Lucide React |
| 打包 | Vite 8 |
| 移动端 | Capacitor 8（Android） |
| 通知 | @capacitor/local-notifications |
| Lint | OxLint |

## 设计规范

遵循 Apple Human Interface Guidelines：
- iOS 风格圆角、间距、字号层级
- Liquid Glass 玻璃拟态效果（Dock 栏、番茄钟卡片）
- 语义化颜色系统（品牌蓝、成功绿、警告橙、错误红）
- 最小触控区域 44px
- 安全区适配（状态栏、底部手势条）
- SF Pro 字体族 + 思源中文

## 快速开始

### 环境要求
- Node.js 18+
- npm 9+
- Android Studio（仅打包 APK 时需要）
- JDK 21（仅打包 APK 时需要）

### 安装与运行

```bash
# 安装依赖
npm install

# 启动开发服务器
npm run dev

# 构建生产版本
npm run build

# 代码检查
npm run lint
```

### 打包 Android APK

```bash
# 同步到 Android 项目
npx cap sync android

# 编译 Debug APK
cd android
JAVA_HOME=$(/usr/libexec/java_home -v 21) ./gradlew assembleDebug

# APK 输出路径
ls -lh app/build/outputs/apk/debug/app-debug.apk
```

## 项目结构

```
stack-learning-mobile/
├── public/                  # 静态资源（图标、SVG）
├── src/
│   ├── assets/              # 图片资源
│   ├── components/
│   │   └── BottomNav.tsx    # 底部导航栏（Liquid Glass Dock）
│   ├── pages/
│   │   ├── Home.tsx         # 首页（统计、推荐、队列预览）
│   │   ├── CreateSession.tsx # 创建学习回合（批量添加、模式选择）
│   │   ├── Study.tsx        # 学习页（番茄钟、知识点展示、操作）
│   │   ├── Complete.tsx     # 回合完成总结
│   │   ├── Thoughts.tsx     # 学习思路浏览与记录
│   │   └── Profile.tsx      # 我的（设置、统计、配置）
│   ├── store/
│   │   └── index.ts         # Zustand 状态管理（全部业务逻辑）
│   ├── types/
│   │   └── index.ts         # TypeScript 类型定义
│   ├── utils/
│   │   ├── ai.ts            # AI 助手 API 调用
│   │   ├── format.ts        # 日期、时长、问候语格式化
│   │   └── notification.ts  # 本地通知调度
│   ├── App.tsx              # 路由配置
│   ├── main.tsx             # 入口
│   └── index.css            # 全局设计系统与组件样式
├── android/                 # Capacitor Android 项目
├── capacitor.config.ts      # Capacitor 配置
├── tailwind.config.js       # Tailwind 配置
├── vite.config.ts           # Vite 配置
└── package.json
```

## 核心设计系统

全局 CSS 变量驱动的统一设计语言：

| 令牌 | 用途 | 示例值 |
|------|------|--------|
| `--bg-brand` | 品牌主色 | `#007AFF` |
| `--bg-overlay-l1~l4` | 灰度遮罩 | `rgba(120,120,128,0.10~0.28)` |
| `--shadow-glass` | 玻璃阴影+高光 | 含 `inset` 边缘描边 |
| `--spacer-*` | 间距系统 | `4px ~ 64px` |
| `--radius-*` | 圆角系统 | `2px ~ 999px` |

组件类：`ds-card` / `ds-glass` / `ds-btn` / `ds-input` / `ds-tag` / `ds-progress`

## License

MIT
