import type { SupabaseClient } from "@supabase/supabase-js";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { TypedDatabase } from "@/lib/supabase/admin";
import type { AdminRole, AdminUserRow } from "@/lib/supabase/database.types";

export interface AdminSession {
  userId: string;
  email: string;
  fullName: string | null;
  role: AdminRole;
  adminUser: AdminUserRow;
}

export const ADMIN_ROLE_ORDER: Record<AdminRole, number> = {
  viewer: 0,
  editor: 1,
  admin: 2,
  super_admin: 3,
};

/**
 * Verifies the current Supabase Auth user and fetches their corresponding
 * public.admin_users record. Returns null if unauthenticated or unauthorized.
 */
export async function getAdminSession(): Promise<AdminSession | null> {
  if (typeof window !== "undefined") {
    throw new Error("getAdminSession() can only be called on the server.");
  }

  const rawClient = await createSupabaseServerClient();
  if (!rawClient) {
    return null;
  }
  const supabase = rawClient as unknown as SupabaseClient<TypedDatabase>;

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return null;
  }

  const { data: adminRow, error: adminError } = await supabase
    .from("admin_users")
    .select("*")
    .eq("id", user.id)
    .maybeSingle();

  if (adminError || !adminRow?.role) {
    return null;
  }

  return {
    userId: user.id,
    email: adminRow.email || user.email || "",
    fullName: adminRow.full_name,
    role: adminRow.role,
    adminUser: adminRow,
  };
}

/**
 * Enforces that the caller is an authenticated admin whose role is included
 * in `allowedRoles`. Throws an Error if unauthenticated or lacking permission.
 */
export async function requireAdminRole(
  allowedRoles: AdminRole[]
): Promise<AdminSession> {
  const session = await getAdminSession();

  if (!session) {
    throw new Error(
      "Unauthorized: Active Supabase administrator session is required."
    );
  }

  if (!allowedRoles.includes(session.role)) {
    throw new Error(
      `Forbidden: Role "${session.role}" cannot perform this action. Required: ${allowedRoles.join(", ")}.`
    );
  }

  return session;
}
