# 运维部署文档

## 1. 构建流程

1. 安装依赖

```bash
pnpm install --frozen-lockfile
```

2. 执行质量检查

```bash
pnpm run lint
pnpm run typecheck
pnpm run format:check
```

3. 执行构建

```bash
pnpm run build
```

## 2. 桌面端打包

```bash
pnpm run package:desktop
```

产物目录：`apps/desktop/release`

- macOS：`.dmg`
- Windows：`.exe`（NSIS）

## 3. CI 建议步骤

```bash
pnpm install --frozen-lockfile
pnpm run lint
pnpm run typecheck
pnpm run build
```

如需要自动打包桌面端：

```bash
pnpm run package:desktop
```

## 4. 运行监控建议

- 服务健康检查：`GET /health`
- 关键日志：
  - Electron 主进程启动日志
  - NestJS 服务启动与端口监听日志
- 异常处理：
  - 若端口冲突（3000/5173），需先释放旧进程再重启。

## 5. 发布注意事项

- Windows 打包建议在 Windows Runner 执行，macOS 打包建议在 macOS Runner 执行。
- 如涉及签名与公证，请在 CI 中注入对应证书与密钥环境变量。
