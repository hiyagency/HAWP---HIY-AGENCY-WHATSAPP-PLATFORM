import type { Metadata } from "next";
import {
  CheckCircle2,
  Circle,
  MessagesSquare,
  Megaphone,
  Users,
  Send,
} from "lucide-react";

import { getActiveWorkspace } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { PageHeader } from "@/components/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const metadata: Metadata = { title: "Overview" };

async function countFor(table: string, workspaceId: string): Promise<number> {
  const supabase = await createClient();
  const { count } = await supabase
    .from(table)
    .select("id", { count: "exact", head: true })
    .eq("workspace_id", workspaceId);
  return count ?? 0;
}

export default async function DashboardPage() {
  const active = await getActiveWorkspace();
  const workspaceId = active?.workspaces.id ?? "";

  const [contacts, conversations, campaigns, messages] = await Promise.all([
    countFor("contacts", workspaceId),
    countFor("conversations", workspaceId),
    countFor("campaigns", workspaceId),
    countFor("messages", workspaceId),
  ]);

  const stats = [
    { label: "Contacts", value: contacts, icon: Users },
    { label: "Conversations", value: conversations, icon: MessagesSquare },
    { label: "Campaigns", value: campaigns, icon: Megaphone },
    { label: "Messages", value: messages, icon: Send },
  ];

  const setup = [
    { label: "Workspace created", done: true },
    { label: "Connect your WhatsApp number", done: false, note: "Next" },
    { label: "Create your first message template", done: false },
    { label: "Invite your team", done: false },
  ];

  return (
    <>
      <PageHeader
        title={`Welcome${active ? `, ${active.workspaces.name}` : ""}`}
        description="Your WhatsApp platform at a glance."
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((s) => (
          <Card key={s.label}>
            <CardContent className="flex items-center justify-between">
              <div>
                <p className="text-muted-foreground text-sm">{s.label}</p>
                <p className="mt-1 text-2xl font-semibold tabular-nums">
                  {s.value}
                </p>
              </div>
              <div className="bg-accent text-accent-foreground flex size-10 items-center justify-center rounded-lg">
                <s.icon className="size-5" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Finish setting up</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          {setup.map((step) => (
            <div key={step.label} className="flex items-center gap-3">
              {step.done ? (
                <CheckCircle2 className="text-primary size-5 shrink-0" />
              ) : (
                <Circle className="text-muted-foreground/50 size-5 shrink-0" />
              )}
              <span
                className={step.done ? "text-muted-foreground line-through" : ""}
              >
                {step.label}
              </span>
              {step.note && (
                <span className="bg-accent text-accent-foreground ml-auto rounded-full px-2 py-0.5 text-xs font-medium">
                  {step.note}
                </span>
              )}
            </div>
          ))}
        </CardContent>
      </Card>
    </>
  );
}
