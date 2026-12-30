import type { BambooStateStats } from "@/data/bambooStateStats";

type StateMetricCardProps = {
  state: BambooStateStats | null;
  geoName?: string;
  variant?: "floating" | "panel";
  style?: React.CSSProperties;
  className?: string;
};

export function StateMetricCard({
  state,
  geoName,
  variant = "panel",
  style,
  className = "",
}: StateMetricCardProps) {
  const displayName = state?.name ?? geoName ?? "Select a state";
  const wrapperClass =
    variant === "floating"
      ? `pointer-events-none fixed z-[60] w-72 rounded-lg border border-border bg-card shadow-card overflow-hidden ${className}`
      : `rounded-lg border border-border bg-card shadow-soft overflow-hidden ${className}`;

  return (
    <div className={wrapperClass} style={style}>
      <div className="mega-menu-accent" />
      <div className="bg-primary px-4 py-3 text-primary-foreground">
        <h3 className="font-display font-bold">{displayName}</h3>
        {state && (
          <span className="mt-1 inline-block rounded bg-gradient-mitra px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-forest">
            {state.hasCoverage ? "NBM implementing State/UT" : "Not listed as an implementing State/UT"}
          </span>
        )}
      </div>
      <div className="p-4 text-sm text-muted-foreground">
        State-wise progress figures are not available in this public dashboard.
      </div>
    </div>
  );
}
