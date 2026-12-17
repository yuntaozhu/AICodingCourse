---
slug: "youth-stem-maker"
order: 7
categoryId: "logic"
title: "少年全学科 AI 造物：用模拟仿真吃透数理概念，把错题做成交互作品"
tagline: "先自己猜边界，再用轻量代码抓出 AI 的物理数学错解，亲手做出仿真作品。"
intro: "不让 AI 代写作业，而是让初高中生先写下自己的直觉判断，再用豆包或 Cursor 写轻量代码验证数理规律、抓出 AI 错解，最后做出物理仿真沙盘与跨学科作品。"
audience: ["youth-stem"]
audienceLabel: "初高中学生（G8–G11）及关注原理理解的家长"
cadence: "12 周（或 5 次工作坊） · 豆包 / Cursor 双轨"
maturity: "partial"
maturityLabel: "部分上线"
prerequisites: "具备初中以上基础数理常识即可，无需提前学过 Python。"
notFor: "只想让 AI 帮自己直接做作业、不愿动手验算和改错的同学。"
outcomes: ["多模态错图找茬能力：一眼抓出受力分析与图像中的物理漏洞","汽车刹车截断脚本与打点计时器脏数据清洗程序","可运行的 HTML5 动量碰撞沙盘、登月着陆器与三体弹弓模拟","冷却一周后脱离 AI 独立讲清一条物理/数学原理"]
dualTrack: {"nocode":"豆包（应用生成）+ MathGPT + Coze 零代码工作流","coding":"Cursor + Python (NumPy/Matplotlib) + HTML5 Canvas"}
deliverableSummary: "1 套个人数理仿真网页作品 + 脱离 AI 独立验算记录"
samplePreview: {"label":"模块 2 · 汽车刹车防倒车截断示例","snippet":"# 常见错误：直接代入 t=6s，算出速度 -10 m/s（车倒着开）\n# 确定性截断：\nt_stop = v0 / a\nv = np.maximum(v0 - a * t, 0.0)"}
faqs: [{"q":"孩子没有学过 Python，能做这些仿真网页吗？","a":"可以。基础轨全程在豆包应用生成和 Coze 里用自然语言完成，进阶同学可用 Cursor 深入本地代码。"},{"q":"用 AI 做数理不会让孩子偷懒不动脑吗？","a":"课程严格执行“先手算猜测，再开沙盘验证”和“冷却后脱 AI 独立过关”，不给空白抄答案的机会。"},{"q":"需要高配置电脑吗？","a":"不需要，普通家用笔记本电脑和浏览器即可。"},{"q":"学完后可以衔接什么竞赛课？","a":"有兴趣深入科研建模的同学可继续学习《HiMCM 国际数模与科研建模工作流实战》。"}]
nextCourseSlugs: ["himcm-modeling","ai-sports-coach"]
externalRefs: ["CODING_EVERYTHING_COURSE_DESIGN.md","《拾心智元 W1–W11 全教案》"]
designNotes: []
level: "L2 轻量脚本"
---

# 少年全学科 AI 造物：用模拟仿真吃透数理概念，把错题做成交互作品

不让 AI 代写作业，而是让初高中生先写下自己的直觉判断，再用豆包或 Cursor 写轻量代码验证数理规律、抓出 AI 错解，最后做出物理仿真沙盘与跨学科作品。
