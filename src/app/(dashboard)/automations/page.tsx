import type { Metadata } from "next";
import { Workflow } from "lucide-react";

import { PageHeader } from "@/components/page-header";
import { EmptyState } from "@/components/empty-state";

export const metadata: Metadata = { title: "Automations" };

export default function AutomationsPage() {
  return (
    <>
      <PageHeader
        title="Automations"
        description="Keyword replies, business hours, follow-ups and the visual flow builder."
      />
      <EmptyState
        icon={Workflow}
        title="No automations yet"
        description="Build welcome messages, keyword replies and multi-step flows on a drag-and-drop canvas. The automation engine and flow builder arrive in M5."
      />
    </>
  );
}
