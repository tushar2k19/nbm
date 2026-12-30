import { Checkbox } from "@/components/ui/checkbox";
import { getActivityCapacityUnit, getStatusColor, getStatusLabel } from "@/data/dropdowns";
import { getStateName } from "@/data/indianStates";
import { formatPortalDateTime } from "@/lib/portal-datetime";
import { formatMonthYear } from "@/lib/reporting-period";

type SheetSelection = {
  selectedIds: Set<string>;
  busy?: boolean;
  isSelectable: (status: string) => boolean;
  onToggleEntry: (id: string, checked: boolean) => void;
  onToggleAll: (checked: boolean) => void;
  selectAllLabel: string;
  rowLabel: (serial: number) => string;
};

type PortalEntrySheetProps = {
  entries: Record<string, unknown>[];
  rowOffset?: number;
  loading: boolean;
  loadingMessage?: string;
  emptyMessage?: string;
  /** Show the mission state as a scrolling column. Used on the central sheet. */
  showReportingState?: boolean;
  /** Hide on the central sheet — those rows are already approved. */
  showStatus?: boolean;
  selection?: SheetSelection;
  onOpenEntry?: (entry: Record<string, unknown>) => void;
};

function cell(value: unknown): string {
  if (value == null || value === "") return "—";
  return String(value);
}

const HEAD =
  "sticky top-0 z-20 border-b border-r border-t border-border bg-muted px-2 py-2 text-left text-[11px] font-semibold uppercase tracking-wide text-muted-foreground";
const BODY = "border-b border-r border-border px-2 py-1.5 align-top text-foreground";

