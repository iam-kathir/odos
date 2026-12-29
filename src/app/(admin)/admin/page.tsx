import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/auth/rbac";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { ODOS_SITE } from "@/data/odos";
import { AdminWorkspace } from "@/components/admin/AdminWorkspace";
import type {
  AdminUserRow,
  AuditLogRow,
  EpisodeRow,
  GuestRow,
  MediaAssetRow,
  SeasonRow,
  StoryRow,
  WebsiteSettingsRow,
} from "@/lib/supabase/database.types";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Admin Studio",
  robots: { index: false, follow: false },
};

const FALLBACK_SETTINGS: WebsiteSettingsRow = {
  id: 1,
  registration_form_url: ODOS_SITE.defaultRegistrationUrl,
  interview_format_label: ODOS_SITE.interviewFormat,
  instagram_url: null,
  youtube_url: null,
  linkedin_url: null,
  spotify_url: null,
  contact_email: null,
  updated_by: null,
  updated_at: "",
};

export default async function AdminPage() {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    redirect("/admin/login");
  }

  const [
    seasonsRes,
    episodesRes,
    storiesRes,
    guestsRes,
    mediaRes,
    settingsRes,
    adminsRes,
    auditRes,
  ] = await Promise.all([
    supabase.from("seasons").select("*").order("number", { ascending: false }),
    supabase
      .from("episodes")
      .select("*")
      .order("episode_number", { ascending: false }),
    supabase
      .from("stories")
      .select("*")
      .order("created_at", { ascending: false }),
    supabase
      .from("guests")
      .select("*")
      .order("created_at", { ascending: false }),
    supabase
      .from("media_assets")
      .select("*")
      .order("created_at", { ascending: false }),
    supabase.from("website_settings").select("*").eq("id", 1).maybeSingle(),
    supabase
      .from("admin_users")
      .select("*")
      .order("created_at", { ascending: true }),
    supabase
      .from("audit_logs")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(25),
  ]);

  return (
    <AdminWorkspace
      session={session}
      initialData={{
        seasons: (seasonsRes.data as SeasonRow[] | null) ?? [],
        episodes: (episodesRes.data as EpisodeRow[] | null) ?? [],
        stories: (storiesRes.data as StoryRow[] | null) ?? [],
        guests: (guestsRes.data as GuestRow[] | null) ?? [],
        mediaAssets: (mediaRes.data as MediaAssetRow[] | null) ?? [],
        websiteSettings:
          (settingsRes.data as WebsiteSettingsRow | null) ?? FALLBACK_SETTINGS,
        adminUsers: (adminsRes.data as AdminUserRow[] | null) ?? [
          session.adminUser,
        ],
        auditLogs: (auditRes.data as AuditLogRow[] | null) ?? [],
      }}
    />
  );
}
