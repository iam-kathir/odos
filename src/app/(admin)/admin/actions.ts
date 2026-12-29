"use server";

import { revalidatePath } from "next/cache";
import type { SupabaseClient } from "@supabase/supabase-js";
import { requireAdminRole, type AdminSession } from "@/lib/auth/rbac";
import {
  createSupabaseAdminClient,
  type TypedDatabase,
} from "@/lib/supabase/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type {
  AdminRole,
  AdminUserRow,
  EpisodeRow,
  GuestRow,
  JsonChapter,
  LifecycleStatus,
  MediaAssetRow,
  SeasonRow,
  StoryRow,
  VideoStatus,
  WebsiteSettingsRow,
} from "@/lib/supabase/database.types";

export type ActionResult<T = unknown> =
  | { ok: true; data: T; message: string }
  | { ok: false; error: string };

const VALID_LIFECYCLE: LifecycleStatus[] = [
  "draft",
  "review",
  "published",
  "archived",
];
const VALID_VIDEO_STATES: VideoStatus[] = [
  "unpublished",
  "pending",
  "released",
];
const VALID_ROLES: AdminRole[] = ["super_admin", "admin", "editor", "viewer"];

const ALLOWED_IMAGE_MIME_TYPES = new Set([
  "image/webp",
  "image/avif",
  "image/png",
  "image/jpeg",
]);
const MAX_MEDIA_BYTES = 5 * 1024 * 1024; // 5 MB
const MEDIA_BUCKET = "odos-media";

function normalizeOptionalString(val?: string | null): string | null {
  if (val === undefined || val === null) return null;
  const trimmed = val.trim();
  return trimmed.length > 0 ? trimmed : null;
}

function normalizeSlug(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function validateSafeUrl(
  raw: string | null | undefined,
  fieldLabel: string,
  allowRelative = false
): string | null {
  const cleaned = normalizeOptionalString(raw);
  if (!cleaned) return null;

  if (allowRelative && cleaned.startsWith("/")) {
    return cleaned;
  }

  try {
    const parsed = new URL(cleaned);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
      throw new Error(`${fieldLabel} must use http:// or https://.`);
    }
    return cleaned;
  } catch {
    throw new Error(`${fieldLabel} is not a valid URL.`);
  }
}

async function getAuthenticatedDbClient(): Promise<
  SupabaseClient<TypedDatabase>
> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    throw new Error(
      "Supabase environment variables are not configured on the server."
    );
  }
  return supabase as unknown as SupabaseClient<TypedDatabase>;
}

async function insertAuditLog(
  supabase: SupabaseClient<TypedDatabase>,
  session: AdminSession,
  action: string,
  entityType: string,
  entityId: string | null,
  metadata: Record<string, unknown> = {}
) {
  const { error } = await supabase.from("audit_logs").insert({
    actor_id: session.userId,
    actor_role: session.role,
    action,
    entity_type: entityType,
    entity_id: entityId,
    metadata,
  });

  if (error) {
    throw new Error(`Audit logging failed: ${error.message}`);
  }
}

export interface UpsertSeasonInput {
  id?: string;
  number: number;
  title: string;
  tagline?: string | null;
  interview_format?: string;
  is_current: boolean;
  status: LifecycleStatus;
}

export async function upsertSeasonAction(
  input: UpsertSeasonInput
): Promise<ActionResult<SeasonRow>> {
  try {
    const session = await requireAdminRole(["super_admin", "admin"]);
    const supabase = await getAuthenticatedDbClient();

    const seasonNumber = Number(input.number);
    if (!Number.isInteger(seasonNumber) || seasonNumber < 1) {
      return { ok: false, error: "Season number must be a positive integer." };
    }

    const title = input.title.trim();
    if (!title) {
      return { ok: false, error: "Season title is required." };
    }

    if (!VALID_LIFECYCLE.includes(input.status)) {
      return { ok: false, error: "Invalid season lifecycle status." };
    }

    const interviewFormat =
      normalizeOptionalString(input.interview_format) ?? "Google Meet";

    if (input.is_current) {
      const clearQuery = supabase
        .from("seasons")
        .update({ is_current: false });
      const { error: clearErr } = input.id
        ? await clearQuery.neq("id", input.id)
        : await clearQuery.eq("is_current", true);

      if (clearErr) {
        return { ok: false, error: clearErr.message };
      }
    }

    const payload = {
      number: seasonNumber,
      title,
      tagline: normalizeOptionalString(input.tagline),
      interview_format: interviewFormat,
      is_current: Boolean(input.is_current),
      status: input.status,
    };

    const { data, error } = input.id
      ? await supabase
          .from("seasons")
          .update(payload)
          .eq("id", input.id)
          .select()
          .single()
      : await supabase.from("seasons").insert(payload).select().single();

    if (error || !data) {
      return {
        ok: false,
        error: error?.message ?? "Failed to save season.",
      };
    }

    await insertAuditLog(
      supabase,
      session,
      input.id ? "season.update" : "season.create",
      "season",
      data.id,
      {
        number: data.number,
        title: data.title,
        is_current: data.is_current,
        status: data.status,
      }
    );

    revalidatePath("/");
    revalidatePath("/episodes");
    revalidatePath("/admin");

    return {
      ok: true,
      data,
      message: input.id ? `Updated ${data.title}.` : `Created ${data.title}.`,
    };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Failed to save season.",
    };
  }
}

