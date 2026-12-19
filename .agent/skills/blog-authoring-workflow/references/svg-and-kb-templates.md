# SVG 图示与知识库归档模板

## 1. 站内证据归档 HTML 模板（`public/assets/docs/<doc-slug>.html`）

```html
<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>{{标题}} · 官方原文归档</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, "PingFang SC", "Microsoft YaHei", sans-serif; max-width: 860px; margin: 36px auto; padding: 0 20px; color: #0f172a; line-height: 1.75; }
    .source-banner { background: #f1f5f9; border: 1px solid #cbd5e1; border-radius: 10px; padding: 14px 18px; margin-bottom: 28px; font-size: 14px; }
    .source-banner a { color: #0369a1; text-decoration: none; font-weight: 600; }
    .source-banner a:hover { text-decoration: underline; }
    table { border-collapse: collapse; width: 100%; margin: 16px 0; font-size: 14px; }
    th, td { border: 1px solid #cbd5e1; padding: 8px 12px; text-align: left; vertical-align: top; }
    th { background: #f8fafc; }
    img { max-width: 100%; height: auto; border: 1px solid #e2e8f0; border-radius: 8px; margin: 12px 0; }
    pre, code { background: #f8fafc; border-radius: 4px; font-family: ui-monospace, monospace; font-size: 0.9em; }
    pre { padding: 12px; overflow: auto; border: 1px solid #e2e8f0; }
  </style>
</head>
<body>
  <div class="source-banner">
    <strong>官方原文归档</strong> ·
    <a href="{{官方URL}}" target="_blank" rel="noreferrer noopener">查看线上原版 →</a>
  </div>
  <h1>{{标题}}</h1>
  {{正文HTML}}
</body>
</html>
```

## 2. SVG 概念图骨架（`public/assets/blog/<diagram-name>.svg`）

- **画布与边框**：`<rect width="820" height="250" rx="14" fill="#f8fafc" stroke="#e2e8f0"/>`
- **常用色板**：
  - 普通步骤框：`fill="#ffffff" stroke="#334155" stroke-width="1.5"`，主字 `#0f172a`，副字 `#475569`
  - 关键执行 / 评估节点：`fill="#dbeafe" stroke="#0284c7" stroke-width="2"`，主字 `#0c4a6e`，副字 `#0369a1`
  - 安全 / 起点 / 达标状态：`fill="#ecfdf5" stroke="#059669" stroke-width="1.5"`，主字 `#065f46`，副字 `#047857`
  - 高风险 / 出口拦截：`fill="#fef2f2" stroke="#dc2626" stroke-width="1.5"`，主字 `#7f1d1d`，副字 `#991b1b`
- **标准箭头定义**：
  ```xml
  <defs>
    <marker id="arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="#334155"/>
    </marker>
  </defs>
  ```
- **图底原则条**：在图表最下方留出 `40px` 高度，用一句短语写明适用条件或退出边界，避免只有框图没有判断标准。

## 3. 标杆示例

- 文章与证据链实现：[build-ai-agents-like-google-20-steps.ts](../../../../src/data/blogSeedFromResource/build-ai-agents-like-google-20-steps.ts)
- SVG 图示集合：[public/assets/blog](../../../../public/assets/blog)
- 站内原文归档：[public/assets/docs](../../../../public/assets/docs) · [docs/blog-research-kb/sources](../../../../docs/blog-research-kb/sources)
