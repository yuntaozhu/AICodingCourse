# 品牌实体提及运营清单

把造物台原创概念与常青专题 URL 绑定到外部触点，服务铁律 6（直连 + 品牌外提）。

## 统一命名

| 概念 | 推荐写法 | 深链 |
|------|----------|------|
| 造物台专栏 | 造物台 / Coding Everything 专栏 | `/blog` |
| 方法与溯源 | Colophon · 方法与溯源 | `/colophon` |
| 一手实证 | editorialKind: empirical | `/blog?kind=empirical` |
| 策展 TIL | curated TIL | `/blog?kind=curated_til` |
| 常青专题 | evergreen synthesis | `/blog?kind=evergreen_synthesis` |
| 模型坍缩沙盘 | model-collapse / 可探索阅读 | `/blog/ai-content-homogenization-model-collapse` |
| AX 双轨 | `.md` 镜像 / 无 JS 全文 | `/blog/<slug>.md` |

## 触点检查

1. **GitHub README**：课程仓库与个人主页 README 各加 1 条常青专题链接 + Colophon。
2. **课程页 / Case 页**：模块相关复盘链到对应实证文，而非泛 How-to。
3. **社区发言**（即刻 / B 站简介 / Discord）：固定「一手实证 + 策展 TIL」定位句，附 RSS `/rss.xml`。
4. **外提互引**：引用外部作者时回链本站专题；邀请对方引用时提供带 UTM 的分享链接。
5. **联邦 Actor**：`acct:blog@<host>` 简介与站点显示名一致，Outbox 仅推送已发布摘要。

## 不做

- 不为追 PV 批量发 SEO 百科。
- 不在单篇顶部贴「AI 辅助」角标（见 `/colophon`）。