export interface UpsertEpisodeInput {
  id?: string;
  season_id?: string | null;
  guest_id?: string | null;
  episode_number: number;
  slug: string;
  title: string;
  summary?: string | null;
  show_notes?: string | null;
  key_takeaways?: string[];
  chapters?: JsonChapter[];
  duration_seconds?: number | null;
  audio_url?: string | null;
  embed_url?: string | null;
  thumbnail_url?: string | null;
  youtube_url?: string | null;
  instagram_url?: string | null;
  video_state: VideoStatus;
  status: LifecycleStatus;
  published_at?: string | null;
}

export async function upsertEpisodeAction(
  input: UpsertEpisodeInput
): Promise<ActionResult<EpisodeRow>> {
  try {
    const session = await requireAdminRole(["super_admin", "admin", "editor"]);
    const supabase = await getAuthenticatedDbClient();

    const episodeNumber = Number(input.episode_number);
    if (!Number.isInteger(episodeNumber) || episodeNumber < 1) {
      return {
        ok: false,
        error: "Episode number must be a positive integer.",
      };
    }

    const title = input.title.trim();
    if (!title) {
      return { ok: false, error: "Episode title is required." };
    }

    const slug = normalizeSlug(input.slug || title);
    if (!slug) {
      return { ok: false, error: "A valid URL slug is required." };
    }

    if (!VALID_LIFECYCLE.includes(input.status)) {
      return { ok: false, error: "Invalid episode lifecycle status." };
    }

    if (!VALID_VIDEO_STATES.includes(input.video_state)) {
      return { ok: false, error: "Invalid episode video state." };
    }

    const durationSeconds =
      input.duration_seconds !== null &&
      input.duration_seconds !== undefined &&
      !Number.isNaN(Number(input.duration_seconds))
        ? Math.max(0, Math.round(Number(input.duration_seconds)))
        : null;

    const takeaways = Array.isArray(input.key_takeaways)
      ? input.key_takeaways.map((item) => item.trim()).filter(Boolean)
      : [];

    const chapters = Array.isArray(input.chapters)
      ? input.chapters
          .filter((c) => c && c.title?.trim())
          .map((c) => ({
            time: (c.time ?? "00:00").trim(),
            seconds: Math.max(0, Math.round(Number(c.seconds) || 0)),
            title: c.title.trim(),
          }))
      : [];

    const publishedAt =
      normalizeOptionalString(input.published_at) ??
      (input.status === "published" ? new Date().toISOString() : null);

    const payload = {
      season_id: normalizeOptionalString(input.season_id),
      guest_id: normalizeOptionalString(input.guest_id),
      episode_number: episodeNumber,
      slug,
      title,
      summary: normalizeOptionalString(input.summary),
      show_notes: normalizeOptionalString(input.show_notes),
      key_takeaways: takeaways,
      chapters,
      duration_seconds: durationSeconds,
      audio_url: validateSafeUrl(input.audio_url, "Audio URL", true),
      embed_url: validateSafeUrl(input.embed_url, "Embed URL", false),
      thumbnail_url: validateSafeUrl(
        input.thumbnail_url,
        "Thumbnail URL",
        true
      ),
      youtube_url: validateSafeUrl(input.youtube_url, "YouTube URL", false),
      instagram_url: validateSafeUrl(
        input.instagram_url,
        "Instagram URL",
        false
      ),
      video_state: input.video_state,
      status: input.status,
      published_at: publishedAt,
    };

    const { data, error } = input.id
      ? await supabase
          .from("episodes")
          .update(payload)
          .eq("id", input.id)
          .select()
          .single()
      : await supabase.from("episodes").insert(payload).select().single();

    if (error || !data) {
      return {
        ok: false,
        error: error?.message ?? "Failed to save episode.",
      };
    }

    await insertAuditLog(
      supabase,
      session,
      input.id ? "episode.update" : "episode.create",
      "episode",
      data.id,
      {
        episode_number: data.episode_number,
        slug: data.slug,
        title: data.title,
        status: data.status,
        video_state: data.video_state,
      }
    );

    revalidatePath("/");
    revalidatePath("/episodes");
    revalidatePath(`/episodes/${data.slug}`);
    revalidatePath("/admin");

    return {
      ok: true,
      data,
      message: input.id
        ? `Saved EP ${String(data.episode_number).padStart(2, "0")}.`
        : `Created EP ${String(data.episode_number).padStart(2, "0")}.`,
    };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Failed to save episode.",
    };
  }
}

