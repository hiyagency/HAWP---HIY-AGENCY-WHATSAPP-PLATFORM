import type { Metadata } from "next";
import { Megaphone } from "lucide-react";

import { PageHeader } from "@/components/page-header";
import { EmptyState } from "@/components/empty-state";

export const metadata: Metadata = { title: "Campaigns" };

export default function CampaignsPage() {
  return (
    <>
      <PageHeader
        title="Campaigns"
        description="Compliant, template-based broadcast campaigns with delivery reports."
      />
      <EmptyState
        icon={Megaphone}
        title="No campaigns yet"
        description="Create a campaign from an approved message template, pick an audience, and schedule it. Campaigns, scheduling and reports arrive in M4."
      />
    </>
  );
}
