import { useEffect, useMemo, useState } from "react";

/** Portal tables, including the reviewer expanded sheet, always show 10 rows per page. */
export const PORTAL_PAGE_SIZE = 10;
export const PORTAL_PAGE_SIZE_OPTIONS = [PORTAL_PAGE_SIZE] as const;
export type PortalPageSize = (typeof PORTAL_PAGE_SIZE_OPTIONS)[number];
export const DEFAULT_PORTAL_PAGE_SIZE: PortalPageSize = PORTAL_PAGE_SIZE;

export function useClientPagination<T>(items: T[], resetDeps: readonly unknown[] = []) {
  const [page, setPage] = useState(0);
  const pageSize = DEFAULT_PORTAL_PAGE_SIZE;

  const total = items.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize) || 1);

  const resetKey = JSON.stringify(resetDeps);

  useEffect(() => {
    setPage(0);
  }, [resetKey, total]);

  useEffect(() => {
    if (page > totalPages - 1) {
      setPage(Math.max(0, totalPages - 1));
    }
  }, [page, totalPages]);

  const safePage = Math.min(page, totalPages - 1);

  const paginatedItems = useMemo(
    () => items.slice(safePage * pageSize, safePage * pageSize + pageSize),
    [items, safePage, pageSize],
  );

  return {
    page: safePage,
    setPage,
    pageSize,
    total,
    totalPages,
    paginatedItems,
    rowOffset: safePage * pageSize,
  };
}