export function PortalEntrySheet({
  entries,
  rowOffset = 0,
  loading,
  loadingMessage = "Loading entries...",
  emptyMessage = "No entries to show.",
  showReportingState = false,
  showStatus = true,
  selection,
  onOpenEntry,
}: PortalEntrySheetProps) {
  const selectable = selection
    ? entries.filter((entry) => selection.isSelectable(cell(entry.status)))
    : [];
  const allSelectableSelected =
    selectable.length > 0 && selectable.every((entry) => selection?.selectedIds.has(String(entry.id)));

  const columnCount =
    24 + (selection ? 1 : 0) + (showReportingState ? 1 : 0) - (showStatus ? 0 : 1);
  const nameLeft = selection ? "left-[5.5rem]" : "left-12";

  return (
    <div className="max-h-[70vh] overflow-auto">
      <table className="w-max min-w-full border-separate border-spacing-0 text-xs whitespace-nowrap">
        <thead>
          <tr>
            {selection ? (
              <th className={`${HEAD} sticky left-0 z-30 w-10 min-w-10 border-l bg-muted`}>
                <Checkbox
                  checked={allSelectableSelected}
                  onCheckedChange={(value) => selection.onToggleAll(value === true)}
                  disabled={selectable.length === 0 || selection.busy}
                  aria-label={selection.selectAllLabel}
                />
              </th>
            ) : null}
            <th
              className={`${HEAD} sticky z-30 w-12 min-w-12 bg-muted ${selection ? "left-10" : "left-0 border-l"}`}
            >
              S.No
            </th>
            <th className={`${HEAD} sticky ${nameLeft} z-30 min-w-40 bg-muted`}>Beneficiary</th>
            {showReportingState ? (
              <th className={HEAD}>Reporting state</th>
            ) : null}
            {showStatus ? <th className={HEAD}>Status</th> : null}
            <th className={HEAD}>Month</th>
            <th className={HEAD}>Activity</th>
            <th className={HEAD}>Type</th>
            <th className={HEAD}>Father / husband</th>
            <th className={HEAD}>Gender</th>
            <th className={HEAD}>Age</th>
            <th className={HEAD}>Category</th>
            <th className={HEAD}>Mobile</th>
            <th className={HEAD}>District</th>
            <th className={HEAD}>Block</th>
            <th className={HEAD}>Village</th>
            <th className={HEAD}>State</th>
            <th className={HEAD}>PIN</th>
            <th className={HEAD}>Investment (lakhs)</th>
            <th className={HEAD}>Center share (lakhs)</th>
            <th className={HEAD}>State share (lakhs)</th>
            <th className={HEAD}>Capacity</th>
            <th className={HEAD}>Capacity unit</th>
            <th className={HEAD}>Employment</th>
            <th className={HEAD}>Submitted</th>
            <th className={HEAD}>Submitted by</th>
          </tr>
        </thead>
        <tbody>
          {loading ? (
            <tr>
              <td colSpan={columnCount} className="px-4 py-8 text-center text-muted-foreground">
                {loadingMessage}
              </td>
            </tr>
          ) : entries.length === 0 ? (
            <tr>
              <td colSpan={columnCount} className="px-4 py-8 text-center text-muted-foreground">
                {emptyMessage}
              </td>
            </tr>
          ) : (
            entries.map((entry, index) => {
              const id = String(entry.id);
              const serial = rowOffset + index + 1;
              const status = cell(entry.status);
              const canSelect = selection ? selection.isSelectable(status) : false;
              const stripe = index % 2 === 0 ? "bg-background" : "bg-muted";
              return (
                <tr
                  key={id}
                  title={onOpenEntry ? "Double-click to open this entry" : undefined}
                  className={`hover:bg-secondary/60 ${onOpenEntry ? "cursor-pointer" : ""} ${stripe}`}
                  onDoubleClick={onOpenEntry ? () => onOpenEntry(entry) : undefined}
                >
                  {selection ? (
                    <td
                      className={`${BODY} sticky left-0 z-10 w-10 min-w-10 border-l ${stripe}`}
                      onDoubleClick={(event) => event.stopPropagation()}
                    >
                      <Checkbox
                        checked={selection.selectedIds.has(id)}
                        onCheckedChange={(value) => selection.onToggleEntry(id, value === true)}
                        disabled={!canSelect || selection.busy}
                        aria-label={selection.rowLabel(serial)}
                      />
                    </td>
                  ) : null}
                  <td
                    className={`${BODY} sticky z-10 w-12 min-w-12 font-medium tabular-nums ${stripe} ${
                      selection ? "left-10" : "left-0 border-l"
                    }`}
                  >
                    {serial}
                  </td>
                  <td className={`${BODY} sticky ${nameLeft} z-10 min-w-40 font-medium ${stripe}`}>
                    {cell(entry.beneficiary_name)}
                  </td>
                  {showReportingState ? (
                    <td className={`${BODY} font-medium`}>
                      {cell(entry.state_code) === "—" ? "—" : getStateName(String(entry.state_code))}
                    </td>
                  ) : null}
                  {showStatus ? (
                    <td className={BODY}>
                      <span className={`inline-flex rounded-full bg-background px-2 py-0.5 text-[11px] font-medium ${getStatusColor(status)}`}>
                        {status === "—" ? "—" : getStatusLabel(status)}
                      </span>
                    </td>
                  ) : null}
                  <td className={BODY}>{formatMonthYear(entry.month_year) || "—"}</td>
                  <td className={`${BODY} font-medium`}>{cell(entry.activity)}</td>
                  <td className={BODY}>{cell(entry.beneficiary_type)}</td>
                  <td className={BODY}>{cell(entry.father_husband_name)}</td>
                  <td className={BODY}>{cell(entry.gender)}</td>
                  <td className={`${BODY} tabular-nums`}>{cell(entry.age)}</td>
                  <td className={BODY}>{cell(entry.category)}</td>
                  <td className={`${BODY} tabular-nums`}>{cell(entry.mobile)}</td>
                  <td className={BODY}>{cell(entry.district)}</td>
                  <td className={BODY}>{cell(entry.block)}</td>
                  <td className={BODY}>{cell(entry.village)}</td>
                  <td className={BODY}>{cell(entry.state)}</td>
                  <td className={`${BODY} tabular-nums`}>{cell(entry.pin_code)}</td>
                  <td className={`${BODY} tabular-nums`}>{cell(entry.total_project_investment_lakhs)}</td>
                  <td className={`${BODY} tabular-nums`}>{cell(entry.center_share_lakhs)}</td>
                  <td className={`${BODY} tabular-nums`}>{cell(entry.state_share_lakhs)}</td>
                  <td className={BODY}>{cell(entry.total_capacity)}</td>
                  <td className={BODY}>{getActivityCapacityUnit(cell(entry.activity)) ?? "—"}</td>
                  <td className={`${BODY} tabular-nums`}>{cell(entry.employment_generated)}</td>
                  <td className={BODY}>
                    {formatPortalDateTime(entry.submitted_at != null ? String(entry.submitted_at) : null)}
                  </td>
                  <td className={BODY}>{cell(entry.submitted_by_name)}</td>
                </tr>
              );
            })
          )}
        </tbody>
      </table>
    </div>
  );
}
