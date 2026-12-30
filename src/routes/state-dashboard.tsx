import { createFileRoute } from "@tanstack/react-router";
import { PageHero } from "@/components/SiteLayout";
import { Link } from "@tanstack/react-router";
import { Building2, BarChart2 } from "lucide-react";

export const Route = createFileRoute("/state-dashboard")({
  head: () => ({
    meta: [
      { title: "State Dashboard | National Bamboo Mission" },
      {
        name: "description",
        content:
          "State Bamboo Mission MIS portal and analytics links for State Editors, Reviewers, and Central Officials.",
      },
    ],
  }),
  component: StateDashboardPage,
});

function StateDashboardPage() {
  return (
    <>
      <PageHero
        title="State Dashboard"
        subtitle="Access State Bamboo Mission MIS portals for monthly progress reporting and state-wise analytics."
      />
      <section className="mx-auto max-w-4xl px-4 py-10">
        <div className="grid gap-6 md:grid-cols-2">
          <div className="bg-card border border-border rounded-lg p-6 shadow-soft">
            <div className="flex items-center gap-2 mb-3">
              <Building2 className="h-5 w-5 text-saffron" aria-hidden />
              <h2 className="text-lg font-semibold text-primary">State &amp; Central MIS Portal</h2>
            </div>
            <p className="text-sm text-muted-foreground mb-4">
              State Editors, State Reviewers, and NBM Headquarters officials sign in via State Login
              to submit, review, and monitor monthly progress entries.
            </p>
            <Link
              to="/login"
              className="inline-flex items-center justify-center rounded bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90"
            >
              Go to State Login
            </Link>
          </div>

          <div className="bg-card border border-border rounded-lg p-6 shadow-soft">
            <div className="flex items-center gap-2 mb-3">
              <BarChart2 className="h-5 w-5 text-saffron" aria-hidden />
              <h2 className="text-lg font-semibold text-primary">National Analytics Hub</h2>
            </div>
            <p className="text-sm text-muted-foreground mb-4">
              Explore interactive state-wise bamboo plantation, accredited nursery, and processing
              unit statistics across India.
            </p>
            <Link
              to="/dashboard"
              className="inline-flex items-center justify-center rounded border border-primary px-4 py-2 text-sm font-semibold text-primary hover:bg-secondary"
            >
              Open Analytics Dashboard
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
