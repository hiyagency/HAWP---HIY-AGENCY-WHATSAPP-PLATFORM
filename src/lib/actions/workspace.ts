"use server";

import { redirect } from "next/navigation";

import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);
}

/**
 * Create the caller's workspace.
 *
 * The very first workspace in the system belongs to HIY: that user is elevated
 * to super admin and made owner via the service-role client (bypassing the
 * is_super_admin guard trigger). Everyone after that gets a normal workspace via
 * the create_workspace RPC, where they simply become owner.
 */
export async function createWorkspaceAction(formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const name = String(formData.get("name") ?? "").trim();
  if (!name) redirect("/onboarding?error=Workspace+name+is+required");
  const slug = slugify(String(formData.get("slug") ?? "") || name) || "workspace";

  const admin = createAdminClient();
  const { count, error: countError } = await admin
    .from("workspaces")
    .select("id", { count: "exact", head: true });

  if (countError) {
    redirect(`/onboarding?error=${encodeURIComponent(countError.message)}`);
  }

  if ((count ?? 0) === 0) {
    // First ever: HIY super-admin owner.
    await admin.from("profiles").update({ is_super_admin: true }).eq("id", user.id);

    const { data: ws, error: wsError } = await admin
      .from("workspaces")
      .insert({ name, slug, created_by: user.id })
      .select("id")
      .single();

    if (wsError || !ws) {
      redirect(`/onboarding?error=${encodeURIComponent(wsError?.message ?? "Failed")}`);
    }

    const { error: memberError } = await admin
      .from("workspace_members")
      .insert({ workspace_id: (ws as { id: string }).id, user_id: user.id, role: "owner" });

    if (memberError) {
      redirect(`/onboarding?error=${encodeURIComponent(memberError.message)}`);
    }
  } else {
    const { error } = await supabase.rpc("create_workspace", {
      p_name: name,
      p_slug: slug,
    });
    if (error) {
      redirect(`/onboarding?error=${encodeURIComponent(error.message)}`);
    }
  }

  redirect("/dashboard");
}