export async function deleteEpisodeAction(
  episodeId: string
): Promise<ActionResult<{ id: string; slug: string }>> {
  try {
    const session = await requireAdminRole(["super_admin", "admin"]);
    const supabase = await getAuthenticatedDbClient();

    const id = episodeId.trim();
    if (!id) {
      return { ok: false, error: "Episode ID is required." };
    }

    const { data: existing, error: fetchError } = await supabase
      .from("episodes")
      .select("id, slug, title, episode_number")
      .eq("id", id)
      .maybeSingle();

    if (fetchError || !existing) {
      return {
        ok: false,
        error: fetchError?.message ?? "Episode not found.",
      };
    }

    const { error: deleteError } = await supabase
      .from("episodes")
      .delete()
      .eq("id", id);

    if (deleteError) {
      return { ok: false, error: deleteError.message };
    }

    await insertAuditLog(supabase, session, "episode.delete", "episode", id, {
      episode_number: existing.episode_number,
      slug: existing.slug,
      title: existing.title,
    });

    revalidatePath("/");
    revalidatePath("/episodes");
    revalidatePath(`/episodes/${existing.slug}`);
    revalidatePath("/admin");

    return {
      ok: true,
      data: { id: existing.id, slug: existing.slug },
      message: `Deleted episode "${existing.title}".`,
    };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Failed to delete episode.",
    };
  }
}

export interface UpsertStoryInput {
  id?: string;
  episode_id?: string | null;
  guest_id?: string | null;
  slug: string;
  title: string;
  excerpt?: string | null;
  body_markdown: string;
  cover_image_url?: string | null;
  reading_minutes?: number | null;
  status: LifecycleStatus;
  published_at?: string | null;
}

export async function upsertStoryAction(
  input: UpsertStoryInput
): Promise<ActionResult<StoryRow>> {
  try {
    const session = await requireAdminRole(["super_admin", "admin", "editor"]);
    const supabase = await getAuthenticatedDbClient();

    const title = input.title.trim();
    if (!title) {
      return { ok: false, error: "Story title is required." };
    }

    const slug = normalizeSlug(input.slug || title);
    if (!slug) {
      return { ok: false, error: "A valid story slug is required." };
    }

    if (!VALID_LIFECYCLE.includes(input.status)) {
      return { ok: false, error: "Invalid story lifecycle status." };
    }

    const readingMinutes =
      input.reading_minutes !== null &&
      input.reading_minutes !== undefined &&
      !Number.isNaN(Number(input.reading_minutes))
        ? Math.max(1, Math.round(Number(input.reading_minutes)))
        : 4;

    const publishedAt =
      normalizeOptionalString(input.published_at) ??
      (input.status === "published" ? new Date().toISOString() : null);

    const payload = {
      episode_id: normalizeOptionalString(input.episode_id),
      guest_id: normalizeOptionalString(input.guest_id),
      slug,
      title,
      excerpt: normalizeOptionalString(input.excerpt),
      body_markdown: input.body_markdown ?? "",
      cover_image_url: validateSafeUrl(
        input.cover_image_url,
        "Cover image URL",
        true
      ),
      reading_minutes: readingMinutes,
      status: input.status,
      published_at: publishedAt,
    };

    const { data, error } = input.id
      ? await supabase
          .from("stories")
          .update(payload)
          .eq("id", input.id)
          .select()
          .single()
      : await supabase.from("stories").insert(payload).select().single();

    if (error || !data) {
      return {
        ok: false,
        error: error?.message ?? "Failed to save story.",
      };
    }

    await insertAuditLog(
      supabase,
      session,
      input.id ? "story.update" : "story.create",
      "story",
      data.id,
      { slug: data.slug, title: data.title, status: data.status }
    );

    revalidatePath("/");
    revalidatePath(`/stories/${data.slug}`);
    revalidatePath("/admin");

    return {
      ok: true,
      data,
      message: input.id
        ? `Updated story "${data.title}".`
        : `Created story "${data.title}".`,
    };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Failed to save story.",
    };
  }
}

