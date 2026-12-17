import type { ReactNode } from "react";
import { WebsiteActionsContext, type WebsiteActions } from "./websiteActionsCore";

export function WebsiteActionsProvider({
  actions,
  children,
}: {
  actions: WebsiteActions;
  children: ReactNode;
}) {
  return (
    <WebsiteActionsContext.Provider value={actions}>
      {children}
    </WebsiteActionsContext.Provider>
  );
}
