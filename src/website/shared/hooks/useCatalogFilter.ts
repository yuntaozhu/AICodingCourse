import { useCallback, useEffect, useMemo, useState } from "react";

export interface UseCatalogFilterOptions<TItem, TFilters extends Record<string, string>> {
  items: readonly TItem[];
  initialFilters: TFilters;
  initialQuery?: string;
  queryParamKey?: string;
  predicate: (item: TItem, filters: TFilters, normalizedQuery: string) => boolean;
  onSyncFromUrl?: (params: URLSearchParams) => Partial<TFilters>;
}

/**
 * 通用目录筛选 Hook：统一关键词搜索、多维状态筛选与 URL 查询参数同步。
 */
export function useCatalogFilter<TItem, TFilters extends Record<string, string>>({
  items,
  initialFilters,
  initialQuery = "",
  queryParamKey = "q",
  predicate,
  onSyncFromUrl,
}: UseCatalogFilterOptions<TItem, TFilters>) {
  const [query, setQuery] = useState<string>(() => {
    if (initialQuery) return initialQuery;
    if (typeof window === "undefined" || !queryParamKey) return "";
    return new URLSearchParams(window.location.search).get(queryParamKey) || "";
  });

  const [filters, setFilters] = useState<TFilters>(initialFilters);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const handlePopState = () => {
      const params = new URLSearchParams(window.location.search);
      if (queryParamKey) {
        setQuery(params.get(queryParamKey) || "");
      }
      if (onSyncFromUrl) {
        const synced = onSyncFromUrl(params);
        setFilters((prev) => ({ ...prev, ...synced }));
      }
    };
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, [queryParamKey, onSyncFromUrl]);

  const setFilter = useCallback(<K extends keyof TFilters>(key: K, value: TFilters[K]) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  }, []);

  const resetAll = useCallback(() => {
    setQuery("");
    setFilters(initialFilters);
  }, [initialFilters]);

  const filteredItems = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return items.filter((item) => predicate(item, filters, normalized));
  }, [items, filters, query, predicate]);

  return {
    query,
    setQuery,
    filters,
    setFilter,
    setFilters,
    resetAll,
    filteredItems,
  };
}