export interface UpsertGuestInput {
  id?: string;
  full_name: string;
  department?: string | null;
  graduation_year?: string | null;
  startup_name?: string | null;
  startup_stage?: string | null;
  bio?: string | null;
  photo_url?: string | null;
  linkedin_url?: string | null;
}

export async function upsertGuestAction(
  input: UpsertGuestInput
): Promise<ActionResult<GuestRow>> {
  try {
    const session = await requireAdminRole(["super_admin", "admin", "editor"]);
    const supabase = await getAuthenticatedDbClient();

    const fullName = input.full_name.trim();
    if (!fullName) {
      return { ok: false, error: "Guest full name is required." };
    }

    const payload = {
      full_name: fullName,
      department: normalizeOptionalString(input.department),
      graduation_year: normalizeOptionalString(input.graduation_year),
      startup_name: normalizeOptionalString(input.startup_name),
      startup_stage: normalizeOptionalString(input.startup_stage),
      bio: normalizeOptionalString(input.bio),
      photo_url: validateSafeUrl(input.photo_url, "Guest photo URL", true),
      linkedin_url: validateSafeUrl(input.linkedin_url, "LinkedIn URL", false),
    };

    const { data, error } = input.id
      ? await supabase
          .from("guests")
          .update(payload)
          .eq("id", input.id)
          .select()
          .single()
      : await supabase.from("guests").insert(payload).select().single();

    if (error || !data) {
      return {
        ok: false,
        error: error?.message ?? "Failed to save guest.",
      };
    }

    await insertAuditLog(
      supabase,
      session,
      input.id ? "guest.update" : "guest.create",
      "guest",
      data.id,
      { full_name: data.full_name, startup_name: data.startup_name }
    );

    revalidatePath("/");
    revalidatePath("/episodes");
    revalidatePath("/admin");

    return {
      ok: true,
      data,
      message: input.id
        ? `Updated guest ${data.full_name}.`
        : `Added guest ${data.full_name}.`,
    };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Failed to save guest.",
    };
  }
}

export interface UpdateWebsiteSettingsInput {
  registration_form_url: string;
  interview_format_label: string;
  instagram_url?: string | null;
  youtube_url?: string | null;
  linkedin_url?: string | null;
  spotify_url?: string | null;
  contact_email?: string | null;
}

export async function updateWebsiteSettingsAction(
  input: UpdateWebsiteSettingsInput
): Promise<ActionResult<WebsiteSettingsRow>> {
  try {
    const session = await requireAdminRole(["super_admin", "admin"]);
    const supabase = await getAuthenticatedDbClient();

    const registrationUrl = validateSafeUrl(
      input.registration_form_url,
      "Registration form URL",
      false
    );
    if (!registrationUrl) {
      return { ok: false, error: "Registration form URL is required." };
    }

    const interviewFormatLabel = input.interview_format_label.trim();
    if (!interviewFormatLabel) {
      return { ok: false, error: "Interview format label is required." };
    }

    const contactEmail = normalizeOptionalString(input.contact_email);
    if (contactEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactEmail)) {
      return { ok: false, error: "Contact email is not valid." };
    }

    const payload = {
      registration_form_url: registrationUrl,
      interview_format_label: interviewFormatLabel,
      instagram_url: validateSafeUrl(
        input.instagram_url,
        "Instagram URL",
        false
      ),
      youtube_url: validateSafeUrl(input.youtube_url, "YouTube URL", false),
      linkedin_url: validateSafeUrl(input.linkedin_url, "LinkedIn URL", false),
      spotify_url: validateSafeUrl(input.spotify_url, "Spotify URL", false),
      contact_email: contactEmail,
      updated_by: session.userId,
    };

    const { data, error } = await supabase
      .from("website_settings")
      .update(payload)
      .eq("id", 1)
      .select()
      .single();

    if (error || !data) {
      return {
        ok: false,
        error: error?.message ?? "Failed to update website settings.",
      };
    }

    await insertAuditLog(
      supabase,
      session,
      "website_settings.update",
      "website_settings",
      "1",
      {
        registration_form_url: data.registration_form_url,
        interview_format_label: data.interview_format_label,
      }
    );

    revalidatePath("/");
    revalidatePath("/register");
    revalidatePath("/admin");

    return {
      ok: true,
      data,
      message: "Website settings updated.",
    };
  } catch (err) {
    return {
      ok: false,
      error:
        err instanceof Error ? err.message : "Failed to update settings.",
    };
  }
}

