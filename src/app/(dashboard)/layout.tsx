import * as React from "react";
import { redirect } from "next/navigation";

import { getSessionUser, getProfile, getActiveWorkspace } from "@/lib/auth";
import { Sidebar } from "@/components/app-shell/sidebar";
import { Topbar } from "@/components/app-shell/topbar";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getSessionUser();
  if (!user) redirect("/login");

  const active = await getActiveWorkspace();
  if (!active) redirect("/onboarding");

  const profile = await getProfile();
  const isSuperAdmin = profile?.is_super_admin ?? false;
  const userName = profile?.full_name || user.email || "User";

  return (
    <div className="flex min-h-dvh">
      <Sidebar isSuperAdmin={isSuperAdmin} />
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar
          workspaceName={active.workspaces.name}
          role={active.role}
          isSuperAdmin={isSuperAdmin}
          userName={userName}
          userEmail={user.email ?? ""}
        />
        <main className="flex-1 px-4 py-6 lg:px-8">
          <div className="mx-auto flex w-full max-w-6xl flex-col gap-6">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
