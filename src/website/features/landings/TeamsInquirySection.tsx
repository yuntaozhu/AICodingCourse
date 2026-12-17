import { Send } from "lucide-react";
import { useInquiryForm } from "@/website/shared/hooks/useInquiryForm";
import InquiryReceiptNotice from "@/website/shared/ui/InquiryReceiptNotice";

interface TeamsInquirySectionProps {
  activeTrackTab: "track_02" | "track_03";
}

/** Enterprise and university pilot inquiry form section for TeamsLandingPage. */
export default function TeamsInquirySection({ activeTrackTab }: TeamsInquirySectionProps) {
  const {
    name: inqName,
    setName: setInqName,
    contact: inqContact,
    setContact: setInqContact,
    organization: inqOrg,
    setOrganization: setInqOrg,
    inquiryType: inqType,
    setInquiryType: setInqType,
    message: inqMessage,
    setMessage: setInqMessage,
    submitting: inqSubmitting,
    status: inqStatus,
    receipt: inqReceipt,
    cooldownRemaining: inqCooldown,
    submitDisabled: inqSubmitDisabled,
    handleSubmit: handleInquirySubmit,
  } = useInquiryForm<"enterprise" | "school">({
    defaultType: "enterprise",
    defaultOrganization: "企业研发 / 高校团队",
    sourcePage: "teams-landing",
    trackTab: activeTrackTab,
    successText: "团队试点需求已进入教务跟进队列，将在 1 个工作日内联系并安排诊断沟通。",
  });

  return (
    <section id="teams-inquiry" className="border-t border-slate-200 bg-white">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-16 space-y-6">
        <div className="space-y-2 text-center">
          <div className="text-xs font-mono font-semibold text-sky-700">
            ENTERPRISE &amp; UNIVERSITY PILOT
          </div>
          <h2 className="text-2xl font-bold text-slate-900">
            预约企业内训方案沟通，或高校实验室课程试点
          </h2>
          <p className="text-xs sm:text-sm text-slate-600">
            请简述团队人数、当前主要技术栈以及希望优先治理的研发环节。
          </p>
        </div>

        <form
          onSubmit={handleInquirySubmit}
          className="p-6 rounded-2xl border border-slate-200 bg-slate-50 space-y-4 text-xs shadow-sm"
        >
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="space-y-1">
              <label className="block text-slate-800 font-medium">联系人姓名 *</label>
              <input
                type="text"
                required
                value={inqName}
                onChange={(e) => setInqName(e.target.value)}
                placeholder="例如：李架构师 / 周主任"
                className="w-full px-3 py-2 rounded-lg bg-white border border-slate-300 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-sky-600"
              />
            </div>
            <div className="space-y-1">
              <label className="block text-slate-800 font-medium">工作邮箱或微信 *</label>
              <input
                type="text"
                required
                value={inqContact}
                onChange={(e) => setInqContact(e.target.value)}
                placeholder="lead@company.com"
                className="w-full px-3 py-2 rounded-lg bg-white border border-slate-300 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-sky-600"
              />
            </div>
            <div className="space-y-1">
              <label className="block text-slate-800 font-medium">合作形态</label>
              <select
                value={inqType}
                onChange={(e) => setInqType(e.target.value as "enterprise" | "school")}
                className="w-full px-3 py-2 rounded-lg bg-white border border-slate-300 text-slate-900 focus:outline-none focus:border-sky-600"
              >
                <option value="enterprise">企业研发团队内训 / 陪跑</option>
                <option value="school">高校实验室 / 课程建设合作</option>
              </select>
            </div>
          </div>

          <div className="space-y-1">
            <label className="block text-slate-800 font-medium">企业 / 高校院系名称 *</label>
            <input
              type="text"
              required
              value={inqOrg}
              onChange={(e) => setInqOrg(e.target.value)}
              placeholder="例如：XX 科技研发中心 / XX 大学软件学院"
              className="w-full px-3 py-2 rounded-lg bg-white border border-slate-300 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-sky-600"
            />
          </div>

          <div className="space-y-1">
            <label className="block text-slate-800 font-medium">团队规模与试点诉求 *</label>
            <textarea
              rows={3}
              required
              value={inqMessage}
              onChange={(e) => setInqMessage(e.target.value)}
              placeholder="例如：20 人全栈研发团队，希望统一 Cursor Rules、MCP 权限管控和 PR 自动化审校流程..."
              className="w-full px-3 py-2 rounded-lg bg-white border border-slate-300 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-sky-600"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="text-xs">
              {inqStatus && (
                <span
                  className={
                    inqStatus.ok ? "text-emerald-700 font-medium" : "text-rose-700 font-medium"
                  }
                >
                  {inqStatus.text}
                </span>
              )}
            </div>
            <button
              type="submit"
              disabled={inqSubmitDisabled}
              className="px-5 py-2.5 rounded-xl bg-sky-700 text-white font-semibold text-xs hover:bg-sky-800 inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50 shadow-sm"
            >
              <Send className="w-3.5 h-3.5" />
              <span>
                {inqSubmitting
                  ? "提交中..."
                  : inqCooldown > 0
                    ? `已提交（${inqCooldown}s）`
                    : "提交团队沟通意向"}
              </span>
            </button>
          </div>
          <InquiryReceiptNotice receipt={inqReceipt} cooldownRemaining={inqCooldown} />
        </form>
      </div>
    </section>
  );
}
