import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { useAuth } from "@/lib/auth";
import { listMonthlyEntriesForState, reviewEntries, updateEntryStatus } from "@/lib/portal-data";
import { AuthGuard } from "@/components/AuthGuard";
import { getActivityCapacityUnit, getStatusLabel, getStatusColor, ENTRY_STATUS } from "@/data/dropdowns";
import { CheckCircle, Download, Eye, Maximize2, Minimize2, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { toast } from "sonner";
import { CommentsDrawer } from "@/components/portal/CommentsDrawer";
import { EntryDetailDialog } from "@/components/portal/EntryDetailDialog";
import { ReviewerSheetView } from "@/components/portal/ReviewerSheetView";
import {
  EntryCommentsButton,
  entryCommentCount,
  entryNeedsCommentHighlight,
  entryRowCommentHighlightClass,
} from "@/components/portal/EntryCommentsButton";
import { PeriodFilter } from "@/components/portal/PeriodFilter";
import { PortalTablePagination } from "@/components/portal/PortalTablePagination";
import { useClientPagination } from "@/hooks/useClientPagination";
import {
  formatMonthYear,
  indiaYearMonth,
  mergeReportingPeriods,
  monthAfterYearChange,
  periodDate,
  type ReportingPeriods,
} from "@/lib/reporting-period";
import { formatPortalDateTime } from "@/lib/portal-datetime";
import * as XLSX from "xlsx";

export const Route = createFileRoute("/portal/reviewer")({
  component: ReviewerPortal,
});

function isEntryReviewable(status: string) {
  return status === ENTRY_STATUS.SUBMITTED || status === ENTRY_STATUS.UNDER_REVIEW;
}

function ReviewerPortal() {
  return (
    <AuthGuard allowedRoles={["state_reviewer"]}>
      <ReviewerDashboard />
    </AuthGuard>
  );
}

function ReviewerDashboard() {
  const { profile, stateName } = useAuth();
  const [entries, setEntries] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const opened = indiaYearMonth();
  const [year, setYear] = useState(opened.year);
  const [month, setMonth] = useState<number | null>(opened.month);
  const [periods, setPeriods] = useState<ReportingPeriods>(() => mergeReportingPeriods([]));
  
  const [selectedEntryId, setSelectedEntryId] = useState<string | null>(null);
  const [isCommentsOpen, setIsCommentsOpen] = useState(false);
  const [viewingEntry, setViewingEntry] = useState<Record<string, unknown> | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(() => new Set());
  const [deciding, setDeciding] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);

  const fetchEntries = async () => {
    if (!profile?.state_code) return;
    setLoading(true);
    try {
      const data = await listMonthlyEntriesForState(profile.state_code, { excludeDraft: true, year, month });
      setEntries(data.entries || []);
      setPeriods(data.periods);
    } catch (error) {
      toast.error("Failed to fetch entries");
      console.error(error);
    }
    setLoading(false);
  };

  useEffect(() => {
    void fetchEntries();
  }, [profile?.state_code, year, month]);

  const onYearChange = (nextYear: number) => {
    setMonth((currentMonth) => monthAfterYearChange(nextYear, currentMonth, periods));
    setYear(nextYear);
  };

  const updateStatus = async (id: string, status: string) => {
    try {
      await updateEntryStatus(id, status);
      toast.success(`Entry marked as ${getStatusLabel(status)}`);
      setSelectedIds((prev) => {
        if (!prev.has(id)) return prev;
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
      await fetchEntries();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to update status");
    }
  };

  const decideEntries = async (ids: string[], status: string) => {
    if (ids.length === 0) {
      toast.info("No entries selected to review");
      return;
    }
    setDeciding(true);
    try {
      const result = await reviewEntries(ids, status);
      const count = result.updated;
      const label = getStatusLabel(status).toLowerCase();
      toast.success(`${count} ${count === 1 ? "entry" : "entries"} ${label}.`);
      setSelectedIds(new Set());
      await fetchEntries();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to update entries");
    } finally {
      setDeciding(false);
    }
  };

  const pendingCount = entries.filter(e => e.status === ENTRY_STATUS.SUBMITTED || e.status === ENTRY_STATUS.UNDER_REVIEW).length;
  const approvedCount = entries.filter(e => e.status === ENTRY_STATUS.APPROVED).length;

  const {
    page,
    setPage,
    pageSize,
    totalPages,
    paginatedItems,
    rowOffset,
    total: entryTotal,
  } = useClientPagination(entries, [year, month]);

  const reviewableOnPage = useMemo(
    () => paginatedItems.filter((entry) => isEntryReviewable(entry.status)),
    [paginatedItems],
  );
  const allReviewableOnPageSelected =
    reviewableOnPage.length > 0 && reviewableOnPage.every((entry) => selectedIds.has(entry.id));
  const selectedReviewableCount = useMemo(
    () => entries.filter((entry) => selectedIds.has(entry.id) && isEntryReviewable(entry.status)).length,
    [entries, selectedIds],
  );
  const tableColSpan = (month == null ? 9 : 8) + 1;

  function toggleEntrySelection(id: string, checked: boolean) {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (checked) next.add(id);
      else next.delete(id);
      return next;
    });
  }

  function toggleSelectAllOnPage(checked: boolean) {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      for (const entry of reviewableOnPage) {
        if (checked) next.add(entry.id);
        else next.delete(entry.id);
      }
      return next;
    });
  }

  const openEntry = (entry: Record<string, unknown>) => {
    setViewingEntry(entry);
    setDetailOpen(true);
  };

  const exportToExcel = () => {
    if (entries.length === 0) return;
    const blank = (value: unknown) => (value == null || value === "" ? "" : value);
    const rows = entries.map((entry) => {
      const submitted = entry.submitted_at ? formatPortalDateTime(String(entry.submitted_at)) : "";
      return {
        Beneficiary: blank(entry.beneficiary_name),
        Status: getStatusLabel(String(entry.status ?? "")),
        Month: formatMonthYear(entry.month_year),
        Activity: blank(entry.activity),
        Type: blank(entry.beneficiary_type),
        "Father / husband": blank(entry.father_husband_name),
        Gender: blank(entry.gender),
        Age: blank(entry.age),
        Category: blank(entry.category),
        Mobile: blank(entry.mobile),
        District: blank(entry.district),
        Block: blank(entry.block),
        Village: blank(entry.village),
        State: blank(entry.state),
        PIN: blank(entry.pin_code),
        "Investment (lakhs)": blank(entry.total_project_investment_lakhs),
        "Center share (lakhs)": blank(entry.center_share_lakhs),
        "State share (lakhs)": blank(entry.state_share_lakhs),
        Capacity: blank(entry.total_capacity),
        "Capacity unit": getActivityCapacityUnit(String(entry.activity ?? "")) ?? "",
        "Total males": blank(entry.total_males),
        "Total females": blank(entry.total_females),
        Employment: blank(entry.employment_generated),
        Submitted: submitted === "—" ? "" : submitted,
        "Submitted by": blank(entry.submitted_by_name),
      };
    });
    const worksheet = XLSX.utils.json_to_sheet(rows);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Review_Queue");
    const period = month == null ? `${year}_all` : periodDate(year, month).slice(0, 7);
    const statePart = (stateName ?? "State").replace(/\s+/g, "_");
    XLSX.writeFile(workbook, `NBM_Review_Queue_${statePart}_${period}.xlsx`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <h1 className="text-2xl font-bold text-foreground tracking-tight">Reviewer Dashboard</h1>
          <p className="text-muted-foreground">Welcome, {profile?.full_name} ({stateName})</p>
        </div>
        <PeriodFilter
          year={year}
          month={month}
          periods={periods}
          onYearChange={onYearChange}
          onMonthChange={setMonth}
        />
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-card border border-border p-4 rounded-xl shadow-sm">
          <div className="text-sm font-medium text-muted-foreground">Total Submitted</div>
          <div className="text-2xl font-bold mt-1">{entries.length}</div>
        </div>
        <div className="bg-card border border-amber-200 p-4 rounded-xl shadow-sm bg-amber-50/50">
          <div className="text-sm font-medium text-amber-700">Pending Review</div>
          <div className="text-2xl font-bold mt-1 text-amber-800">{pendingCount}</div>
        </div>
        <div className="bg-card border border-emerald-200 p-4 rounded-xl shadow-sm bg-emerald-50/50">
          <div className="text-sm font-medium text-emerald-700">Approved</div>
          <div className="text-2xl font-bold mt-1 text-emerald-800">{approvedCount}</div>
        </div>
      </div>

      <div className="bg-card border border-border rounded-xl shadow-sm overflow-hidden flex flex-col">
        <div className="flex flex-col gap-2 p-4 border-b border-border bg-muted/20 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="font-semibold">Review Queue</h2>
          <div className="flex flex-wrap items-center gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={() => setSheetOpen((open) => !open)}
              aria-pressed={sheetOpen}
            >
              {sheetOpen ? <Minimize2 className="mr-2 h-4 w-4" /> : <Maximize2 className="mr-2 h-4 w-4" />}
              {sheetOpen ? "Collapse" : "Expand"}
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={exportToExcel}
              disabled={loading || entries.length === 0}
            >
              <Download className="mr-2 h-4 w-4" /> Export
            </Button>
            <Button
              size="sm"
              onClick={() =>
                void decideEntries(
                  entries
                    .filter((entry) => selectedIds.has(entry.id) && isEntryReviewable(entry.status))
                    .map((entry) => entry.id),
                  ENTRY_STATUS.APPROVED,
                )
              }
              disabled={deciding || selectedReviewableCount === 0}
            >
              {deciding ? "Updating..." : `Approve (${selectedReviewableCount})`}
            </Button>
            <Button
              size="sm"
              variant="outline"
              className="border-red-200 text-red-700 hover:bg-red-50"
              onClick={() =>
                void decideEntries(
                  entries
                    .filter((entry) => selectedIds.has(entry.id) && isEntryReviewable(entry.status))
                    .map((entry) => entry.id),
                  ENTRY_STATUS.DECLINED,
                )
              }
              disabled={deciding || selectedReviewableCount === 0}
            >
              Decline ({selectedReviewableCount})
            </Button>
            <Button
              size="sm"
              variant="secondary"
              onClick={() =>
                void decideEntries(
                  entries.filter((entry) => isEntryReviewable(entry.status)).map((entry) => entry.id),
                  ENTRY_STATUS.APPROVED,
                )
              }
              disabled={deciding || pendingCount === 0}
            >
              Approve All
            </Button>
          </div>
        </div>
        
        {sheetOpen ? (
          <ReviewerSheetView
            entries={paginatedItems}
            rowOffset={rowOffset}
            loading={loading}
            deciding={deciding}
            selectedIds={selectedIds}
            onOpenEntry={openEntry}
            onToggleEntry={toggleEntrySelection}
            onToggleAll={toggleSelectAllOnPage}
            isReviewable={isEntryReviewable}
          />
        ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left whitespace-nowrap">
            <thead className="text-xs text-muted-foreground uppercase bg-muted/40">
              <tr>
                <th className="w-10 px-3 py-3 font-medium">
                  <Checkbox
                    checked={allReviewableOnPageSelected}
                    onCheckedChange={(value) => toggleSelectAllOnPage(value === true)}
                    disabled={reviewableOnPage.length === 0 || deciding}
                    aria-label="Select all entries awaiting review on this page"
                  />
                </th>
                <th className="px-4 py-3 font-medium">S.No</th>
                {month == null ? <th className="px-4 py-3 font-medium">Month</th> : null}
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Activity</th>
                <th className="px-4 py-3 font-medium">Beneficiary</th>
                <th className="px-4 py-3 font-medium">Submitted</th>
                <th className="px-4 py-3 font-medium">Submitted by</th>
                <th className="px-4 py-3 font-medium">Investment</th>
                <th className="px-4 py-3 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {loading ? (
                <tr>
                  <td colSpan={tableColSpan} className="px-4 py-8 text-center text-muted-foreground">Loading queue...</td>
                </tr>
              ) : entries.length === 0 ? (
                <tr>
                  <td colSpan={tableColSpan} className="px-4 py-8 text-center text-muted-foreground">No submissions to review.</td>
                </tr>
              ) : (
                paginatedItems.map((entry, idx) => (
                  <tr
                    key={entry.id}
                    title="Double-click to view the full entry"
                    className={`cursor-pointer transition-colors hover:bg-muted/30 ${entryRowCommentHighlightClass(entryNeedsCommentHighlight(entry))}`}
                    onDoubleClick={() => openEntry(entry)}
                  >
                    <td className="px-3 py-3" onDoubleClick={(event) => event.stopPropagation()}>
                      <Checkbox
                        checked={selectedIds.has(entry.id)}
                        onCheckedChange={(value) => toggleEntrySelection(entry.id, value === true)}
                        disabled={!isEntryReviewable(entry.status) || deciding}
                        aria-label={`Select entry ${rowOffset + idx + 1} for review`}
                      />
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">{rowOffset + idx + 1}</td>
                    {month == null ? <td className="px-4 py-3 text-muted-foreground">{formatMonthYear(entry.month_year)}</td> : null}
                    <td className="px-4 py-3">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-muted ${getStatusColor(entry.status)} bg-opacity-20`}>
                        {getStatusLabel(entry.status)}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-medium truncate max-w-[200px]" title={entry.activity}>{entry.activity}</td>
                    <td className="px-4 py-3">{entry.beneficiary_name}</td>
                    <td className="px-4 py-3 text-muted-foreground whitespace-normal">
                      {formatPortalDateTime(entry.submitted_at)}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {entry.submitted_by_name ?? "—"}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {entry.total_project_investment_lakhs ? `₹${entry.total_project_investment_lakhs} L` : '-'}
                    </td>
                    <td
                      className="px-4 py-3 text-right space-x-1"
                      onDoubleClick={(event) => event.stopPropagation()}
                    >
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-primary hover:bg-secondary"
                        title="View full entry"
                        aria-label={`View full entry for ${entry.beneficiary_name}`}
                        onClick={() => openEntry(entry)}
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                      <EntryCommentsButton
                        count={entryCommentCount(entry)}
                        highlightUnresolved={entryNeedsCommentHighlight(entry)}
                        onClick={() => {
                          setSelectedEntryId(entry.id);
                          setIsCommentsOpen(true);
                        }}
                      />
                      
                      {entry.status === ENTRY_STATUS.SUBMITTED || entry.status === ENTRY_STATUS.UNDER_REVIEW ? (
                        <>
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="h-8 w-8 text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50"
                            title="Approve"
                            onClick={() => updateStatus(entry.id, ENTRY_STATUS.APPROVED)}
                          >
                            <CheckCircle className="h-4 w-4" />
                          </Button>
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="h-8 w-8 text-red-600 hover:text-red-700 hover:bg-red-50"
                            title="Decline"
                            onClick={() => updateStatus(entry.id, ENTRY_STATUS.DECLINED)}
                          >
                            <XCircle className="h-4 w-4" />
                          </Button>
                        </>
                      ) : null}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        )}
        <PortalTablePagination
          page={page}
          totalPages={totalPages}
          total={entryTotal}
          pageSize={pageSize}
          onPageChange={setPage}
          disabled={loading}
        />
      </div>

      <EntryDetailDialog
        entry={viewingEntry}
        open={detailOpen}
        onOpenChange={setDetailOpen}
      />

      <CommentsDrawer
        entryId={selectedEntryId}
        isOpen={isCommentsOpen}
        onClose={() => {
          setIsCommentsOpen(false);
          setSelectedEntryId(null);
        }}
        onCommentsChange={() => void fetchEntries()}
      />
    </div>
  );
}
