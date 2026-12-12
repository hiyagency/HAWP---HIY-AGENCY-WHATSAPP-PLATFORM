import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Shield } from "lucide-react";

import { getProfile } from "@/lib/auth";
import { PageHeader } from "@/components/page-header";
import { EmptyState } from "@/components/empty-state";

export const metadata: Metadata = { title: "Agency Admin" };

export default async function AdminPage() {
  const profile = await getProfile();
  if (!profile?.is_super_admin) redirect("/dashboard");

  return (
    <>
      <PageHeader
        title="Agency Admin"
        description="HIY-only controls: client workspaces, plans, usage and audit logs."
      />
      <EmptyState
        icon={Shield}
        title="Super-admin console"
        description="Create and manage client workspaces, toggle features, monitor messaging and AI cost, and review audit logs. The agency console builds out in M8."
      />
    </>
  );
}