export async function uploadMediaAction(
  formData: FormData
): Promise<ActionResult<MediaAssetRow>> {
  try {
    const session = await requireAdminRole(["super_admin", "admin", "editor"]);
    const supabase = await getAuthenticatedDbClient();

    const file = formData.get("file");
    if (!(file instanceof File) || file.size === 0) {
      return { ok: false, error: "Select a non-empty image file to upload." };
    }

    if (!ALLOWED_IMAGE_MIME_TYPES.has(file.type)) {
      return {
        ok: false,
        error:
          "Unsupported file format. Allowed formats: image/webp, image/avif, image/png, image/jpeg.",
      };
    }

    if (file.size > MAX_MEDIA_BYTES) {
      return {
        ok: false,
        error: "File exceeds the 5 MB maximum upload limit.",
      };
    }

    const rawFolder = String(formData.get("folder") ?? "general")
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9_-]/g, "");
    const folder = rawFolder || "general";

    const safeFileName = file.name
      .toLowerCase()
      .replace(/[^a-z0-9._-]/g, "-")
      .replace(/-+/g, "-");
    const storagePath = `${folder}/${Date.now()}-${safeFileName || "asset"}`;

    const adminClient = createSupabaseAdminClient();
    const arrayBuffer = await file.arrayBuffer();

    const { error: uploadError } = await adminClient.storage
      .from(MEDIA_BUCKET)
      .upload(storagePath, arrayBuffer, {
        contentType: file.type,
        upsert: false,
      });

    if (uploadError) {
      return { ok: false, error: `Storage upload failed: ${uploadError.message}` };
    }

    const {
      data: { publicUrl },
    } = adminClient.storage.from(MEDIA_BUCKET).getPublicUrl(storagePath);

    const altText = normalizeOptionalString(
      formData.get("alt_text") as string | null
    );

    const { data: assetRow, error: insertError } = await supabase
      .from("media_assets")
      .insert({
        bucket: MEDIA_BUCKET,
        storage_path: storagePath,
        public_url: publicUrl,
        mime_type: file.type,
        byte_size: file.size,
        alt_text: altText,
        uploaded_by: session.userId,
      })
      .select()
      .single();

    if (insertError || !assetRow) {
      await adminClient.storage.from(MEDIA_BUCKET).remove([storagePath]);
      return {
        ok: false,
        error: insertError?.message ?? "Failed to record media asset.",
      };
    }

    await insertAuditLog(
      supabase,
      session,
      "media.upload",
      "media_asset",
      assetRow.id,
      {
        bucket: MEDIA_BUCKET,
        storage_path: storagePath,
        mime_type: file.type,
        byte_size: file.size,
      }
    );

    revalidatePath("/admin");

    return {
      ok: true,
      data: assetRow,
      message: `Uploaded ${safeFileName} to ${MEDIA_BUCKET}.`,
    };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Failed to upload media.",
    };
  }
}

export interface UpdateAdminRoleInput {
  targetUserId: string;
  role: AdminRole;
  fullName?: string | null;
}

export async function updateAdminRoleAction(
  input: UpdateAdminRoleInput
): Promise<ActionResult<AdminUserRow>> {
  try {
    const session = await requireAdminRole(["super_admin"]);
    const supabase = await getAuthenticatedDbClient();

    const targetUserId = input.targetUserId.trim();
    if (!targetUserId) {
      return { ok: false, error: "Target administrator ID is required." };
    }

    if (!VALID_ROLES.includes(input.role)) {
      return { ok: false, error: "Invalid administrator role." };
    }

    if (targetUserId === session.userId && input.role !== "super_admin") {
      return {
        ok: false,
        error: "You cannot demote your own Super Admin account.",
      };
    }

    const updatePayload: Partial<AdminUserRow> = {
      role: input.role,
    };
    if (input.fullName !== undefined) {
      updatePayload.full_name = normalizeOptionalString(input.fullName);
    }

    const { data, error } = await supabase
      .from("admin_users")
      .update(updatePayload)
      .eq("id", targetUserId)
      .select()
      .single();

    if (error || !data) {
      return {
        ok: false,
        error: error?.message ?? "Failed to update administrator role.",
      };
    }

    await insertAuditLog(
      supabase,
      session,
      "admin_user.role_update",
      "admin_user",
      data.id,
      { email: data.email, role: data.role }
    );

    revalidatePath("/admin");

    return {
      ok: true,
      data,
      message: `Updated ${data.email} to ${data.role}.`,
    };
  } catch (err) {
    return {
      ok: false,
      error:
        err instanceof Error ? err.message : "Failed to update admin role.",
    };
  }
}
