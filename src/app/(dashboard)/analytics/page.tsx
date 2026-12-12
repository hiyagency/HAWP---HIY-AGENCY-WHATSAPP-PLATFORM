import type { Metadata } from "next";
import { BarChart3 } from "lucide-react";

import { PageHeader } from "@/components/page-header";
import { EmptyState } from "@/components/empty-state";

export const metadata: Metadata = { title: "Analytics" };

export default function AnalyticsPage() {
  return (
    <>
      <PageHeader
        title="Analytics"
        description="Delivery, read and response metrics across conversations and campaigns."
      />
      <EmptyState
        icon={BarChart3}
        title="Nothing to report yet"
        description="Analytics populate from real message and campaign activity — no fabricated numbers. Charts build out alongside M2–M4."
      />
    </>
  );
}
