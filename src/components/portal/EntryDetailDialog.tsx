import type { ReactNode } from "react";
import { CalendarDays, Clock3, UserRound } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { ENTRY_STATUS, getStatusLabel, getActivityCapacityUnit, isCapacityBuildingTraining } from "@/data/dropdowns";
import { formatPortalDateTime } from "@/lib/portal-datetime";
import { formatMonthYear } from "@/lib/reporting-period";

type EntryDetailDialogProps = {
  entry: Record<string, unknown> | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

function text(value: unknown): string {
  if (value == null || value === "") return "";
  return String(value);
}

function display(value: unknown): string {
  const raw = text(value).trim();
  return raw || "—";
}

function statusBadgeClass(status: string): string {
  switch (status) {
    case ENTRY_STATUS.APPROVED:
      return "border-emerald-200 bg-emerald-50 text-emerald-800";
    case ENTRY_STATUS.DECLINED:
      return "border-red-200 bg-red-50 text-red-800";
    case ENTRY_STATUS.SUBMITTED:
      return "border-amber-200 bg-amber-50 text-amber-800";
    case ENTRY_STATUS.UNDER_REVIEW:
      return "border-blue-200 bg-blue-50 text-blue-800";
    case ENTRY_STATUS.REVISION_REQUESTED:
      return "border-orange-200 bg-orange-50 text-orange-800";
    default:
      return "border-border bg-muted text-muted-foreground";
  }
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="overflow-hidden rounded-xl border border-border bg-card shadow-soft">
      <h3 className="border-b border-border bg-muted/30 px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-primary">
        {title}
      </h3>
      <div className="grid grid-cols-1 gap-3 p-4 sm:grid-cols-2 lg:grid-cols-3">{children}</div>
    </section>
  );
}

function Field({ label, value, wide = false }: { label: string; value: string; wide?: boolean }) {
  return (
    <div className={`rounded-lg border border-border bg-background px-3 py-2.5 ${wide ? "sm:col-span-2 lg:col-span-3" : ""}`}>
      <dt className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">{label}</dt>
      <dd className="mt-1 text-sm font-medium leading-snug text-foreground whitespace-normal break-words">
        {value}
      </dd>
    </div>
  );
}

function Metric({ label, value, suffix }: { label: string; value: string; suffix?: string }) {
  const empty = value === "—";
  return (
    <div className="rounded-xl border border-border bg-secondary/40 px-4 py-3">
      <div className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">{label}</div>
      <div className="mt-1 font-display text-2xl font-bold leading-none text-primary">
        {empty ? "—" : value}
        {!empty && suffix ? (
          <span className="ml-1 font-sans text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            {suffix}
          </span>
        ) : null}
      </div>
    </div>
  );
}

function Meta({ icon: Icon, label, value }: { icon: typeof CalendarDays; label: string; value: string }) {
  return (
    <div className="flex min-w-0 items-start gap-2">
      <Icon className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden />
      <div className="min-w-0">
        <div className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">{label}</div>
        <div className="truncate text-sm font-medium text-foreground">{value}</div>
      </div>
    </div>
  );
}

export function EntryDetailDialog({ entry, open, onOpenChange }: EntryDetailDialogProps) {
  const status = text(entry?.status);
  const activity = display(entry?.activity);
  const monthRaw = text(entry?.month_year);
  const monthLabel = monthRaw ? formatMonthYear(monthRaw) || monthRaw : "—";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[90vh] max-w-3xl flex-col gap-0 overflow-hidden p-0 sm:rounded-xl">
        <DialogHeader className="space-y-0 border-b border-border bg-secondary/50 px-6 py-5 pr-14 text-left">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-primary">Monthly entry</p>
          <div className="mt-1 flex flex-wrap items-start justify-between gap-3">
            <DialogTitle className="font-display text-2xl font-bold text-primary">
              {entry ? display(entry.beneficiary_name) : "Entry"}
            </DialogTitle>
            {status ? (
              <span className={`inline-flex shrink-0 items-center rounded-full border px-2.5 py-1 text-xs font-semibold ${statusBadgeClass(status)}`}>
                {getStatusLabel(status)}
              </span>
            ) : null}
          </div>
          <DialogDescription className="pt-1 text-sm text-foreground/80">{activity}</DialogDescription>
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            <Meta icon={CalendarDays} label="Reporting month" value={monthLabel} />
            <Meta
              icon={Clock3}
              label="Submitted"
              value={formatPortalDateTime(entry?.submitted_at != null ? String(entry.submitted_at) : null)}
            />
            <Meta icon={UserRound} label="Submitted by" value={display(entry?.submitted_by_name)} />
          </div>
        </DialogHeader>

        {entry ? (
          <div className="space-y-4 overflow-y-auto px-6 py-5">
            <Section title="Beneficiary">
              <Field label="Beneficiary type" value={display(entry.beneficiary_type)} wide={!isCapacityBuildingTraining(text(entry.activity))} />
              {!isCapacityBuildingTraining(text(entry.activity)) ? (
                <>
                  <Field label="Father's / husband's name" value={display(entry.father_husband_name)} />
                  <Field label="Gender" value={display(entry.gender)} />
                  <Field label="Age" value={display(entry.age)} />
                  <Field label="Category" value={display(entry.category)} />
                </>
              ) : null}
              <Field label="Mobile number" value={display(entry.mobile)} wide={isCapacityBuildingTraining(text(entry.activity))} />
            </Section>

            <Section title="Location">
              <Field label="District" value={display(entry.district)} />
              <Field label="Block" value={display(entry.block)} />
              <Field label="Village" value={display(entry.village)} />
              <Field label="State" value={display(entry.state)} />
              <Field label="PIN code" value={display(entry.pin_code)} />
            </Section>

            <section>
              <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-primary">
                Investment and progress
              </h3>
              <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
                <Metric label="Total investment" value={display(entry.total_project_investment_lakhs)} suffix="lakhs" />
                <Metric label="Center share" value={display(entry.center_share_lakhs)} suffix="lakhs" />
                <Metric label="State share" value={display(entry.state_share_lakhs)} suffix="lakhs" />
                <Metric
                  label={isCapacityBuildingTraining(text(entry.activity)) ? "Total participants" : "Total capacity"}
                  value={display(entry.total_capacity)}
                  suffix={getActivityCapacityUnit(text(entry.activity)) ?? undefined}
                />
                {isCapacityBuildingTraining(text(entry.activity)) ? (
                  <>
                    <Metric label="Total males" value={display(entry.total_males)} />
                    <Metric label="Total females" value={display(entry.total_females)} />
                  </>
                ) : (
                  <Metric label="Employment generated" value={display(entry.employment_generated)} />
                )}
              </div>
            </section>
          </div>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
