import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { MapPin } from "lucide-react";
import { PageHero } from "@/components/SiteLayout";
import { IndiaBambooMap } from "@/components/dashboard/IndiaBambooMap";
import { StateMetricCard } from "@/components/dashboard/StateMetricCard";
import { useHashScroll } from "@/hooks/useHashScroll";
import type { BambooStateStats } from "@/data/bambooStateStats";
export const Route = createFileRoute("/dashboard")({
  head: () => ({
    meta: [
      { title: "Dashboard | National Bamboo Mission" },
      {
        name: "description",
        content:
          "NBM implementation coverage across States and UTs. State-wise progress reporting is not connected.",
      },
    ],
  }),
  component: DashboardPage,
});

function DashboardPage() {
  const [selected, setSelected] = useState<BambooStateStats | null>(null);
  useHashScroll();

  return (
    <>
      <PageHero
        title="Dashboard"
        subtitle="National Bamboo Mission implementation coverage. State-wise progress figures are not available in this public dashboard."
      />
      <section className="mx-auto max-w-7xl px-4 py-12 space-y-10">
        {/* Map hero */}
        <div
          id="map"
          className="scroll-mt-28 bg-card border border-border rounded-lg shadow-soft overflow-hidden bamboo-texture-bg"
        >
          <div className="bg-primary text-primary-foreground px-5 py-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-saffron" />
              <span className="font-semibold font-display">Bamboo Coverage Across India</span>
            </div>
            <span className="text-xs opacity-80">Coverage map · Select a state for implementation status</span>
          </div>
          <div className="grid gap-6 p-5 lg:grid-cols-[1fr_320px]">
            <IndiaBambooMap
              selectedId={selected?.id ?? null}
              highlightedId={selected?.id ?? null}
              onSelect={setSelected}
            />
            <div className="hidden lg:block">
              <StateMetricCard state={selected} variant="panel" />
            </div>
          </div>
        </div>

        <div className="rounded-lg border border-border bg-card p-5 text-sm text-muted-foreground">
          State-wise plantation, nursery, beneficiary, and financial progress is not connected to
          this public dashboard. No progress figures are displayed.
        </div>
      </section>
    </>
  );
}
