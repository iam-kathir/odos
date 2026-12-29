import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/supabase/database.types";

type AsRecord<T> = { [K in keyof T]: T[K] };

export type TypedDatabase = {
  public: {
    Tables: {
      [K in keyof Database["public"]["Tables"]]: {
        Row: AsRecord<Database["public"]["Tables"][K]["Row"]>;
        Insert: AsRecord<Database["public"]["Tables"][K]["Insert"]>;
        Update: AsRecord<Database["public"]["Tables"][K]["Update"]>;
        Relationships: [];
      };
    };
    Views: { [_ in never]: never };
    Functions: { [_ in never]: never };
    Enums: Database["public"]["Enums"];
    CompositeTypes: { [_ in never]: never };
  };
};

/**
 * Creates a privileged Supabase client using the server-only service-role key.
 * Never import or invoke this module from client components or browser bundles.
 */
export function createSupabaseAdminClient() {
  if (typeof window !== "undefined") {
    throw new Error(
      "createSupabaseAdminClient() is strictly server-only and cannot be executed in a browser environment."
    );
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url) {
    throw new Error(
      "Missing NEXT_PUBLIC_SUPABASE_URL environment variable required for Supabase admin client."
    );
  }

  if (!serviceRoleKey) {
    throw new Error(
      "Missing SUPABASE_SERVICE_ROLE_KEY environment variable. Set SUPABASE_SERVICE_ROLE_KEY on the server before running privileged admin operations."
    );
  }

  return createClient<TypedDatabase>(url, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}
