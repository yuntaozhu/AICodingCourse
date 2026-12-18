import { useEffect, useState } from "react";
import { ArrowRight, CreditCard, LogIn, LogOut } from "lucide-react";
import { useAuth } from "@/context/authContextCore";
import { fetchCustomAlertsSummaryApi } from "@/lib/apiClient";
import { useOptionalWebsiteActions } from "@/website/shell/websiteActionsCore";
import type { WebsitePageRoute } from "@/website/shell/routeRegistry";

export type { WebsitePageRoute };

interface WebsiteNavbarProps {
  currentPage?: WebsitePageRoute;
  activePage?: WebsitePageRoute;
  hasPaidAccess?: boolean;
  onNavigatePage?: (page: WebsitePageRoute) => void;
  onEnterWorkspace?: (moduleId?: string) => void;
  onEnterPersonalVault?: () => void;
  onEnterProjects?: () => void;
  onOpenBilling?: () => void;
  onOpenCohortPanel?: () => void;
  onOpenInstructorCockpit?: () => void;
  onOpenAdminConsole?: () => void;
}

export default function WebsiteNavbar({
  currentPage,
  activePage,
  hasPaidAccess: propHasPaidAccess,
  onNavigatePage,
  onEnterWorkspace,
  onEnterPersonalVault,
  onEnterProjects,
  onOpenBilling,
  onOpenCohortPanel,
  onOpenInstructorCockpit,
  onOpenAdminConsole,
}: WebsiteNavbarProps) {
  const { session, loading: authLoading, signOutUser } = useAuth();
  const websiteActions = useOptionalWebsiteActions();
  const handleNavigatePage = (page: WebsitePageRoute) => {
    if (onNavigatePage) {
      onNavigatePage(page);
      return;
    }
    if (websiteActions) {
      websiteActions.navigatePage(page);
      return;
    }
    window.dispatchEvent(new CustomEvent("app:navigate-page", { detail: { page } }));
  };
  const handleEnterWorkspace = (moduleId?: string) => {
    if (onEnterWorkspace) {
      onEnterWorkspace(moduleId);
      return;
    }
    if (websiteActions) {
      websiteActions.enterWorkspace(moduleId);
      return;
    }
    window.dispatchEvent(
      new CustomEvent("app:enter-workspace", { detail: { moduleId } })
    );
  };
  const handleOpenBilling = () => {
    if (onOpenBilling) {
      onOpenBilling();
      return;
    }
    if (websiteActions) {
      websiteActions.openBilling();
      return;
    }
    window.dispatchEvent(new CustomEvent("app:open-billing"));
  };
  const resolvedPage = activePage ?? currentPage ?? "home";
  const hasPaidAccess = propHasPaidAccess ?? Boolean(session?.hasPaidAccess);
  const [unreadCustomCount, setUnreadCustomCount] = useState(0);
  const displayedUnreadCount = session?.user?.id ? unreadCustomCount : 0;

  useEffect(() => {
    if (!session?.user?.id) {
      return;
    }
    let active = true;
    fetchCustomAlertsSummaryApi()
      .then((res) => {
        if (active) setUnreadCustomCount(res.totalUnread || 0);
      })
      .catch(() => null);
    return () => {
      active = false;
    };
  }, [session?.user?.id]);

  const handleAnchor = (anchorId: string) => {
    if (anchorId === "curriculum" || anchorId === "cases") {
      handleNavigatePage("cases");
      return;
    }
    const mappedId = anchorId === "experience" ? "method-demo" : anchorId;
    if (websiteActions) {
      // pendingAnchorId is consumed by WebsiteShell once the home page has mounted.
      websiteActions.navigateToAnchor("home", mappedId);
      return;
    }
    if (resolvedPage === "home") {
      document.getElementById(mappedId)?.scrollIntoView({ behavior: "smooth" });
      return;
    }
    window.dispatchEvent(
      new CustomEvent("app:navigate-anchor", { detail: { page: "home", anchorId: mappedId } })
    );
  };

  const handleGoVault = () => {
    if (onEnterPersonalVault) {
      onEnterPersonalVault();
      return;
    }
    if (websiteActions) {
      websiteActions.enterPersonalVault();
      return;
    }
    window.dispatchEvent(new CustomEvent("app:open-vault"));
  };

  const navItems: Array<{
    key: string;
    label: string;
    active: boolean;
    onClick: () => void;
  }> = [
    {
      key: "home",
      label: "首页",
      active: resolvedPage === "home",
      onClick: () => handleNavigatePage("home"),
    },
    {
      key: "courses",
      label: "课程体系",
      active: resolvedPage === "courses",
      onClick: () => handleNavigatePage("courses"),
    },
    {
      key: "blog",
      label: "专栏 Blog",
      active: resolvedPage === "blog",
      onClick: () => handleNavigatePage("blog"),
    },
    {
      key: "cases",
      label: "案例与课程",
      active: resolvedPage === "cases",
      onClick: () => handleNavigatePage("cases"),
    },
    {
      key: "vault",
      label: "我的知识库",
      active: false,
      onClick: handleGoVault,
    },
    {
      key: "pricing",
      label: "学习方案",
      active: false,
      onClick: () => handleAnchor("pricing"),
    },
  ];

  const accountLabel =
    session?.user?.email?.endsWith(".local") && session.user.phone
      ? session.user.phone
      : session?.user?.email;

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-3 sm:gap-5 xl:grid xl:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] xl:gap-6">
          {/* Zone 1: Single-line Brand Wordmark */}
          <button
            type="button"
            onClick={() => handleNavigatePage("home")}
            className="justify-self-start text-[13px] sm:text-[15px] font-bold tracking-tight text-slate-900 hover:text-sky-700 transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600/60 rounded-sm"
          >
            Coding Everything · 用代码控制面驾驭 AI
          </button>

          {/* Zone 2: Centered Single-Line Typographic Nav */}
          <nav
            aria-label="主导航"
            className="hidden lg:flex items-center justify-self-center gap-5 xl:gap-7 h-full"
          >
            {navItems.map((item) => (
              <button
                key={item.key}
                type="button"
                onClick={item.onClick}
                className={`relative h-full inline-flex items-center text-[13.5px] whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600/60 ${
                  item.active
                    ? "text-slate-950 font-semibold"
                    : "text-slate-600 hover:text-slate-950 font-medium"
                }`}
              >
                <span>{item.label}</span>
                {item.active && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-[2px] bg-sky-700"
                  />
                )}
              </button>
            ))}
          </nav>

          {/* Zone 3: Quiet Auth Action + Single Crisp Primary CTA */}
          <div className="justify-self-end flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            {session ? (
              <div className="flex items-center gap-1 sm:gap-1.5">
                <button
                  type="button"
                  onClick={handleOpenBilling}
                  className="px-2.5 sm:px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs text-slate-700 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 transition-colors duration-150"
                  title={`已登录：${accountLabel || session.user.email}`}
                >
                  <CreditCard className="w-3.5 h-3.5 text-sky-700" />
                  <span className="max-w-[96px] truncate hidden sm:inline font-medium">
                    {session.user.displayName || accountLabel}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => void signOutUser()}
                  aria-label="退出登录"
                  className="p-1.5 sm:p-2 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors duration-150 cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
                <button
                  type="button"
                  disabled={authLoading}
                  onClick={() => {
                    if (websiteActions) {
                      websiteActions.openLogin("login");
                      return;
                    }
                    window.dispatchEvent(new CustomEvent("app:open-login", { detail: { mode: "login" } }));
                  }}
                  className="px-2 sm:px-2.5 py-1.5 sm:py-2 rounded-lg text-xs sm:text-[13px] font-medium text-slate-700 hover:text-slate-950 hover:bg-slate-100 transition-colors duration-150 inline-flex items-center gap-1 cursor-pointer disabled:opacity-50 whitespace-nowrap shrink-0"
                >
                  <LogIn className="w-3.5 h-3.5 text-sky-700 hidden sm:inline-block" />
                  <span>登录</span>
                </button>
                <button
                  type="button"
                  disabled={authLoading}
                  onClick={() => {
                    if (websiteActions) {
                      websiteActions.openLogin("register");
                      return;
                    }
                    window.dispatchEvent(new CustomEvent("app:open-register"));
                  }}
                  className="px-2 sm:px-2.5 py-1.5 sm:py-2 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs sm:text-[13px] font-medium text-slate-800 transition-colors duration-150 cursor-pointer disabled:opacity-50 whitespace-nowrap shrink-0"
                >
                  注册
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={() => handleEnterWorkspace("m1")}
              className="px-3 sm:px-4 py-1.5 sm:py-2 rounded-lg bg-sky-700 text-white hover:bg-sky-800 font-semibold text-xs sm:text-[13px] tracking-tight transition-colors duration-150 inline-flex items-center gap-1 sm:gap-1.5 cursor-pointer whitespace-nowrap shrink-0 shadow-sm"
            >
              <span>{hasPaidAccess ? "进入工作台" : "免费体验 M1"}</span>
              <ArrowRight className="w-3.5 h-3.5 hidden sm:inline-block" />
            </button>
          </div>
        </div>

        {/* Compact mobile & tablet sub-nav bar */}
        <div className="lg:hidden border-t border-slate-200 px-4 sm:px-8 py-2 flex items-center gap-6 overflow-x-auto text-xs bg-white">
          {navItems.map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={item.onClick}
              className={`whitespace-nowrap shrink-0 py-0.5 transition-colors cursor-pointer ${
                item.active
                  ? "text-slate-950 font-semibold border-b-2 border-sky-700"
                  : "text-slate-600 hover:text-slate-950"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </header>

      {/* Signed-in utility strip placed cleanly beneath the public header */}
      {session && (
        <div className="border-b border-slate-200 bg-slate-50 text-xs">
          <div className="max-w-7xl mx-auto px-5 sm:px-8 py-2 flex flex-wrap items-center justify-between gap-3">
            <div className="font-mono text-slate-500 text-[11px] flex flex-wrap items-center gap-2">
              <span className="text-slate-900 font-medium">{accountLabel}</span>
              <span aria-hidden="true">·</span>
              <span className={hasPaidAccess ? "text-emerald-700 font-medium" : "text-sky-700 font-medium"}>
                {session.accessTier === "single_course"
                  ? "单课专题权益已开通"
                  : hasPaidAccess
                  ? "全课权限已开通"
                  : session.hasExpiredPaidEntitlement
                  ? "订阅已到期（我的知识库仍可完整访问与导出）"
                  : "M1 免费体验权益"}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-4 text-[11.5px] font-medium text-slate-600">
              <button
                type="button"
                onClick={handleGoVault}
                className="hover:text-slate-950 transition-colors cursor-pointer whitespace-nowrap"
              >
                我的知识库
              </button>
              {(onEnterProjects || websiteActions) && (
                <button
                  type="button"
                  onClick={() => {
                    if (onEnterProjects) {
                      onEnterProjects();
                      return;
                    }
                    if (websiteActions) {
                      websiteActions.enterProjects();
                      return;
                    }
                    window.dispatchEvent(new CustomEvent("app:enter-workspace", {
                      detail: { moduleId: undefined, subView: "projects" },
                    }));
                  }}
                  className="text-sky-700 hover:text-sky-800 transition-colors cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap"
                >
                  <span>实操工作台</span>
                  {displayedUnreadCount > 0 && (
                    <span className="rounded bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 text-[10px] font-mono text-emerald-700 tabular-nums">
                      更新 {displayedUnreadCount}
                    </span>
                  )}
                </button>
              )}
              <button
                type="button"
                onClick={handleOpenBilling}
                className="hover:text-slate-950 transition-colors cursor-pointer whitespace-nowrap"
              >
                权益与订单
              </button>
              {session.cohortEnrolled &&
                (onOpenCohortPanel || websiteActions?.enterCohortPanel) && (
                <button
                  type="button"
                  onClick={() => {
                    if (onOpenCohortPanel) {
                      onOpenCohortPanel();
                      return;
                    }
                    websiteActions?.enterCohortPanel();
                  }}
                  className="text-emerald-700 hover:text-emerald-800 transition-colors cursor-pointer whitespace-nowrap"
                >
                  我的实战营任务
                </button>
              )}
              {(session.isInstructorOrTa || session.isAdmin) &&
                (onOpenInstructorCockpit || websiteActions?.enterInstructorCockpit) && (
                <button
                  type="button"
                  onClick={() => {
                    if (onOpenInstructorCockpit) {
                      onOpenInstructorCockpit();
                      return;
                    }
                    websiteActions?.enterInstructorCockpit();
                  }}
                  className="text-violet-700 hover:text-violet-800 transition-colors cursor-pointer whitespace-nowrap"
                >
                  主讲人控制台
                </button>
              )}
              {session.isAdmin &&
                (onOpenAdminConsole || websiteActions?.enterAdminConsole) && (
                <button
                  type="button"
                  onClick={() => {
                    if (onOpenAdminConsole) {
                      onOpenAdminConsole();
                      return;
                    }
                    websiteActions?.enterAdminConsole();
                  }}
                  className="text-amber-700 hover:text-amber-800 transition-colors cursor-pointer whitespace-nowrap"
                >
                  教务后台
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
