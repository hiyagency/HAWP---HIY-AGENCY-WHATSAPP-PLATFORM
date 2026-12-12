import { redirect } from "next/navigation";
import type { Metadata } from "next";

import { getSessionUser, getMemberships } from "@/lib/auth";
import { createWorkspaceAction } from "@/lib/actions/workspace";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SubmitButton } from "@/components/submit-button";

export const metadata: Metadata = { title: "Set up your workspace" };

export default async function OnboardingPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const user = await getSessionUser();
  if (!user) redirect("/login");

  const memberships = await getMemberships();
  if (memberships.length > 0) redirect("/dashboard");

  const { error } = await searchParams;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-xl">Name your workspace</CardTitle>
        <CardDescription>
          A workspace holds your WhatsApp account, contacts, conversations and
          campaigns.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {error && (
          <p className="bg-destructive/10 text-destructive mb-4 rounded-md px-3 py-2 text-sm">
            {error}
          </p>
        )}
        <form action={createWorkspaceAction} className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <Label htmlFor="name">Workspace name</Label>
            <Input
              id="name"
              name="name"
              type="text"
              placeholder="HIY Agency"
              defaultValue="HIY Agency"
              required
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="slug">URL slug (optional)</Label>
            <Input id="slug" name="slug" type="text" placeholder="hiy" />
            <p className="text-muted-foreground text-xs">
              Leave blank to generate one from the name.
            </p>
          </div>
          <SubmitButton className="mt-2 w-full">Create workspace</SubmitButton>
        </form>
      </CardContent>
    </Card>
  );
}
