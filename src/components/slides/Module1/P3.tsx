import Slide from "@/components/Slide";
import SlideShell from "@/components/slides/common/SlideShell";
import { slideLayout, slideType } from "@/components/slides/slideTypography";

export default function P3() {
  const groups = [
    {
      title: "手 · 操控本机 (4 项)",
      accent: "border-cyan-500/40 text-cyan-300",
      items: [
        "1. AI 直接住进本地项目文件夹，自己看目录与改码",
        "2. 直接读写硬盘资料库，支持先预览、再执行、可撤销",
        "3. 直接调用本机命令行、计算库与渲染工具链",
        "4. 支持后台长耗时任务与本地定时调度",
      ],
    },
    {
      title: "眼 · 真实感知 (2 项)",
      accent: "border-emerald-500/40 text-emerald-300",
      items: [
        "5. 驱动真实 Chrome 登录态浏览、翻页提取并截图核验",
        "6. 通过标准接口直连个人笔记库、私有数据库与外部服务",
      ],
    },
    {
      title: "脑 · 复杂工程 (4 项)",
      accent: "border-purple-500/40 text-purple-300",
      items: [
        "7. 前端、后端、算法、测试分层多文件工程结构",
        "8. 连接本地 SQLite / 文件库持久化，重启电脑数据仍在",
        "9. 规则与经验写入文件长期生效，换天换模型依然守规矩",
        "10. 派生独立子智能体分角色辩论、编码与验收，互不串台",
      ],
    },
    {
      title: "盾 · 工程验收 (5 项)",
      accent: "border-amber-500/40 text-amber-300",
      items: [
        "11. 跨文件同步修改，并用自动化测试保护旧功能不崩",
        "12. AI 自己读终端报错堆栈并修改重跑，直到全绿",
        "13. 靠编译器、边界测试与真实运行结果验收，不靠嘴猜",
        "14. Git 版本快照与逐行对比，改坏一秒回退正常版本",
        "15. 资料不出本机，每次开发都积累成自己的私有软件",
      ],
    },
  ];

  return (
    <Slide
      backgroundColor="#020205"
      notes="把 Antigravity 与网页聊天框的 15 项本质差距归纳为「手、眼、脑、盾」四组能力，这就是一个人能顶一支软件团队的原因。"
    >
      <SlideShell className="max-w-6xl mx-auto justify-center gap-4">
        <div className={`${slideType.eyebrow} font-mono text-gemini-cyan tracking-[0.2em]`}>
          15 项深度跃迁 · 手 · 眼 · 脑 · 盾
        </div>
        <h2 className={slideType.title}>
          为什么 <span className="text-gemini-purple">Antigravity</span> 能让你一人成团？
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 pt-1">
          {groups.map((group) => (
            <div key={group.title} className={`${slideLayout.card} ${group.accent} p-3.5`}>
              <div className="text-sm font-bold mb-2">{group.title}</div>
              <ul className="space-y-1.5 text-xs text-slate-200 leading-relaxed">
                {group.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </SlideShell>
    </Slide>
  );
}
