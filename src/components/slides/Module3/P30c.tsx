import Slide from "@/components/Slide";
import SlideOntologyBreadcrumb from "@/components/slides/common/SlideOntologyBreadcrumb";
import SlideShell from "@/components/slides/common/SlideShell";
import SlideSpotTheBug from "@/components/slides/common/SlideSpotTheBug";
import { slideType } from "@/components/slides/slideTypography";

/**
 * M3 新增可视化页：支付回调重放漏洞盲猜找错。
 */
export default function P30c() {
  return (
    <Slide backgroundColor="#020205" notes="M3 新增图 2：让学生找出 Webhook 回调里缺少幂等唯一锁的那一行。">
      <SlideShell className="max-w-6xl mx-auto justify-center gap-4">
        <SlideOntologyBreadcrumb moduleId="m3" activeEntityId="idempotent_ledger" />
        <div className={`${slideType.eyebrow} font-mono text-amber-300 tracking-[0.2em]`}>
          M3 图解 · 回调重放攻击
        </div>
        <h2 className={slideType.title}>同一条支付回调发两次，额度为什么翻倍了？</h2>

        <SlideSpotTheBug
          topic="找出下面这段支付回调处理代码中导致“重复加额度”的缺陷"
          code={`app.post("/webhook/pay", async (req, res) => {
  if (!verifySig(req.rawBody, req.headers["x-sig"])) return res.status(401).end();
  await db.run("UPDATE users SET credits = credits + ? WHERE id = ?", [req.body.amount, req.body.userId]);
  return res.json({ ok: true });
});`}
          choices={[
            { id: "A", label: "第 2 行：verifySig 校验了 rawBody 签名", isBug: false },
            { id: "B", label: "第 3 行：没记录 eventId 唯一锁，重放回调会无限加额度", isBug: true },
            { id: "C", label: "第 4 行：返回了 JSON ok: true", isBug: false },
          ]}
          explanation="支付平台网络超时时会重发同一条 Webhook。必须先向 processed_events(event_id) 插入唯一键，命中 23505 唯一冲突立即返回 200 跳过加款。"
          fixHint="先 INSERT INTO webhook_events(id) ON CONFLICT DO NOTHING，仅首次插入成功才加额度。"
        />
      </SlideShell>
    </Slide>
  );
}
