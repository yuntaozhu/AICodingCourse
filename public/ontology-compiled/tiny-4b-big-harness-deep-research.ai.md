## 本体知识编译摘要：4B 小模型也能做深度研究？微调几乎没用，改写外围 Harness 才让它追平 30B

> **核心命题 (Thesis)**：在 4B 小参数模型外部搭建搜索门禁、子窗口笔记提炼与来源台账 Harness，可以在深研究基准上超越纯靠大模型堆参数的效果。

### 因果与约束拓扑 (Mermaid)

```mermaid
flowchart LR
  q_tiny_limit["[核心问题] 4B 小模型为何能做深研究"]
  c_big_harness["[核心主张] 强控制面放大 4B 模型"]
  m_subwindow_notes["[因果机制] 子窗口读后写结构化笔记"]
  c_evidence_ledger["[硬性约束] 来源 ID 台账与引文核查"]
  p_context_budget["[边界参数] 主循环单页摘录上限"]
  ev_deepresearch_bench["[实证数据] 密封基准得分对比"]
  q_tiny_limit -->|"倒逼外部控制面"| c_big_harness
  m_subwindow_notes -->|"阻断上下文腐烂"| c_big_harness
  ev_deepresearch_bench -->|"基准分数跃升"| c_big_harness
  c_evidence_ledger -.->|"守住引文真实性"| c_big_harness
  p_context_budget -.->|"控制主窗口负载"| m_subwindow_notes
```

### 认知状态与证据台账 (Epistemic Ledger)

| 实体 ID | 类型 | 认知状态 | 摘要 |
| :--- | :--- | :--- | :--- |
| `q_tiny_limit` | 核心问题 | 客观事实 (fact) | **4B 小模型为何能做深研究**：小模型直接塞入整页网页会立刻上下文腐烂，但参数规模不是唯一瓶颈。 |
| `c_big_harness` | 核心主张 | 已验证经验 (verified_experience) | **强控制面放大 4B 模型**：把检索、阅读、核验拆成受控微步骤，4B 模型也能稳定完成复杂研究。 |
| `m_subwindow_notes` | 因果机制 | 已验证经验 (verified_experience) | **子窗口读后写结构化笔记**：主循环不直接吞整页网页，而是由子窗口提炼 Facts / Answer / Match 笔记。 |
| `c_evidence_ledger` | 硬性约束 | 客观事实 (fact) | **来源 ID 台账与引文核查**：最终报告每条事实必须对应真实抓回的来源 ID，未核验禁止写入。 |
| `p_context_budget` | 边界参数 | 已验证经验 (verified_experience) | **主循环单页摘录上限**：限制每次注回主循环的笔记条数，防止无关网页噪音淹没真正有用的事实。 |
| `ev_deepresearch_bench` | 实证数据 | 客观事实 (fact) | **密封基准得分对比**：v2 Big Harness 将 4B 小模型得分从裸跑基线拉升至超越更大模型的水平。 |

### 场景推演与反事实边界 (Scenarios)
- **v2 Big Harness（子窗口笔记 + 台账）**（`tiny_v2_harness`）：网页正文在隔离窗口消化为 Facts 笔记，主循环只读压缩事实与来源 ID，最终通过引文核查。
- **踩坑反例：整页网页直塞 4B 主循环**（`tiny_raw_dump`）：几轮搜索后 HTML 噪音占满上下文窗口，模型迷失目标并开始编造不存在的引用来源。；失效节点：`m_subwindow_notes`、`c_evidence_ledger`