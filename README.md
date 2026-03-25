# Wallpaper Screensaver

基于 Electron + NestJS + React 的桌面端屏保项目。当前版本已实现出生日期输入、退休日期实时计算、倒计时展示、趣味动画效果。

## 项目结构

```text
wallpaper/
├── apps/
│   ├── desktop/   # Electron 主进程
│   ├── server/    # NestJS 后端服务
│   └── web/       # React 前端界面
├── docs/          # 项目文档
└── package.json   # Monorepo 根配置
```

## 快速开始

1. 安装依赖

```bash
pnpm install
```

2. 启动开发环境（前端 + 后端 + 桌面端）

```bash
pnpm run dev
```

3. 构建项目

```bash
pnpm run build
```

4. 打包桌面安装包（mac/win）

```bash
pnpm run package:desktop
```

## 质量保障

- 代码检查：`pnpm run lint`
- 自动修复：`pnpm run lint:fix`
- 格式化：`pnpm run format`
- 格式检查：`pnpm run format:check`

提交前会自动执行 `lint-staged`，对暂存文件做 `eslint --fix` 和 `prettier --write`。

## 文档导航

- [功能需求文档](./docs/requirements.md)
- [技术栈文档](./docs/tech-stack.md)
- [开发文档](./docs/development.md)
- [运维部署文档](./docs/deployment.md)
