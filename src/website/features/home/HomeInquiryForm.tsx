import { useEffect } from "react";
import { Send } from "lucide-react";
import { useInquiryForm } from "@/website/shared/hooks/useInquiryForm";
import InquiryReceiptNotice from "@/website/shared/ui/InquiryReceiptNotice";

interface HomeInquiryFormProps {
  prefillMessage?: string;
  sourcePage?: string;
}

export default function HomeInquiryForm({
  prefillMessage,
  sourcePage = "cases-fde-inquiry",
}: HomeInquiryFormProps) {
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
  } = useInquiryForm<"cohort" | "enterprise" | "school">({
    defaultType: "enterprise",
    sourcePage,
    successText: "登记成功，咨询与 FDE 顾问将在 1 个工作日内联系您。",
  });

  useEffect(() => {
    if (prefillMessage) {
      setInqType("enterprise");
      setInqMessage(prefillMessage);
    }
  }, [prefillMessage, setInqMessage, setInqType]);

  return (
    <form
      onSubmit={handleInquirySubmit}
      className="lg:col-span-6 p-6 rounded-2xl border border-slate-200 bg-white space-y-4 text-xs shadow-sm"
    >
      <div className="space-y-1">
        <div className="text-xs font-mono font-semibold text-violet-700">
          COHORT WAITLIST / TEAMS &amp; SCHOOLS
        </div>
        <h2 className="text-xl font-bold text-slate-900">
          团队研发内训、学校试点与小班候补咨询
        </h2>
        <p className="text-[13px] text-slate-600 leading-[1.65]">
          若您是个人学习者希望提交自己的开发项目，请使用上方{" "}
          <a href="#custom-project" className="text-sky-700 font-semibold underline">
            #custom-project 项目定制入口
          </a>
          。下方表单专用于小班候补、企业研发内训与学校合作登记。
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="space-y-1">
          <label className="block text-slate-800 font-medium">联系人姓名 *</label>
          <input
            type="text"
            required
            value={inqName}
            onChange={(e) => setInqName(e.target.value)}
            placeholder="例如：陈老师 / 王负责人"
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
            placeholder="name@company.com"
            className="w-full px-3 py-2 rounded-lg bg-white border border-slate-300 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-sky-600"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="space-y-1">
          <label className="block text-slate-800 font-medium">咨询类型</label>
          <select
            value={inqType}
            onChange={(e) =>
              setInqType(e.target.value as "cohort" | "enterprise" | "school")
            }
            className="w-full px-3 py-2 rounded-lg bg-white border border-slate-300 text-slate-900 focus:outline-none focus:border-sky-600"
          >
            <option value="enterprise">团队研发内训（可先看 /teams）</option>
            <option value="school">青少年 / 校园试点（可先看 /teens）</option>
            <option value="cohort">小班实战营候补报名</option>
          </select>
        </div>
        <div className="space-y-1">
          <label className="block text-slate-800 font-medium">机构 / 公司（选填）</label>
          <input
            type="text"
            value={inqOrg}
            onChange={(e) => setInqOrg(e.target.value)}
            placeholder="团队名称或学校"
            className="w-full px-3 py-2 rounded-lg bg-white border border-slate-300 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-sky-600"
          />
        </div>
      </div>

      <div className="space-y-1">
        <label className="block text-slate-800 font-medium">团队规模或期望周期说明 *</label>
        <textarea
          rows={3}
          required
          value={inqMessage}
          onChange={(e) => setInqMessage(e.target.value)}
          placeholder="请简述人数规模、核心技术栈或期望排期..."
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
          <span>{inqSubmitting ? "提交中..." : inqCooldown > 0 ? `已提交（${inqCooldown}s）` : "登记内训 / 候补意向"}</span>
        </button>
      </div>
      <InquiryReceiptNotice receipt={inqReceipt} cooldownRemaining={inqCooldown} />
    </form>
  );
}
