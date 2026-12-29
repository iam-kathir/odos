import { createSupabaseServerClient } from "@/lib/supabase/server";
import { ODOS_SITE } from "@/data/odos";
import type {
  EpisodeRow,
  GuestRow,
  SeasonRow,
  StoryRow,
  WebsiteSettingsRow,
} from "@/lib/supabase/database.types";

export interface PublicEpisodeWithGuest extends EpisodeRow {
  guest: GuestRow | null;
}

export interface PublicStoryWithRelations extends StoryRow {
  guest: GuestRow | null;
  episode: Pick<EpisodeRow, "id" | "slug" | "title" | "episode_number"> | null;
}

export async function getPublicSettings(): Promise<WebsiteSettingsRow> {
  const fallback: WebsiteSettingsRow = {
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

  const supabase = await createSupabaseServerClient();
  if (!supabase) return fallback;

  const { data } = await supabase
    .from("website_settings")
    .select("*")
    .eq("id", 1)
    .maybeSingle();

  return (data as WebsiteSettingsRow | null) ?? fallback;
}

export async function getCurrentPublicSeason(): Promise<SeasonRow | null> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return null;

  const { data } = await supabase
    .from("seasons")
    .select("*")
    .eq("status", "published")
    .order("is_current", { ascending: false })
    .order("number", { ascending: false })
    .limit(1)
    .maybeSingle();

  return (data as SeasonRow | null) ?? null;
}

export async function getPublishedEpisodes(
  limit?: number
): Promise<PublicEpisodeWithGuest[]> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return [];

  let query = supabase
    .from("episodes")
    .select("*, guest:guests(*)")
    .eq("status", "published")
    .order("episode_number", { ascending: false });

  if (limit) {
    query = query.limit(limit);
  }

  const { data } = await query;
  return (data as unknown as PublicEpisodeWithGuest[] | null) ?? [];
}

export async function getPublishedEpisodeBySlug(
  slug: string
): Promise<(PublicEpisodeWithGuest & { linkedStory: StoryRow | null }) | null> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return null;

  const { data: ep } = await supabase
    .from("episodes")
    .select("*, guest:guests(*)")
    .eq("slug", slug)
    .eq("status", "published")
    .maybeSingle();

  if (!ep) return null;

  const { data: story } = await supabase
    .from("stories")
    .select("*")
    .eq("episode_id", (ep as EpisodeRow).id)
    .eq("status", "published")
    .maybeSingle();

  return {
    ...(ep as unknown as PublicEpisodeWithGuest),
    linkedStory: (story as StoryRow | null) ?? null,
  };
}

export async function getPublishedStories(
  limit?: number
): Promise<PublicStoryWithRelations[]> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return [];

  let query = supabase
    .from("stories")
    .select("*, guest:guests(*), episode:episodes(id, slug, title, episode_number)")
    .eq("status", "published")
    .order("published_at", { ascending: false });

  if (limit) {
    query = query.limit(limit);
  }

  const { data } = await query;
  return (data as unknown as PublicStoryWithRelations[] | null) ?? [];
}

export async function getPublishedStoryBySlug(
  slug: string
): Promise<PublicStoryWithRelations | null> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return null;

  const { data } = await supabase
    .from("stories")
    .select("*, guest:guests(*), episode:episodes(id, slug, title, episode_number)")
    .eq("slug", slug)
    .eq("status", "published")
    .maybeSingle();

  return (data as unknown as PublicStoryWithRelations | null) ?? null;
}
