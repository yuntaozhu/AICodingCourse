import type { FormEvent } from "react";
import { BookmarkPlus, MessageSquare, Send } from "lucide-react";
import type { BlogPostStatus } from "@/data/blogPosts";
import type { BlogCommentItem } from "@/lib/apiClient";
import { isUserSignedIn } from "@/lib/authTokenStore";

interface BlogCommentSectionProps {
  postStatus: BlogPostStatus;
  comments: BlogCommentItem[];
  commentText: string;
  submittingComment: boolean;
  commentError: string | null;
  isStaff?: boolean;
  onCommentTextChange: (value: string) => void;
  onSubmitComment: (e: FormEvent) => void;
  onSaveCommentReplyToVault: (comment: BlogCommentItem) => void;
  onModerateComment?: (
    commentId: number,
    status: "visible" | "hidden" | "pending_federation"
  ) => void;
}

export default function BlogCommentSection({
  postStatus,
  comments,
  commentText,
  submittingComment,
  commentError,
  isStaff = false,
  onCommentTextChange,
  onSubmitComment,
  onSaveCommentReplyToVault,
  onModerateComment,
}: BlogCommentSectionProps) {
  const visibleComments = isStaff
    ? comments
    : comments.filter((c) => c.status === "visible");
  const pendingFederation = isStaff
    ? comments.filter((c) => c.status === "pending_federation")
    : [];

  return (
    <section className="mt-12 border-t border-slate-200 pt-8">
      <div className="flex items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900">
          <MessageSquare className="h-4 w-4 text-sky-700" />
          读者问答与互动回复（{visibleComments.filter((c) => c.status === "visible").length}）
        </h2>
        {pendingFederation.length > 0 && (
          <span className="rounded border border-amber-300 bg-amber-50 px-2 py-0.5 text-[11px] font-mono text-amber-900">
            联邦待审 {pendingFederation.length}
          </span>
        )}
      </div>

      {postStatus === "published" && (
        <form onSubmit={onSubmitComment} className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
          <label className="block text-xs font-semibold text-slate-800">
            留下你的实践疑问、踩坑记录或对本篇内容的思考
          </label>
          <p className="mt-1 text-[11px] leading-relaxed text-amber-800">
            公开讨论区边界：留言对所有访客公开，不承诺固定回复时限。请勿粘贴密钥、私有代码库或敏感业务数据。如需针对个人项目的私密实操点评，请在工作台提交「异步指导请求」。
          </p>
          <textarea
            value={commentText}
            onChange={(e) => onCommentTextChange(e.target.value)}
            rows={3}
            placeholder={
              isUserSignedIn()
                ? "例如：我在复现 Case 07 时遇到 Track ID 对调，请问交叉前的置信阈值设多少合适？"
                : "登录后即可发表问题或参与讨论（未登录也可免费阅读并本地保存笔记）"
            }
            className="mt-2 w-full rounded-lg border border-slate-300 bg-white p-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-sky-600 focus:outline-none"
          />
          {commentError && (
            <p className="mt-2 text-xs text-rose-700">{commentError}</p>
          )}
          <div className="mt-3 flex items-center justify-between">
            <span className="text-[11px] text-slate-500">
              优质问答与作者回复支持一键存回个人知识库
            </span>
            <button
              type="submit"
              disabled={submittingComment}
              className="inline-flex items-center gap-1.5 rounded-lg bg-sky-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-sky-800 disabled:opacity-50 cursor-pointer"
            >
              <Send className="h-3.5 w-3.5" />
              {isUserSignedIn()
                ? submittingComment
                  ? "发送中..."
                  : "发表留言"
                : "登录后提问"}
            </button>
          </div>
        </form>
      )}

      <div className="mt-6 space-y-3">
        {visibleComments.length === 0 ? (
          <p className="text-xs text-slate-500">
            暂无公开留言，欢迎成为第一个提出实操问题的学习者。
          </p>
        ) : (
          visibleComments.map((c) => (
            <div
              key={c.id}
              className={`rounded-xl border p-4 ${
                c.status === "pending_federation"
                  ? "border-amber-300 bg-amber-50/70"
                  : c.status === "hidden"
                    ? "border-slate-200 bg-slate-100/80 opacity-80"
                    : c.isAuthorReply
                      ? "border-sky-300 bg-sky-50/70"
                      : "border-slate-200 bg-slate-50"
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-slate-900">{c.authorName}</span>
                  {c.isAuthorReply && (
                    <span className="rounded border border-sky-300 bg-sky-100 px-1.5 py-0.5 text-[10px] font-mono text-sky-800">
                      作者回复
                    </span>
                  )}
                  {c.status === "pending_federation" && (
                    <span className="rounded border border-amber-300 bg-amber-100 px-1.5 py-0.5 text-[10px] font-mono text-amber-900">
                      联邦待审
                    </span>
                  )}
                  {c.status === "hidden" && (
                    <span className="rounded border border-slate-300 bg-slate-200 px-1.5 py-0.5 text-[10px] font-mono text-slate-700">
                      已隐藏
                    </span>
                  )}
                </div>
                <span className="font-mono text-[11px] text-slate-500 tabular-nums">
                  {new Date(c.createdAt).toLocaleString("zh-CN")}
                </span>
              </div>
              <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-slate-800">
                {c.content}
              </p>
              <div className="mt-3 flex flex-wrap items-center justify-end gap-2">
                {isStaff && onModerateComment && c.status === "pending_federation" && (
                  <>
                    <button
                      type="button"
                      onClick={() => onModerateComment(c.id, "visible")}
                      className="rounded-lg border border-emerald-300 bg-emerald-50 px-2.5 py-1 text-[11px] font-medium text-emerald-800 hover:bg-emerald-100 cursor-pointer"
                    >
                      通过联邦回复
                    </button>
                    <button
                      type="button"
                      onClick={() => onModerateComment(c.id, "hidden")}
                      className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-100 cursor-pointer"
                    >
                      拒绝
                    </button>
                  </>
                )}
                {isStaff && onModerateComment && c.status === "visible" && (
                  <button
                    type="button"
                    onClick={() => onModerateComment(c.id, "hidden")}
                    className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-100 cursor-pointer"
                  >
                    隐藏
                  </button>
                )}
                {isStaff && onModerateComment && c.status === "hidden" && (
                  <button
                    type="button"
                    onClick={() => onModerateComment(c.id, "visible")}
                    className="rounded-lg border border-sky-300 bg-sky-50 px-2.5 py-1 text-[11px] font-medium text-sky-800 hover:bg-sky-100 cursor-pointer"
                  >
                    恢复可见
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => onSaveCommentReplyToVault(c)}
                  className="inline-flex items-center gap-1 text-[11px] text-emerald-700 font-medium hover:text-emerald-900 cursor-pointer"
                >
                  <BookmarkPlus className="h-3 w-3" />
                  收藏这条讨论到我的知识库
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </section>
  );
}
