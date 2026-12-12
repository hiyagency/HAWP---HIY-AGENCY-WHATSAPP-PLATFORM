import type { Metadata } from "next";

import { getSessionUser, getProfile, getActiveWorkspace } from "@/lib/auth";
import { PageHeader } from "@/components/page-header";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export const metadata: Metadata = { title: "Settings" };

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-4 py-2">
      <span className="text-muted-foreground text-sm">{label}</span>
      <span className="text-sm font-medium">{value}</span>
    </div>
  );
}

export default async function SettingsPage() {
  const [user, profile, active] = await Promise.all([
    getSessionUser(),
    getProfile(),
    getActiveWorkspace(),
  ]);

  return (
    <>
      <PageHeader
        title="Settings"
        description="Your workspace and account details."
      />

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Workspace</CardTitle>
            <CardDescription>
              WhatsApp connection and team settings land here soon.
            </CardDescription>
          </CardHeader>
          <CardContent className="divide-y">
            <Row label="Name" value={active?.workspaces.name ?? "—"} />
            <Row label="URL slug" value={active?.workspaces.slug ?? "—"} />
            <Row
              label="Status"
              value={
                <Badge variant="success" className="capitalize">
                  {active?.workspaces.status ?? "active"}
                </Badge>
              }
            />
            <Row
              label="Your role"
              value={
                <Badge variant="secondary" className="capitalize">
                  {active?.role ?? "—"}
                </Badge>
              }
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Your account</CardTitle>
            <CardDescription>Profile and sign-in details.</CardDescription>
          </CardHeader>
          <CardContent className="divide-y">
            <Row label="Name" value={profile?.full_name ?? "—"} />
            <Row label="Email" value={user?.email ?? "—"} />
            {profile?.is_super_admin && (
              <Row
                label="Access"
                value={<Badge>Agency super admin</Badge>}
              />
            )}
          </CardContent>
        </Card>
      </div>
    </>
  );
}
