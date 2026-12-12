# QuantGen 本地双进程联调开发规范 (LOCAL_DEV_PROMPT.md)

## 1. 架构目标
- **进程 A (FastAPI)**: `STOCK_TRADING_BackEnd`（Python FastAPI）监听 `http://127.0.0.1:8000`
- **进程 B (Express + Vite)**: 根目录 `server.ts` 监听 `http://localhost:3000`
- **前端网络通道**: 浏览器默认发起同源 `/api/*` 请求至 Express (3000)；Express 根据 `FASTAPI_URL` 代理行情/研报/快照等接口至 FastAPI (8000)。
- **降级保护**: 当 FastAPI 离线或不可达时，Express 自动无缝降级至 `getHighFidelityMockData` 高保真模拟引擎并返回 HTTP 200，保证前端功能不崩溃。

## 2. 核心文件映射与规范
1. `server.ts`:
   - 提取并净化 `FASTAPI_URL = (process.env.FASTAPI_URL || "").trim().replace(/\/+$/, "")`
   - 启动时输出 `[Config] FASTAPI_URL proxy target: http://127.0.0.1:8000`
   - 禁止在 `handleProxy` 前注册返回 `{}` 的空 stub
   - 保持 `/api/ai/*`、`/api/blob/*`、`/api/health`、`/api/embed` 等 Express 自有路由不被代理
2. `services/client.ts`:
   - `FASTAPI_BASE_URL`: 本地开发允许直连（去掉尾斜杠）；远程 Railway 或空时返回 `""` 走同源代理
3. `package.json`:
   - `"dev": "tsx --env-file=.env server.ts"`
   - `"start": "node --env-file=.env dist/server.cjs"`
4. `.env.example`:
   - 包含 `PORT=3000`, `FASTAPI_URL=http://127.0.0.1:8000`, 不含任何硬编码秘钥
5. 本地 `.env`（gitignored）:
   - 包含本地调试端口与配置
6. `STOCK_TRADING_BackEnd/.env`（gitignored）与 `.env.example`
7. `start-local.ps1`:
   - 一键启动双进程（PowerShell）
8. `STOCK_TRADING_BackEnd/start-local.ps1`:
   - 一键启动 FastAPI 虚拟环境与 Uvicorn
9. `STOCK_TRADING_BackEnd/.gitignore`:
   - 忽略 `.venv/` 及 `.env*`

## 3. 验收核验标准
1. `npm run dev` 正常加载根目录 `.env`
2. `http://127.0.0.1:8000/api/fastapi-health` -> `{"status": "healthy"}`
3. `http://localhost:3000/api/health` -> `{"status": "ok"}`
4. `http://localhost:3000/api/market/tencent?symbols=600519` -> HTTP 200，带有效行情体
5. 控制台输出 `[Config] FASTAPI_URL proxy target: ...`
