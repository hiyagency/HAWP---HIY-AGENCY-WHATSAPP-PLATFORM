import "server-only";

import { cache } from "react";

import { createClient } from "@/lib/supabase/server";

export type WorkspaceSummary = {
  id: string;
  name: string;
  slug: string;
  status: string;
};

export type Membership = {
  workspace_id: string;
  role: "owner" | "admin" | "agent";
  workspaces: WorkspaceSummary;
};

export type Profile = {
  id: string;
  full_name: string | null;
  avatar_url: string | null;
  is_super_admin: boolean;
};

/** The signed-in auth user, or null. Cached per request. */
export const getSessionUser = cache(async () => {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return user;
});

/** The signed-in user's profile row, or null. */
export const getProfile = cache(async (): Promise<Profile | null> => {
  const user = await getSessionUser();
  if (!user) return null;
  const supabase = await createClient();
  const { data } = await supabase
    .from("profiles")
    .select("id, full_name, avatar_url, is_super_admin")
    .eq("id", user.id)
    .single();
  return (data as Profile | null) ?? null;
});

/** All workspaces the user belongs to (RLS-scoped). */
export const getMemberships = cache(async (): Promise<Membership[]> => {
  const user = await getSessionUser();
  if (!user) return [];
  const supabase = await createClient();
  const { data } = await supabase
    .from("workspace_members")
    .select("workspace_id, role, workspaces(id, name, slug, status)")
    .order("created_at", { ascending: true });
  return (data ?? []) as unknown as Membership[];
});

/**
 * The active workspace. MVP: the user's first membership (HIY). A workspace
 * switcher lands when multi-tenant onboarding does (M10).
 */
export const getActiveWorkspace = cache(async (): Promise<Membership | null> => {
  const memberships = await getMemberships();
  return memberships[0] ?? null;
});
