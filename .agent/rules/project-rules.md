---
description: AICodingCourse 项目工程规范、安全边界与非源码忽略清单（替代 .cursorrules 与 .cursorignore 的仓内规则部分）
---

# AICodingCourse 项目规则

## 1. 非源码文件忽略边界（对应原 `.cursorignore`）

除非当前任务明确要求查看或修改，否则在检索代码、调整实现、分析依赖或排查故障时，默认跳过以下非源码文件与目录：

- **构建与缓存产物**（已由 `.gitignore` 忽略）：`node_modules/`、`dist/`、`dist-server/`、`build/`、`coverage/`
- **锁文件与增量编译信息**：`package-lock.json`、`bun.lock`、`tsconfig.tsbuildinfo`
- **静态资源**：`public/assets/`、`public/vite.svg`
- **产品宣传与规划文档**：`PRODUCT_INTRO.md`、`PRODUCT_INTRO_STUDENT.md`、`WHITEPAPER.md`、`modular_md_courseware_plan (4).md`、`docs/`（涉及知识库文档维护时除外）
- **课程讲义 Markdown 原文**：`src/server/data/lectures/`（仅在修改讲义内容或 `lectureMdCompiler.ts` 时按需读取单个文件，避免全量扫描）

## 2. 技术栈与目录约定

- **前端**：React 19 + TypeScript + Vite 8 + Tailwind CSS + Reveal.js 6
  - 页面与组件：`src/app/`、`src/components/`、`src/context/`、`src/lib/`
  - 课程与知识库数据：`src/data/`
- **后端与数据库**：Express 4 + Drizzle ORM + PostgreSQL（Neon / Vercel Postgres / Cloud SQL）
  - 入口与路由：`server.ts`、`api/index.mjs`、`src/server/`
  - 数据库 Schema：`src/db/schema.ts`
- **测试**：`tests/*.test.ts`（基于 Node.js 内置 test runner 与 `tsx --test`）

## 3. 安全与权限红线

- **密钥隔离**：严禁将服务端密钥或敏感环境变量写入 `VITE_*` 前端变量或硬编码进源码。环境变量配置参考 `.env.example`。
- **服务端门禁**：
  - `M2–M13-Eng` 付费课程与测验由服务端校验有效权益，未授权请求返回 `403`。
  - `teacherMaterials`（授课话术、参考答案、隐藏踩坑提示等）仅向已授权的 `instructor` 或 `admin` 下发。公开接口和前端构建产物不得包含这些内容。
  - 测验公开接口不得返回 `correctIndex` 与 `explanation`，判分必须在服务端完成。
- **版权与合规**：严禁直接复制未确认许可证的外部项目源码或文章。

## 4. 幻灯片与中文文案规范

- **幻灯片开发**：在 `src/components/slides/ModuleX/` 下新增或修改组件，并在该模块 `index.ts` 中注册。交互型沙盘组件必须在根节点使用 `stopRevealKey` / `stopRevealWheel` 隔离 Reveal 快捷键与滚轮事件。
- **中文表达**：所有面向人阅读的中文文档、界面文案、提示语与注释须遵守 `.agent/rules/zh-expression.md`。

## 5. 修改后验收命令

完成代码修改后，根据改动范围运行对应门禁并确认通过：

```bash
npm run lint
npx tsc --noEmit
npm test
npm run build
```

修改中文文档或文案后，运行风格校验脚本：

```bash
python .agent/skills/zh-writing-polish/scripts/lint_zh_style.py <修改的文件或目录>
```
