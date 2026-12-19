import type { ReactNode } from "react";
import WebsiteNavbar from "./WebsiteNavbar";
import { WebsiteActionsProvider } from "./WebsiteActionsContext";
import type { WebsitePageRoute } from "./routeRegistry";
import type { WebsiteActions } from "./websiteActionsCore";
import { usePendingAnchorScroll } from "./usePendingAnchorScroll";

interface WebsiteShellProps {
  activePage: WebsitePageRoute;
  actions: WebsiteActions;
  hideNavbar?: boolean;
  children: ReactNode;
}

function PendingAnchorConsumer({
  activePage,
  actions,
}: {
  activePage: WebsitePageRoute;
  actions: WebsiteActions;
}) {
  usePendingAnchorScroll(actions.pendingAnchorId, actions.consumePendingAnchor, activePage);
  return null;
}

export default function WebsiteShell({
  activePage,
  actions,
  hideNavbar = false,
  children,
}: WebsiteShellProps) {
  return (
    <WebsiteActionsProvider actions={actions}>
      <div className="min-h-screen">
        <PendingAnchorConsumer activePage={activePage} actions={actions} />
        {!hideNavbar && <WebsiteNavbar activePage={activePage} />}
        <div id="website-shell-root" tabIndex={-1} className="outline-none">
          {children}
        </div>
      </div>
    </WebsiteActionsProvider>
  );
}
