import { Send } from "lucide-react";
import { useInquiryForm } from "@/website/shared/hooks/useInquiryForm";
import InquiryReceiptNotice from "@/website/shared/ui/InquiryReceiptNotice";

/** Teen camp and school collaboration inquiry form section. */
export default function TeensInquirySection() {
  const {
    name: inqName,
    setName: setInqName,
    contact: inqContact,
    setContact: setInqContact,
    organization: inqGrade,
    setOrganization: setInqGrade,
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
  } = useInquiryForm<"school" | "cohort">({
    defaultType: "school",
    defaultOrganization: "青少年 / 家长咨询",
    sourcePage: "teens-landing",
    trackTab: "track_01_youth_stem",
    successText: "预约咨询已提交，课程顾问将在 1 个工作日内联系家长或指导老师。",
  });

  return (
    <section id="teens-inquiry" className="deferred-section bg-[#F8FAFC]">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-16 space-y-6">
        <div className="space-y-2 text-center">
          <div className="text-xs font-mono font-semibold text-sky-700">
            青少年营与学校合作咨询
          </div>
          <h2 className="text-2xl font-bold text-slate-900 [text-wrap:balance]">
            咨询青少年训练营排期，或学校社团 / 科创实验室合作
          </h2>
          <p className="text-xs sm:text-sm text-slate-600">
            也可以直接点击“带孩子免费体验 M1 课程”，无需注册即可和孩子一起跑通第 1 个活体认知沙盒。
          </p>
        </div>

        <form
          onSubmit={handleInquirySubmit}
          className="p-6 rounded-2xl border border-slate-200 bg-white space-y-4 text-xs shadow-sm"
        >
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="space-y-1">
              <label className="block text-slate-800 font-medium">家长 / 老师称呼 *</label>
              <input
                type="text"
                required
                value={inqName}
                onChange={(e) => setInqName(e.target.value)}
                placeholder="例如：王家长 / 陈老师"
                className="w-full px-3 py-2 rounded-lg bg-white border border-slate-300 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-sky-600"
              />
            </div>
            <div className="space-y-1">
              <label className="block text-slate-800 font-medium">邮箱或微信号 *</label>
              <input
                type="text"
                required
                value={inqContact}
                onChange={(e) => setInqContact(e.target.value)}
                placeholder="parent@example.com"
                className="w-full px-3 py-2 rounded-lg bg-white border border-slate-300 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-sky-600"
              />
            </div>
            <div className="space-y-1">
              <label className="block text-slate-800 font-medium">咨询类型</label>
              <select
                value={inqType}
                onChange={(e) => setInqType(e.target.value as "school" | "cohort")}
                className="w-full px-3 py-2 rounded-lg bg-white border border-slate-300 text-slate-900 focus:outline-none focus:border-sky-600"
              >
                <option value="school">学校科创社团 / 短讲精要试点</option>
                <option value="cohort">青少年寒暑假 / 周末工作坊小班</option>
              </select>
            </div>
          </div>

          <div className="space-y-1">
            <label className="block text-slate-800 font-medium">学生年级或学校名称（选填）</label>
            <input
              type="text"
              value={inqGrade}
              onChange={(e) => setInqGrade(e.target.value)}
              placeholder="例如：初二 / 高一 / 某中学信息或辩论社团"
              className="w-full px-3 py-2 rounded-lg bg-white border border-slate-300 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-sky-600"
            />
          </div>

          <div className="space-y-1">
            <label className="block text-slate-800 font-medium">学习期望与基础情况 *</label>
            <textarea
              rows={3}
              required
              value={inqMessage}
              onChange={(e) => setInqMessage(e.target.value)}
              placeholder="请简述学生学段（初中/高中）、当前基础与关注方向（如个人作品、数模训练、人文思辨工具或社团课程）..."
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
              className="px-5 py-2.5 rounded-xl bg-sky-700 text-white font-semibold text-xs hover:bg-sky-800 inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50 whitespace-nowrap shrink-0 shadow-sm"
            >
              <Send className="w-3.5 h-3.5" />
              <span>
                {inqSubmitting
                  ? "提交中..."
                  : inqCooldown > 0
                    ? `已提交（${inqCooldown}s）`
                    : "提交咨询"}
              </span>
            </button>
          </div>
          <InquiryReceiptNotice receipt={inqReceipt} cooldownRemaining={inqCooldown} />
        </form>
      </div>
    </section>
  );
}
