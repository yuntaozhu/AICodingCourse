---
moduleId: m1
chapterTitle: "14 · 案例三详案：断网可查的本地个人数字分身"
---

:::concept{id="m1-concept-case3-memory" requiresPriorHookId="m1-hook-feedback-crash"}
::::slot{type="narrative"}
### 案例 03：《断网可查的个人数字分身与多模态记忆引擎》（编码主权）

#### 一、前沿探讨议题
在云端模型吞噬一切数据的时代，几千张研究截图、白板照片与语音备忘录既不敢传到公共聊天室，又极易积灰遗忘。本案演示如何用 **Local-First（本地优先）** 架构建出物理断网也能毫秒检索、且绝不编造回忆的个人记忆分身。

#### 二、课前本地目录初始化
```bash
mkdir local-memory-twin && cd local-memory-twin
mkdir -p my-notes scanner data ui tests
```

#### 三、三步现场跟跑指令（可复制到本地 AI Coding 工具）
1. **Step 1 · 准备只读素材库**：
   > 将 15 份示例白板图、截图和 Markdown 笔记放入 `my-notes/`；在规则中写死 `my-notes/` 为只读目录，严禁重命名或覆盖原件。
2. **Step 2 · 增量扫描写入 SQLite FTS5**：
   > 编写 `scanner/indexNotes.ts`，提取文件名、修改时间、OCR/转写摘要与原件绝对路径 `sourcePath`，存入 `data/memory.db`。
3. **Step 3 · 实现“无锚点必拒答”检索界面**：
   > 编写检索接口与时间轴页面：每条回答必须附带真实存在的本地 `sourcePath`；命中数为 0 时直接返回 `REFUSED`，严禁让大模型靠记忆编造。

#### 四、核心锚点拒答片段
```ts
const hits = queryMemoryDb(query).filter((h) => fs.existsSync(h.sourcePath));
if (hits.length === 0) {
  return { status: "REFUSED", reason: "本地记忆库未找到对应原件" };
}
```

#### 五、60 秒下课验收与排错
- **验收命令**：`npm test -- tests/grounding.test.ts`（并物理断开网络后搜索测试）
- **常见卡壳 1（搜不存在的主题时 AI 仍瞎编）**：检查是否把空数组又喂给了模型自由发挥，必须拦截直接返回拒答。
- **常见卡壳 2（路径点击打不开原图）**：核对 `sourcePath` 是否保存为规范绝对路径。
- **进阶改装方向**：接入个人长期 Obsidian Vault 与增量 Markdown 索引，后续在 **M2 / M12** 深入。
::::

::::slot{type="fact" ttlDays="180"}
- **教学定位**：编码记忆主权，实现物理离线与有据可查。
::::
:::

:::teacher{id="m1-case3-script" duration="25m" only="instructor"}
### 案例 03 · 25 分钟逐分钟带教台本
- **00–04m（困境引入）**：让学员回想三个月前拍的一张重要白板照现在能不能 5 秒内找到，指出云端隐私与检索断裂的双重困境。
- **04–17m（三步构建）**：重点强调只读锁（保护原文件）与 SQLite FTS5 本地建库，跑通时间轴搜索页。
- **17–21m（故意翻车演示）**：故意搜一个 `my-notes/` 里根本没有的词，展示无拒答锁时 AI 如何瞎编回忆，加上锚点校验后立刻诚实拒答。
- **21–25m（断网实测）**：让学生关掉 Wi-Fi 实测 18ms 秒搜并点击打开本地原图。
:::
