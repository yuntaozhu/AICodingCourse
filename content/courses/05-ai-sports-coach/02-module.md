---
code: "模块 2"
title: "视觉追踪与单应性标定"
summary: "用 ByteTrack 与 stable_track_id 防交叉换号，用单应性矩阵将像素转为米制。"
failureToCatch: "两名选手交叉瞬间 Track ID 1 与 2 静默对调。"
deliverable: "带真实米制坐标的追踪轨迹数据"
acceptance: "交叉片段中目标 ID 保持稳定不翻转。"
platformModuleIds: ["m9"]
platformLabIds: []
caseIds: ["ai-squash-coach"]
plannedComponents: []
---

### 模块 2 · 视觉追踪与单应性标定

用 ByteTrack 与 stable_track_id 防交叉换号，用单应性矩阵将像素转为米制。

- **必抓故障**：两名选手交叉瞬间 Track ID 1 与 2 静默对调。
- **核心产出**：带真实米制坐标的追踪轨迹数据
- **验收标准**：交叉片段中目标 ID 保持稳定不翻转。
