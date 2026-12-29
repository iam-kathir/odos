"use client";

import { useMemo, useState, useTransition, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import {
  Activity,
  BookOpen,
  Check,
  Copy,
  Film,
  Image as ImageIcon,
  Layers,
  LogOut,
  Plus,
  Settings,
  Shield,
  Upload,
  Users,
  ExternalLink,
  Trash2,
} from "lucide-react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import type { AdminSession } from "@/lib/auth/rbac";
import type {
  AdminRole,
  AdminUserRow,
  AuditLogRow,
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
import { HoldToConfirmButton } from "@/motion/HoldToConfirmButton";
import { ToastProvider, useToast } from "@/motion/ToastProvider";
import { ToggleSwitch } from "@/motion/ToggleSwitch";
import {
  deleteEpisodeAction,
  updateAdminRoleAction,
  updateWebsiteSettingsAction,
  upsertEpisodeAction,
  upsertGuestAction,
  upsertSeasonAction,
  upsertStoryAction,
  uploadMediaAction,
} from "@/app/(admin)/admin/actions";

export interface AdminInitialData {
  seasons: SeasonRow[];
  episodes: EpisodeRow[];
  stories: StoryRow[];
  guests: GuestRow[];
  mediaAssets: MediaAssetRow[];
  websiteSettings: WebsiteSettingsRow;
  adminUsers: AdminUserRow[];
  auditLogs: AuditLogRow[];
}

interface AdminWorkspaceProps {
  session: AdminSession;
  initialData: AdminInitialData;
}

type ModuleId =
  | "dashboard"
  | "seasons"
  | "episodes"
  | "stories"
  | "guests"
  | "media"
  | "settings"
  | "admins";

const MODULES: { id: ModuleId; label: string; icon: typeof Activity }[] = [
  { id: "dashboard", label: "Dashboard", icon: Activity },
  { id: "seasons", label: "Seasons", icon: Layers },
  { id: "episodes", label: "Episodes", icon: Film },
  { id: "stories", label: "Blogs & Stories", icon: BookOpen },
  { id: "guests", label: "Guests", icon: Users },
  { id: "media", label: "Media", icon: ImageIcon },
  { id: "settings", label: "Website Settings", icon: Settings },
  { id: "admins", label: "Admin Management", icon: Shield },
];

const LIFECYCLE_OPTIONS: LifecycleStatus[] = [
  "draft",
  "review",
  "published",
  "archived",
];
const VIDEO_OPTIONS: VideoStatus[] = ["unpublished", "pending", "released"];
const ROLE_OPTIONS: AdminRole[] = ["viewer", "editor", "admin", "super_admin"];

const ALLOWED_UPLOAD_TYPES = new Set([
  "image/webp",
  "image/avif",
  "image/png",
  "image/jpeg",
]);
const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;

const CARD_CLASS =
  "rounded-2xl bg-[#181818] border border-[#F5F0E8]/10 p-5 sm:p-6";
const INPUT_CLASS =
  "w-full rounded-xl bg-[#101010] border border-[#F5F0E8]/15 px-3.5 py-2.5 text-sm text-[#F5F0E8] placeholder:text-[#A5A19A]/45 focus:outline-none focus:border-[#F47735] transition-colors disabled:opacity-50";
const LABEL_CLASS =
  "block font-mono-tech text-[11px] uppercase tracking-[0.16em] text-[#A5A19A] mb-1.5";
const PRIMARY_BTN_CLASS =
  "inline-flex items-center justify-center gap-2 rounded-full bg-[#F47735] hover:bg-[#FF9B62] text-[#101010] font-semibold text-xs sm:text-sm px-5 py-2.5 transition-colors disabled:opacity-50 disabled:cursor-not-allowed";
const GHOST_BTN_CLASS =
  "inline-flex items-center justify-center gap-2 rounded-full border border-[#F5F0E8]/20 hover:border-[#F47735] text-xs font-mono-tech uppercase tracking-wider text-[#F5F0E8] px-4 py-2 transition-colors disabled:opacity-45";

function slugify(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function StatusBadge({ status }: { status: string }) {
  const palette: Record<string, string> = {
    published: "bg-[#F47735] text-[#101010] border-[#F47735]",
    released: "bg-[#F47735] text-[#101010] border-[#F47735]",
    review: "bg-[#FF9B62]/15 text-[#FF9B62] border-[#FF9B62]/40",
    pending: "bg-[#FF9B62]/15 text-[#FF9B62] border-[#FF9B62]/40",
    draft: "bg-[#252525] text-[#F5F0E8] border-[#F5F0E8]/15",
    unpublished: "bg-[#252525] text-[#A5A19A] border-[#F5F0E8]/10",
    archived: "bg-[#101010] text-[#A5A19A] border-[#F5F0E8]/10",
  };
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 font-mono-tech text-[10px] uppercase tracking-wider ${
        palette[status] ?? "bg-[#252525] text-[#A5A19A] border-[#F5F0E8]/10"
      }`}
    >
      {status}
    </span>
  );
}

function RoleLockNotice({ required }: { required: string }) {
  return (
    <div className="rounded-xl border border-[#F5F0E8]/10 bg-[#101010] px-4 py-3 text-xs text-[#A5A19A]">
      Read-only for your current role. Requires{" "}
      <span className="font-mono-tech text-[#F47735]">{required}</span>{" "}
      privileges (enforced server-side and by RLS).
    </div>
  );
}

function AdminWorkspaceInner({ session, initialData }: AdminWorkspaceProps) {
  const router = useRouter();
  const { pushToast } = useToast();
  const supabase = useMemo(() => createSupabaseBrowserClient(), []);
  const [isPending, startTransition] = useTransition();

  const [activeModule, setActiveModule] = useState<ModuleId>("dashboard");

  // Local synchronized datasets
  const [seasons, setSeasons] = useState<SeasonRow[]>(initialData.seasons);
  const [episodes, setEpisodes] = useState<EpisodeRow[]>(initialData.episodes);
  const [stories, setStories] = useState<StoryRow[]>(initialData.stories);
  const [guests, setGuests] = useState<GuestRow[]>(initialData.guests);
  const [mediaAssets, setMediaAssets] = useState<MediaAssetRow[]>(
    initialData.mediaAssets
  );
  const [settings, setSettings] = useState<WebsiteSettingsRow>(
    initialData.websiteSettings
  );
  const [adminUsers, setAdminUsers] = useState<AdminUserRow[]>(
    initialData.adminUsers
  );

  // Role capabilities (UI convenience; server + RLS remain authoritative)
  const canEditContent =
    session.role === "super_admin" ||
    session.role === "admin" ||
    session.role === "editor";
  const canManageSeasonsAndSettings =
    session.role === "super_admin" || session.role === "admin";
  const isSuperAdmin = session.role === "super_admin";

  // ---------------------------------------------------------------------------
  // Season editor state
  // ---------------------------------------------------------------------------
  const emptySeasonForm = (nextNumber = seasons.length + 1) => ({
    id: undefined as string | undefined,
    number: nextNumber,
    title: `Season ${nextNumber}`,
    tagline: "",
    interview_format: "Google Meet",
    is_current: false,
    status: "draft" as LifecycleStatus,
  });
  const [seasonForm, setSeasonForm] = useState(() => emptySeasonForm());

  // ---------------------------------------------------------------------------
  // Episode editor state
  // ---------------------------------------------------------------------------
  const emptyEpisodeForm = (nextNumber = episodes.length + 1) => ({
    id: undefined as string | undefined,
    season_id: seasons.find((s) => s.is_current)?.id ?? "",
    guest_id: "",
    episode_number: nextNumber,
    slug: "",
    title: "",
    summary: "",
    show_notes: "",
    takeawaysText: "",
    chapters: [] as JsonChapter[],
    duration_seconds: "",
    audio_url: "",
    embed_url: "",
    thumbnail_url: "",
    youtube_url: "",
    instagram_url: "",
    video_state: "unpublished" as VideoStatus,
    status: "draft" as LifecycleStatus,
    published_at: null as string | null,
  });
  const [episodeForm, setEpisodeForm] = useState(() => emptyEpisodeForm());
  const [episodeFilter, setEpisodeFilter] = useState<string>("all");
  const [episodeSearch, setEpisodeSearch] = useState("");

  // ---------------------------------------------------------------------------
  // Story editor state
  // ---------------------------------------------------------------------------
  const emptyStoryForm = () => ({
    id: undefined as string | undefined,
    episode_id: "",
    guest_id: "",
    slug: "",
    title: "",
    excerpt: "",
    body_markdown: "",
    cover_image_url: "",
    reading_minutes: 4,
    status: "draft" as LifecycleStatus,
    published_at: null as string | null,
  });
  const [storyForm, setStoryForm] = useState(() => emptyStoryForm());

  // ---------------------------------------------------------------------------
  // Guest editor state
  // ---------------------------------------------------------------------------
  const emptyGuestForm = () => ({
    id: undefined as string | undefined,
    full_name: "",
    department: "",
    graduation_year: "",
    startup_name: "",
    startup_stage: "",
    bio: "",
    photo_url: "",
    linkedin_url: "",
  });
  const [guestForm, setGuestForm] = useState(() => emptyGuestForm());

  // ---------------------------------------------------------------------------
  // Media upload state
  // ---------------------------------------------------------------------------
  const [mediaFolder, setMediaFolder] = useState("episodes");
  const [mediaAltText, setMediaAltText] = useState("");
  const [mediaFile, setMediaFile] = useState<File | null>(null);
  const [copiedUrl, setCopiedUrl] = useState<string | null>(null);

  // ---------------------------------------------------------------------------
  // Website settings state
  // ---------------------------------------------------------------------------
  const [settingsForm, setSettingsForm] = useState({
    registration_form_url: settings.registration_form_url,
    interview_format_label: settings.interview_format_label,
    instagram_url: settings.instagram_url ?? "",
    youtube_url: settings.youtube_url ?? "",
    linkedin_url: settings.linkedin_url ?? "",
    spotify_url: settings.spotify_url ?? "",
    contact_email: settings.contact_email ?? "",
  });

  // ---------------------------------------------------------------------------
  // Admin management role drafts
  // ---------------------------------------------------------------------------
  const [roleDrafts, setRoleDrafts] = useState<
    Record<string, { role: AdminRole; fullName: string }>
  >(() =>
    Object.fromEntries(
      initialData.adminUsers.map((u) => [
        u.id,
        { role: u.role, fullName: u.full_name ?? "" },
      ])
    )
  );

  const handleSignOut = async () => {
    if (supabase) {
      await supabase.auth.signOut();
    }
    router.replace("/admin/login");
    router.refresh();
  };

  // ===========================================================================
  // Handlers
  // ===========================================================================

  const handleSaveSeason = (e: FormEvent) => {
    e.preventDefault();
    startTransition(async () => {
      const res = await upsertSeasonAction({
        id: seasonForm.id,
        number: Number(seasonForm.number),
        title: seasonForm.title,
        tagline: seasonForm.tagline || null,
        interview_format: seasonForm.interview_format,
        is_current: seasonForm.is_current,
        status: seasonForm.status,
      });
      if (!res.ok) {
        pushToast({ title: res.error });
        return;
      }
      setSeasons((prev) => {
        const mapped = prev.map((s) =>
          res.data.is_current && s.id !== res.data.id
            ? { ...s, is_current: false }
            : s
        );
        const exists = mapped.some((s) => s.id === res.data.id);
        const next = exists
          ? mapped.map((s) => (s.id === res.data.id ? res.data : s))
          : [res.data, ...mapped];
        return [...next].sort((a, b) => b.number - a.number);
      });
      setSeasonForm(emptySeasonForm());
      pushToast({ title: res.message });
      router.refresh();
    });
  };

  const handleToggleSeasonCurrent = (season: SeasonRow, nextVal: boolean) => {
    const previousCurrentId = seasons.find((s) => s.is_current)?.id;
    startTransition(async () => {
      const res = await upsertSeasonAction({
        id: season.id,
        number: season.number,
        title: season.title,
        tagline: season.tagline,
        interview_format: season.interview_format,
        is_current: nextVal,
        status: season.status,
      });
      if (!res.ok) {
        pushToast({ title: res.error });
        return;
      }
      setSeasons((prev) =>
        prev.map((s) => {
          if (s.id === res.data.id) return res.data;
          if (nextVal) return { ...s, is_current: false };
          return s;
        })
      );
      pushToast({
        title: nextVal
          ? `${season.title} marked as current season`
          : `${season.title} unmarked as current`,
        onUndo: () => {
          startTransition(async () => {
            const targetSeason =
              nextVal && previousCurrentId
                ? seasons.find((s) => s.id === previousCurrentId) ?? season
                : season;
            const restoreCurrent =
              nextVal && previousCurrentId ? true : !nextVal;
            const undoRes = await upsertSeasonAction({
              id: targetSeason.id,
              number: targetSeason.number,
              title: targetSeason.title,
              tagline: targetSeason.tagline,
              interview_format: targetSeason.interview_format,
              is_current: restoreCurrent,
              status: targetSeason.status,
            });
            if (undoRes.ok) {
              setSeasons((prev) =>
                prev.map((s) => {
                  if (s.id === undoRes.data.id) return undoRes.data;
                  if (restoreCurrent) return { ...s, is_current: false };
                  return s;
                })
              );
              pushToast({ title: "Season active state restored" });
              router.refresh();
            }
          });
        },
      });
      router.refresh();
    });
  };

  const handleArchiveSeason = (season: SeasonRow) => {
    const prevStatus = season.status;
    startTransition(async () => {
      const res = await upsertSeasonAction({
        id: season.id,
        number: season.number,
        title: season.title,
        tagline: season.tagline,
        interview_format: season.interview_format,
        is_current: false,
        status: "archived",
      });
      if (!res.ok) {
        pushToast({ title: res.error });
        return;
      }
      setSeasons((prev) =>
        prev.map((s) => (s.id === res.data.id ? res.data : s))
      );
      pushToast({
        title: `Archived ${season.title}`,
        onUndo: () => {
          startTransition(async () => {
            const undoRes = await upsertSeasonAction({
              id: season.id,
              number: season.number,
              title: season.title,
              tagline: season.tagline,
              interview_format: season.interview_format,
              is_current: season.is_current,
              status: prevStatus,
            });
            if (undoRes.ok) {
              setSeasons((prev) =>
                prev.map((s) => (s.id === undoRes.data.id ? undoRes.data : s))
              );
              pushToast({ title: `Restored ${season.title} to ${prevStatus}` });
              router.refresh();
            }
          });
        },
      });
      router.refresh();
    });
  };

  const handleSaveEpisode = (e: FormEvent) => {
    e.preventDefault();
    startTransition(async () => {
      const takeaways = episodeForm.takeawaysText
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean);

      const res = await upsertEpisodeAction({
        id: episodeForm.id,
        season_id: episodeForm.season_id || null,
        guest_id: episodeForm.guest_id || null,
        episode_number: Number(episodeForm.episode_number),
        slug: episodeForm.slug || slugify(episodeForm.title),
        title: episodeForm.title,
        summary: episodeForm.summary || null,
        show_notes: episodeForm.show_notes || null,
        key_takeaways: takeaways,
        chapters: episodeForm.chapters,
        duration_seconds: episodeForm.duration_seconds
          ? Number(episodeForm.duration_seconds)
          : null,
        audio_url: episodeForm.audio_url || null,
        embed_url: episodeForm.embed_url || null,
        thumbnail_url: episodeForm.thumbnail_url || null,
        youtube_url: episodeForm.youtube_url || null,
        instagram_url: episodeForm.instagram_url || null,
        video_state: episodeForm.video_state,
        status: episodeForm.status,
        published_at: episodeForm.published_at,
      });

      if (!res.ok) {
        pushToast({ title: res.error });
        return;
      }

      setEpisodes((prev) => {
        const exists = prev.some((ep) => ep.id === res.data.id);
        const next = exists
          ? prev.map((ep) => (ep.id === res.data.id ? res.data : ep))
          : [res.data, ...prev];
        return [...next].sort((a, b) => b.episode_number - a.episode_number);
      });
      setEpisodeForm(emptyEpisodeForm(episodes.length + 2));
      pushToast({ title: res.message });
      router.refresh();
    });
  };

  const handleArchiveEpisode = (ep: EpisodeRow) => {
    const prevStatus = ep.status;
    startTransition(async () => {
      const res = await upsertEpisodeAction({
        id: ep.id,
        season_id: ep.season_id,
        guest_id: ep.guest_id,
        episode_number: ep.episode_number,
        slug: ep.slug,
        title: ep.title,
        summary: ep.summary,
        show_notes: ep.show_notes,
        key_takeaways: ep.key_takeaways,
        chapters: ep.chapters,
        duration_seconds: ep.duration_seconds,
        audio_url: ep.audio_url,
        embed_url: ep.embed_url,
        thumbnail_url: ep.thumbnail_url,
        youtube_url: ep.youtube_url,
        instagram_url: ep.instagram_url,
        video_state: ep.video_state,
        status: "archived",
        published_at: ep.published_at,
      });
      if (!res.ok) {
        pushToast({ title: res.error });
        return;
      }
      setEpisodes((prev) =>
        prev.map((item) => (item.id === res.data.id ? res.data : item))
      );
      pushToast({
        title: `Archived EP ${String(ep.episode_number).padStart(2, "0")}`,
        onUndo: () => {
          startTransition(async () => {
            const undoRes = await upsertEpisodeAction({
              ...res.data,
              status: prevStatus,
            });
            if (undoRes.ok) {
              setEpisodes((prev) =>
                prev.map((item) =>
                  item.id === undoRes.data.id ? undoRes.data : item
                )
              );
              pushToast({ title: `Restored episode to ${prevStatus}` });
              router.refresh();
            }
          });
        },
      });
      router.refresh();
    });
  };

  const handleDeleteEpisode = (ep: EpisodeRow) => {
    startTransition(async () => {
      const res = await deleteEpisodeAction(ep.id);
      if (!res.ok) {
        pushToast({ title: res.error });
        return;
      }
      setEpisodes((prev) => prev.filter((item) => item.id !== ep.id));
      if (episodeForm.id === ep.id) {
        setEpisodeForm(emptyEpisodeForm());
      }
      pushToast({ title: res.message });
      router.refresh();
    });
  };

  const handleSaveStory = (e: FormEvent) => {
    e.preventDefault();
    startTransition(async () => {
      const res = await upsertStoryAction({
        id: storyForm.id,
        episode_id: storyForm.episode_id || null,
        guest_id: storyForm.guest_id || null,
        slug: storyForm.slug || slugify(storyForm.title),
        title: storyForm.title,
        excerpt: storyForm.excerpt || null,
        body_markdown: storyForm.body_markdown,
        cover_image_url: storyForm.cover_image_url || null,
        reading_minutes: Number(storyForm.reading_minutes) || 4,
        status: storyForm.status,
        published_at: storyForm.published_at,
      });

      if (!res.ok) {
        pushToast({ title: res.error });
        return;
      }
      setStories((prev) => {
        const exists = prev.some((s) => s.id === res.data.id);
        return exists
          ? prev.map((s) => (s.id === res.data.id ? res.data : s))
          : [res.data, ...prev];
      });
      setStoryForm(emptyStoryForm());
      pushToast({ title: res.message });
      router.refresh();
    });
  };

  const handleArchiveStory = (story: StoryRow) => {
    const prevStatus = story.status;
    startTransition(async () => {
      const res = await upsertStoryAction({
        id: story.id,
        episode_id: story.episode_id,
        guest_id: story.guest_id,
        slug: story.slug,
        title: story.title,
        excerpt: story.excerpt,
        body_markdown: story.body_markdown,
        cover_image_url: story.cover_image_url,
        reading_minutes: story.reading_minutes,
        status: "archived",
        published_at: story.published_at,
      });
      if (!res.ok) {
        pushToast({ title: res.error });
        return;
      }
      setStories((prev) =>
        prev.map((s) => (s.id === res.data.id ? res.data : s))
      );
      pushToast({
        title: `Archived "${story.title}"`,
        onUndo: () => {
          startTransition(async () => {
            const undoRes = await upsertStoryAction({
              ...res.data,
              status: prevStatus,
            });
            if (undoRes.ok) {
              setStories((prev) =>
                prev.map((s) => (s.id === undoRes.data.id ? undoRes.data : s))
              );
              pushToast({ title: `Restored story to ${prevStatus}` });
              router.refresh();
            }
          });
        },
      });
      router.refresh();
    });
  };

  const handleSaveGuest = (e: FormEvent) => {
    e.preventDefault();
    startTransition(async () => {
      const res = await upsertGuestAction({
        id: guestForm.id,
        full_name: guestForm.full_name,
        department: guestForm.department || null,
        graduation_year: guestForm.graduation_year || null,
        startup_name: guestForm.startup_name || null,
        startup_stage: guestForm.startup_stage || null,
        bio: guestForm.bio || null,
        photo_url: guestForm.photo_url || null,
        linkedin_url: guestForm.linkedin_url || null,
      });
      if (!res.ok) {
        pushToast({ title: res.error });
        return;
      }
      setGuests((prev) => {
        const exists = prev.some((g) => g.id === res.data.id);
        return exists
          ? prev.map((g) => (g.id === res.data.id ? res.data : g))
          : [res.data, ...prev];
      });
      setGuestForm(emptyGuestForm());
      pushToast({ title: res.message });
      router.refresh();
    });
  };

  const handleUploadMedia = (e: FormEvent) => {
    e.preventDefault();
    if (!mediaFile) {
      pushToast({ title: "Choose an image file first." });
      return;
    }
    if (!ALLOWED_UPLOAD_TYPES.has(mediaFile.type)) {
      pushToast({
        title: "Only WebP, AVIF, PNG, or JPEG images are allowed.",
      });
      return;
    }
    if (mediaFile.size > MAX_UPLOAD_BYTES) {
      pushToast({ title: "File exceeds the 5 MB upload cap." });
      return;
    }

    const formData = new FormData();
    formData.append("file", mediaFile);
    formData.append("folder", mediaFolder);
    formData.append("alt_text", mediaAltText);

    startTransition(async () => {
      const res = await uploadMediaAction(formData);
      if (!res.ok) {
        pushToast({ title: res.error });
        return;
      }
      setMediaAssets((prev) => [res.data, ...prev]);
      setMediaFile(null);
      setMediaAltText("");
      pushToast({ title: res.message });
      router.refresh();
    });
  };

  const handleCopyMediaUrl = async (url: string) => {
    try {
      await navigator.clipboard.writeText(url);
      setCopiedUrl(url);
      setTimeout(() => setCopiedUrl(null), 1800);
      pushToast({ title: "Copied public URL to clipboard" });
    } catch {
      pushToast({ title: "Could not access clipboard" });
    }
  };

  const handleSaveSettings = (e: FormEvent) => {
    e.preventDefault();
    startTransition(async () => {
      const res = await updateWebsiteSettingsAction({
        registration_form_url: settingsForm.registration_form_url,
        interview_format_label: settingsForm.interview_format_label,
        instagram_url: settingsForm.instagram_url || null,
        youtube_url: settingsForm.youtube_url || null,
        linkedin_url: settingsForm.linkedin_url || null,
        spotify_url: settingsForm.spotify_url || null,
        contact_email: settingsForm.contact_email || null,
      });
      if (!res.ok) {
        pushToast({ title: res.error });
        return;
      }
      setSettings(res.data);
      pushToast({ title: res.message });
      router.refresh();
    });
  };

  const handleSaveAdminRole = (user: AdminUserRow) => {
    const draft = roleDrafts[user.id];
    if (!draft) return;
    const prevRole = user.role;
    startTransition(async () => {
      const res = await updateAdminRoleAction({
        targetUserId: user.id,
        role: draft.role,
        fullName: draft.fullName,
      });
      if (!res.ok) {
        pushToast({ title: res.error });
        return;
      }
      setAdminUsers((prev) =>
        prev.map((u) => (u.id === res.data.id ? res.data : u))
      );
      pushToast({
        title: res.message,
        onUndo:
          prevRole !== res.data.role
            ? () => {
                startTransition(async () => {
                  const undoRes = await updateAdminRoleAction({
                    targetUserId: user.id,
                    role: prevRole,
                    fullName: user.full_name,
                  });
                  if (undoRes.ok) {
                    setAdminUsers((prev) =>
                      prev.map((u) =>
                        u.id === undoRes.data.id ? undoRes.data : u
                      )
                    );
                    setRoleDrafts((prev) => ({
                      ...prev,
                      [user.id]: {
                        role: prevRole,
                        fullName: user.full_name ?? "",
                      },
                    }));
                    pushToast({ title: `Reverted ${user.email} to ${prevRole}` });
                    router.refresh();
                  }
                });
              }
            : undefined,
      });
      router.refresh();
    });
  };

  // Filtered episodes
  const filteredEpisodes = useMemo(() => {
    const q = episodeSearch.trim().toLowerCase();
    return episodes.filter((ep) => {
      if (episodeFilter !== "all" && ep.status !== episodeFilter) {
        return false;
      }
      if (!q) return true;
      return (
        ep.title.toLowerCase().includes(q) ||
        ep.slug.toLowerCase().includes(q) ||
        String(ep.episode_number).includes(q)
      );
    });
  }, [episodes, episodeFilter, episodeSearch]);

  const currentSeason = seasons.find((s) => s.is_current) ?? null;
  const publishedEpisodesCount = episodes.filter(
    (e) => e.status === "published"
  ).length;
  const publishedStoriesCount = stories.filter(
    (s) => s.status === "published"
  ).length;

  return (
    <main className="min-h-screen bg-[#101010] text-[#F5F0E8] px-4 sm:px-8 py-8 sm:py-10">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Top Studio Bar */}
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-[#F5F0E8]/10 pb-6">
          <div>
            <p className="font-mono-tech text-[11px] uppercase tracking-[0.22em] text-[#F47735]">
              ODOS Studio // Protected RBAC + RLS
            </p>
            <h1 className="font-display text-2xl sm:text-4xl font-bold tracking-tight mt-1">
              One Day One Startup — Admin
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="rounded-full bg-[#181818] border border-[#F5F0E8]/10 px-4 py-1.5 flex items-center gap-2.5 text-xs">
              <span className="w-2 h-2 rounded-full bg-[#F47735]" />
              <span className="text-[#F5F0E8] font-medium">
                {session.email}
              </span>
              <span className="font-mono-tech text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#252525] text-[#FF9B62]">
                {session.role}
              </span>
            </div>

            <Link href="/" className={GHOST_BTN_CLASS}>
              <ExternalLink className="w-3.5 h-3.5" />
              <span>Public Site</span>
            </Link>

            <button
              type="button"
              onClick={handleSignOut}
              className={GHOST_BTN_CLASS}
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </header>

        {/* 8-Module Navigation with layoutId Tab Pills */}
        <nav
          aria-label="Admin Modules"
          className="flex items-center gap-1.5 overflow-x-auto pb-2 border-b border-[#F5F0E8]/10"
        >
          {MODULES.map((mod) => {
            const Icon = mod.icon;
            const active = activeModule === mod.id;
            return (
              <button
                key={mod.id}
                type="button"
                onClick={() => setActiveModule(mod.id)}
                className={`relative shrink-0 inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-medium transition-colors ${
                  active
                    ? "text-[#101010]"
                    : "text-[#A5A19A] hover:text-[#F5F0E8]"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="admin-module-pill"
                    transition={{ type: "spring", stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-full bg-[#F47735]"
                  />
                )}
                <Icon className="relative z-10 w-3.5 h-3.5" />
                <span className="relative z-10">{mod.label}</span>
              </button>
            );
          })}
        </nav>

        {/* ================================================================= */}
        {/* 1. DASHBOARD                                                      */}
        {/* ================================================================= */}
        {activeModule === "dashboard" && (
          <section className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className={CARD_CLASS}>
                <p className="font-mono-tech text-[11px] uppercase tracking-wider text-[#A5A19A]">
                  Released Episodes
                </p>
                <p className="font-display text-3xl font-bold mt-2">
                  {publishedEpisodesCount}{" "}
                  <span className="text-base font-normal text-[#A5A19A]">
                    / {episodes.length}
                  </span>
                </p>
              </div>
              <div className={CARD_CLASS}>
                <p className="font-mono-tech text-[11px] uppercase tracking-wider text-[#A5A19A]">
                  Published Stories
                </p>
                <p className="font-display text-3xl font-bold mt-2">
                  {publishedStoriesCount}{" "}
                  <span className="text-base font-normal text-[#A5A19A]">
                    / {stories.length}
                  </span>
                </p>
              </div>
              <div className={CARD_CLASS}>
                <p className="font-mono-tech text-[11px] uppercase tracking-wider text-[#A5A19A]">
                  Founders &amp; Guests
                </p>
                <p className="font-display text-3xl font-bold mt-2">
                  {guests.length}
                </p>
              </div>
              <div className={CARD_CLASS}>
                <p className="font-mono-tech text-[11px] uppercase tracking-wider text-[#A5A19A]">
                  Media Library
                </p>
                <p className="font-display text-3xl font-bold mt-2">
                  {mediaAssets.length}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className={`${CARD_CLASS} space-y-4`}>
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-lg font-semibold">
                    Live Series State
                  </h2>
                  <span className="w-2 h-2 rounded-full bg-[#F47735]" />
                </div>
                <div className="space-y-3 text-sm">
                  <div>
                    <p className="font-mono-tech text-[10px] uppercase tracking-wider text-[#A5A19A]">
                      Active Season
                    </p>
                    <p className="text-[#F5F0E8] mt-0.5">
                      {currentSeason
                        ? `Season ${currentSeason.number} — ${currentSeason.title}`
                        : "No active season flagged"}
                    </p>
                  </div>
                  <div>
                    <p className="font-mono-tech text-[10px] uppercase tracking-wider text-[#A5A19A]">
                      Interview Format
                    </p>
                    <p className="text-[#F5F0E8] mt-0.5">
                      {settings.interview_format_label}
                    </p>
                  </div>
                  <div>
                    <p className="font-mono-tech text-[10px] uppercase tracking-wider text-[#A5A19A]">
                      Registration Destination
                    </p>
                    <p className="font-mono-tech text-xs text-[#FF9B62] truncate mt-0.5">
                      {settings.registration_form_url}
                    </p>
                  </div>
                </div>
                <div className="pt-2 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setActiveModule("episodes")}
                    className={PRIMARY_BTN_CLASS}
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Manage Episodes</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveModule("settings")}
                    className={GHOST_BTN_CLASS}
                  >
                    Settings
                  </button>
                </div>
              </div>

              <div className={`${CARD_CLASS} lg:col-span-2 space-y-4`}>
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-lg font-semibold">
                    Recent Audit Trail
                  </h2>
                  <span className="font-mono-tech text-[11px] text-[#A5A19A]">
                    Last {initialData.auditLogs.length} events
                  </span>
                </div>
                {initialData.auditLogs.length === 0 ? (
                  <p className="text-xs text-[#A5A19A] py-6">
                    No audit log entries visible for your role yet.
                  </p>
                ) : (
                  <div className="divide-y divide-[#F5F0E8]/10 max-h-72 overflow-y-auto pr-1">
                    {initialData.auditLogs.map((log) => (
                      <div
                        key={log.id}
                        className="py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs"
                      >
                        <div className="flex items-center gap-2.5">
                          <span className="font-mono-tech text-[#F47735]">
                            {log.action}
                          </span>
                          <span className="text-[#A5A19A]">
                            {log.entity_type}
                            {log.entity_id
                              ? ` (${log.entity_id.slice(0, 8)})`
                              : ""}
                          </span>
                        </div>
                        <span className="font-mono-tech text-[11px] text-[#A5A19A]">
                          {log.actor_role ?? "staff"} •{" "}
                          {new Date(log.created_at).toLocaleString()}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </section>
        )}

        {/* ================================================================= */}
        {/* 2. SEASONS                                                        */}
        {/* ================================================================= */}
        {activeModule === "seasons" && (
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className={`${CARD_CLASS} lg:col-span-7 space-y-4`}>
              <div className="flex items-center justify-between">
                <h2 className="font-display text-xl font-semibold">Seasons</h2>
                {canManageSeasonsAndSettings && (
                  <button
                    type="button"
                    onClick={() => setSeasonForm(emptySeasonForm())}
                    className={GHOST_BTN_CLASS}
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>New Season</span>
                  </button>
                )}
              </div>

              {!canManageSeasonsAndSettings && (
                <RoleLockNotice required="admin or super_admin" />
              )}

              <div className="space-y-3">
                {seasons.length === 0 ? (
                  <p className="text-sm text-[#A5A19A] py-4">
                    No seasons created yet.
                  </p>
                ) : (
                  seasons.map((season) => (
                    <div
                      key={season.id}
                      className="rounded-xl bg-[#101010] border border-[#F5F0E8]/10 p-4 flex flex-wrap items-center justify-between gap-4"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2.5">
                          <span className="font-mono-tech text-xs text-[#F47735]">
                            S{String(season.number).padStart(2, "0")}
                          </span>
                          <h3 className="font-display font-semibold text-base">
                            {season.title}
                          </h3>
                          <StatusBadge status={season.status} />
                        </div>
                        <p className="text-xs text-[#A5A19A]">
                          {season.tagline || "No tagline"} • Format:{" "}
                          {season.interview_format}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-3">
                        <div className="flex items-center gap-2">
                          <span className="font-mono-tech text-[10px] uppercase tracking-wider text-[#A5A19A]">
                            Current
                          </span>
                          {canManageSeasonsAndSettings ? (
                            <ToggleSwitch
                              checked={season.is_current}
                              label={`Toggle ${season.title} as current season`}
                              onChange={(next) =>
                                handleToggleSeasonCurrent(season, next)
                              }
                            />
                          ) : (
                            <span className="font-mono-tech text-xs text-[#F5F0E8]">
                              {season.is_current ? "YES" : "NO"}
                            </span>
                          )}
                        </div>

                        {canManageSeasonsAndSettings && (
                          <>
                            <button
                              type="button"
                              onClick={() =>
                                setSeasonForm({
                                  id: season.id,
                                  number: season.number,
                                  title: season.title,
                                  tagline: season.tagline ?? "",
                                  interview_format: season.interview_format,
                                  is_current: season.is_current,
                                  status: season.status,
                                })
                              }
                              className={GHOST_BTN_CLASS}
                            >
                              Edit
                            </button>
                            {season.status !== "archived" && (
                              <HoldToConfirmButton
                                label="Archive"
                                confirmingLabel="Archiving…"
                                onConfirm={() => handleArchiveSeason(season)}
                              />
                            )}
                          </>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            <form
              onSubmit={handleSaveSeason}
              className={`${CARD_CLASS} lg:col-span-5 space-y-4 h-fit`}
            >
              <h3 className="font-display text-lg font-semibold">
                {seasonForm.id ? "Edit Season" : "Create Season"}
              </h3>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={LABEL_CLASS}>Season Number</label>
                  <input
                    type="number"
                    min={1}
                    required
                    disabled={!canManageSeasonsAndSettings || isPending}
                    value={seasonForm.number}
                    onChange={(e) =>
                      setSeasonForm((f) => ({
                        ...f,
                        number: Number(e.target.value),
                      }))
                    }
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Lifecycle</label>
                  <select
                    disabled={!canManageSeasonsAndSettings || isPending}
                    value={seasonForm.status}
                    onChange={(e) =>
                      setSeasonForm((f) => ({
                        ...f,
                        status: e.target.value as LifecycleStatus,
                      }))
                    }
                    className={INPUT_CLASS}
                  >
                    {LIFECYCLE_OPTIONS.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className={LABEL_CLASS}>Title</label>
                <input
                  type="text"
                  required
                  disabled={!canManageSeasonsAndSettings || isPending}
                  value={seasonForm.title}
                  onChange={(e) =>
                    setSeasonForm((f) => ({ ...f, title: e.target.value }))
                  }
                  placeholder="Season 01 — Origins"
                  className={INPUT_CLASS}
                />
              </div>

              <div>
                <label className={LABEL_CLASS}>Tagline</label>
                <input
                  type="text"
                  disabled={!canManageSeasonsAndSettings || isPending}
                  value={seasonForm.tagline}
                  onChange={(e) =>
                    setSeasonForm((f) => ({ ...f, tagline: e.target.value }))
                  }
                  placeholder="Campus builders & first principles"
                  className={INPUT_CLASS}
                />
              </div>

              <div>
                <label className={LABEL_CLASS}>Interview Format</label>
                <input
                  type="text"
                  disabled={!canManageSeasonsAndSettings || isPending}
                  value={seasonForm.interview_format}
                  onChange={(e) =>
                    setSeasonForm((f) => ({
                      ...f,
                      interview_format: e.target.value,
                    }))
                  }
                  placeholder="Google Meet"
                  className={INPUT_CLASS}
                />
              </div>

              <div className="flex items-center justify-between rounded-xl bg-[#101010] border border-[#F5F0E8]/10 px-4 py-3">
                <span className="text-xs text-[#F5F0E8]">
                  Mark as current ongoing season
                </span>
                <ToggleSwitch
                  checked={seasonForm.is_current}
                  label="Form season is current"
                  onChange={(next) => {
                    if (!canManageSeasonsAndSettings) return;
                    setSeasonForm((f) => ({ ...f, is_current: next }));
                  }}
                />
              </div>

              {canManageSeasonsAndSettings && (
                <button
                  type="submit"
                  disabled={isPending}
                  className={`${PRIMARY_BTN_CLASS} w-full`}
                >
                  {seasonForm.id ? "Save Season" : "Create Season"}
                </button>
              )}
            </form>
          </section>
        )}

        {/* ================================================================= */}
        {/* 3. EPISODES                                                       */}
        {/* ================================================================= */}
        {activeModule === "episodes" && (
          <section className="grid grid-cols-1 xl:grid-cols-12 gap-6">
            <div className={`${CARD_CLASS} xl:col-span-6 space-y-4`}>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-display text-xl font-semibold">Episodes</h2>
                {canEditContent && (
                  <button
                    type="button"
                    onClick={() => setEpisodeForm(emptyEpisodeForm())}
                    className={GHOST_BTN_CLASS}
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>New Episode</span>
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="search"
                  value={episodeSearch}
                  onChange={(e) => setEpisodeSearch(e.target.value)}
                  placeholder="Search title, slug, or EP #"
                  className={INPUT_CLASS}
                />
                <select
                  value={episodeFilter}
                  onChange={(e) => setEpisodeFilter(e.target.value)}
                  className={INPUT_CLASS}
                >
                  <option value="all">All statuses</option>
                  {LIFECYCLE_OPTIONS.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-3 max-h-[760px] overflow-y-auto pr-1">
                {filteredEpisodes.length === 0 ? (
                  <p className="text-sm text-[#A5A19A] py-4">
                    No matching episodes found.
                  </p>
                ) : (
                  filteredEpisodes.map((ep) => (
                    <div
                      key={ep.id}
                      className="rounded-xl bg-[#101010] border border-[#F5F0E8]/10 p-4 space-y-3"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono-tech text-xs text-[#F47735]">
                              EP {String(ep.episode_number).padStart(2, "0")}
                            </span>
                            <StatusBadge status={ep.status} />
                            <StatusBadge status={ep.video_state} />
                          </div>
                          <h3 className="font-display font-semibold text-base mt-1">
                            {ep.title}
                          </h3>
                          <p className="font-mono-tech text-[11px] text-[#A5A19A]">
                            /{ep.slug}
                          </p>
                        </div>

                        {canEditContent && (
                          <button
                            type="button"
                            onClick={() =>
                              setEpisodeForm({
                                id: ep.id,
                                season_id: ep.season_id ?? "",
                                guest_id: ep.guest_id ?? "",
                                episode_number: ep.episode_number,
                                slug: ep.slug,
                                title: ep.title,
                                summary: ep.summary ?? "",
                                show_notes: ep.show_notes ?? "",
                                takeawaysText: (ep.key_takeaways ?? []).join(
                                  "\n"
                                ),
                                chapters: ep.chapters ?? [],
                                duration_seconds: ep.duration_seconds
                                  ? String(ep.duration_seconds)
                                  : "",
                                audio_url: ep.audio_url ?? "",
                                embed_url: ep.embed_url ?? "",
                                thumbnail_url: ep.thumbnail_url ?? "",
                                youtube_url: ep.youtube_url ?? "",
                                instagram_url: ep.instagram_url ?? "",
                                video_state: ep.video_state,
                                status: ep.status,
                                published_at: ep.published_at,
                              })
                            }
                            className={GHOST_BTN_CLASS}
                          >
                            Edit
                          </button>
                        )}
                      </div>

                      {(canEditContent || canManageSeasonsAndSettings) && (
                        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#F5F0E8]/10">
                          {canEditContent && ep.status !== "archived" && (
                            <HoldToConfirmButton
                              label="Hold to Archive"
                              confirmingLabel="Archiving…"
                              onConfirm={() => handleArchiveEpisode(ep)}
                            />
                          )}
                          {canManageSeasonsAndSettings && (
                            <HoldToConfirmButton
                              label="Hold to Delete"
                              confirmingLabel="Deleting…"
                              onConfirm={() => handleDeleteEpisode(ep)}
                              className="border-red-500/40 text-red-300"
                            />
                          )}
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>

            <form
              onSubmit={handleSaveEpisode}
              className={`${CARD_CLASS} xl:col-span-6 space-y-4 h-fit`}
            >
              <div className="flex items-center justify-between">
                <h3 className="font-display text-lg font-semibold">
                  {episodeForm.id ? "Edit Episode" : "Create Episode"}
                </h3>
                {!canEditContent && (
                  <span className="font-mono-tech text-[11px] text-[#A5A19A]">
                    Read-only
                  </span>
                )}
              </div>

              {!canEditContent && (
                <RoleLockNotice required="editor, admin, or super_admin" />
              )}

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className={LABEL_CLASS}>Episode #</label>
                  <input
                    type="number"
                    min={1}
                    required
                    disabled={!canEditContent || isPending}
                    value={episodeForm.episode_number}
                    onChange={(e) =>
                      setEpisodeForm((f) => ({
                        ...f,
                        episode_number: Number(e.target.value),
                      }))
                    }
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Lifecycle</label>
                  <select
                    disabled={!canEditContent || isPending}
                    value={episodeForm.status}
                    onChange={(e) =>
                      setEpisodeForm((f) => ({
                        ...f,
                        status: e.target.value as LifecycleStatus,
                      }))
                    }
                    className={INPUT_CLASS}
                  >
                    {LIFECYCLE_OPTIONS.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className={LABEL_CLASS}>Video State</label>
                  <select
                    disabled={!canEditContent || isPending}
                    value={episodeForm.video_state}
                    onChange={(e) =>
                      setEpisodeForm((f) => ({
                        ...f,
                        video_state: e.target.value as VideoStatus,
                      }))
                    }
                    className={INPUT_CLASS}
                  >
                    {VIDEO_OPTIONS.map((vs) => (
                      <option key={vs} value={vs}>
                        {vs}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className={LABEL_CLASS}>Title</label>
                  <input
                    type="text"
                    required
                    disabled={!canEditContent || isPending}
                    value={episodeForm.title}
                    onChange={(e) => {
                      const nextTitle = e.target.value;
                      setEpisodeForm((f) => ({
                        ...f,
                        title: nextTitle,
                        slug: f.id ? f.slug : slugify(nextTitle),
                      }));
                    }}
                    placeholder="Building First Hardware Prototype at CIT"
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Slug</label>
                  <input
                    type="text"
                    required
                    disabled={!canEditContent || isPending}
                    value={episodeForm.slug}
                    onChange={(e) =>
                      setEpisodeForm((f) => ({ ...f, slug: e.target.value }))
                    }
                    placeholder="building-first-hardware-prototype"
                    className={INPUT_CLASS}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className={LABEL_CLASS}>Season</label>
                  <select
                    disabled={!canEditContent || isPending}
                    value={episodeForm.season_id}
                    onChange={(e) =>
                      setEpisodeForm((f) => ({
                        ...f,
                        season_id: e.target.value,
                      }))
                    }
                    className={INPUT_CLASS}
                  >
                    <option value="">Unassigned</option>
                    {seasons.map((s) => (
                      <option key={s.id} value={s.id}>
                        S{s.number} — {s.title}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className={LABEL_CLASS}>Guest</label>
                  <select
                    disabled={!canEditContent || isPending}
                    value={episodeForm.guest_id}
                    onChange={(e) =>
                      setEpisodeForm((f) => ({
                        ...f,
                        guest_id: e.target.value,
                      }))
                    }
                    className={INPUT_CLASS}
                  >
                    <option value="">Unassigned</option>
                    {guests.map((g) => (
                      <option key={g.id} value={g.id}>
                        {g.full_name}
                        {g.startup_name ? ` (${g.startup_name})` : ""}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className={LABEL_CLASS}>Duration (sec)</label>
                  <input
                    type="number"
                    min={0}
                    disabled={!canEditContent || isPending}
                    value={episodeForm.duration_seconds}
                    onChange={(e) =>
                      setEpisodeForm((f) => ({
                        ...f,
                        duration_seconds: e.target.value,
                      }))
                    }
                    placeholder="1840"
                    className={INPUT_CLASS}
                  />
                </div>
              </div>

              <div>
                <label className={LABEL_CLASS}>Summary</label>
                <textarea
                  rows={2}
                  disabled={!canEditContent || isPending}
                  value={episodeForm.summary}
                  onChange={(e) =>
                    setEpisodeForm((f) => ({ ...f, summary: e.target.value }))
                  }
                  className={INPUT_CLASS}
                />
              </div>

              <div>
                <label className={LABEL_CLASS}>Show Notes</label>
                <textarea
                  rows={3}
                  disabled={!canEditContent || isPending}
                  value={episodeForm.show_notes}
                  onChange={(e) =>
                    setEpisodeForm((f) => ({
                      ...f,
                      show_notes: e.target.value,
                    }))
                  }
                  className={INPUT_CLASS}
                />
              </div>

              <div>
                <label className={LABEL_CLASS}>
                  Key Takeaways (one per line)
                </label>
                <textarea
                  rows={3}
                  disabled={!canEditContent || isPending}
                  value={episodeForm.takeawaysText}
                  onChange={(e) =>
                    setEpisodeForm((f) => ({
                      ...f,
                      takeawaysText: e.target.value,
                    }))
                  }
                  placeholder="Validate problem interviews before building"
                  className={INPUT_CLASS}
                />
              </div>

              {/* Chapters editor */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className={LABEL_CLASS}>Chapters</label>
                  {canEditContent && (
                    <button
                      type="button"
                      onClick={() =>
                        setEpisodeForm((f) => ({
                          ...f,
                          chapters: [
                            ...f.chapters,
                            { time: "00:00", seconds: 0, title: "" },
                          ],
                        }))
                      }
                      className="text-xs font-mono-tech text-[#F47735] hover:text-[#FF9B62]"
                    >
                      + Add Chapter
                    </button>
                  )}
                </div>
                {episodeForm.chapters.map((ch, idx) => (
                  <div key={idx} className="grid grid-cols-12 gap-2">
                    <input
                      type="text"
                      placeholder="04:15"
                      disabled={!canEditContent || isPending}
                      value={ch.time}
                      onChange={(e) =>
                        setEpisodeForm((f) => ({
                          ...f,
                          chapters: f.chapters.map((item, i) =>
                            i === idx ? { ...item, time: e.target.value } : item
                          ),
                        }))
                      }
                      className={`${INPUT_CLASS} col-span-3`}
                    />
                    <input
                      type="number"
                      min={0}
                      placeholder="255"
                      disabled={!canEditContent || isPending}
                      value={ch.seconds}
                      onChange={(e) =>
                        setEpisodeForm((f) => ({
                          ...f,
                          chapters: f.chapters.map((item, i) =>
                            i === idx
                              ? { ...item, seconds: Number(e.target.value) }
                              : item
                          ),
                        }))
                      }
                      className={`${INPUT_CLASS} col-span-3`}
                    />
                    <input
                      type="text"
                      placeholder="Chapter title"
                      disabled={!canEditContent || isPending}
                      value={ch.title}
                      onChange={(e) =>
                        setEpisodeForm((f) => ({
                          ...f,
                          chapters: f.chapters.map((item, i) =>
                            i === idx
                              ? { ...item, title: e.target.value }
                              : item
                          ),
                        }))
                      }
                      className={`${INPUT_CLASS} col-span-5`}
                    />
                    {canEditContent && (
                      <button
                        type="button"
                        aria-label="Remove chapter"
                        onClick={() =>
                          setEpisodeForm((f) => ({
                            ...f,
                            chapters: f.chapters.filter((_, i) => i !== idx),
                          }))
                        }
                        className="col-span-1 flex items-center justify-center rounded-xl border border-[#F5F0E8]/15 text-[#A5A19A] hover:text-[#F47735]"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className={LABEL_CLASS}>External Audio URL</label>
                  <input
                    type="text"
                    disabled={!canEditContent || isPending}
                    value={episodeForm.audio_url}
                    onChange={(e) =>
                      setEpisodeForm((f) => ({
                        ...f,
                        audio_url: e.target.value,
                      }))
                    }
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Embed URL</label>
                  <input
                    type="text"
                    disabled={!canEditContent || isPending}
                    value={episodeForm.embed_url}
                    onChange={(e) =>
                      setEpisodeForm((f) => ({
                        ...f,
                        embed_url: e.target.value,
                      }))
                    }
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Thumbnail URL</label>
                  <input
                    type="text"
                    disabled={!canEditContent || isPending}
                    value={episodeForm.thumbnail_url}
                    onChange={(e) =>
                      setEpisodeForm((f) => ({
                        ...f,
                        thumbnail_url: e.target.value,
                      }))
                    }
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>YouTube URL</label>
                  <input
                    type="text"
                    disabled={!canEditContent || isPending}
                    value={episodeForm.youtube_url}
                    onChange={(e) =>
                      setEpisodeForm((f) => ({
                        ...f,
                        youtube_url: e.target.value,
                      }))
                    }
                    className={INPUT_CLASS}
                  />
                </div>
              </div>

              <div>
                <label className={LABEL_CLASS}>Instagram Reel / Post URL</label>
                <input
                  type="text"
                  disabled={!canEditContent || isPending}
                  value={episodeForm.instagram_url}
                  onChange={(e) =>
                    setEpisodeForm((f) => ({
                      ...f,
                      instagram_url: e.target.value,
                    }))
                  }
                  className={INPUT_CLASS}
                />
              </div>

              {canEditContent && (
                <button
                  type="submit"
                  disabled={isPending}
                  className={`${PRIMARY_BTN_CLASS} w-full`}
                >
                  {episodeForm.id ? "Save Episode" : "Create Episode"}
                </button>
              )}
            </form>
          </section>
        )}

        {/* ================================================================= */}
        {/* 4. BLOGS & STORIES                                                */}
        {/* ================================================================= */}
        {activeModule === "stories" && (
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className={`${CARD_CLASS} lg:col-span-5 space-y-4`}>
              <div className="flex items-center justify-between">
                <h2 className="font-display text-xl font-semibold">
                  Startup Stories
                </h2>
                {canEditContent && (
                  <button
                    type="button"
                    onClick={() => setStoryForm(emptyStoryForm())}
                    className={GHOST_BTN_CLASS}
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>New Story</span>
                  </button>
                )}
              </div>

              <div className="space-y-3 max-h-[680px] overflow-y-auto pr-1">
                {stories.length === 0 ? (
                  <p className="text-sm text-[#A5A19A] py-4">
                    No stories drafted yet.
                  </p>
                ) : (
                  stories.map((story) => (
                    <div
                      key={story.id}
                      className="rounded-xl bg-[#101010] border border-[#F5F0E8]/10 p-4 space-y-3"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-2">
                            <StatusBadge status={story.status} />
                            <span className="font-mono-tech text-[11px] text-[#A5A19A]">
                              {story.reading_minutes ?? 4} min
                            </span>
                          </div>
                          <h3 className="font-display font-semibold text-base mt-1">
                            {story.title}
                          </h3>
                          <p className="font-mono-tech text-[11px] text-[#A5A19A]">
                            /stories/{story.slug}
                          </p>
                        </div>

                        {canEditContent && (
                          <button
                            type="button"
                            onClick={() =>
                              setStoryForm({
                                id: story.id,
                                episode_id: story.episode_id ?? "",
                                guest_id: story.guest_id ?? "",
                                slug: story.slug,
                                title: story.title,
                                excerpt: story.excerpt ?? "",
                                body_markdown: story.body_markdown,
                                cover_image_url: story.cover_image_url ?? "",
                                reading_minutes: story.reading_minutes ?? 4,
                                status: story.status,
                                published_at: story.published_at,
                              })
                            }
                            className={GHOST_BTN_CLASS}
                          >
                            Edit
                          </button>
                        )}
                      </div>

                      {canEditContent && story.status !== "archived" && (
                        <div className="pt-2 border-t border-[#F5F0E8]/10">
                          <HoldToConfirmButton
                            label="Hold to Archive"
                            confirmingLabel="Archiving…"
                            onConfirm={() => handleArchiveStory(story)}
                          />
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>

            <form
              onSubmit={handleSaveStory}
              className={`${CARD_CLASS} lg:col-span-7 space-y-4 h-fit`}
            >
              <h3 className="font-display text-lg font-semibold">
                {storyForm.id ? "Edit Story" : "Write New Story"}
              </h3>

              {!canEditContent && (
                <RoleLockNotice required="editor, admin, or super_admin" />
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className={LABEL_CLASS}>Headline</label>
                  <input
                    type="text"
                    required
                    disabled={!canEditContent || isPending}
                    value={storyForm.title}
                    onChange={(e) => {
                      const nextTitle = e.target.value;
                      setStoryForm((f) => ({
                        ...f,
                        title: nextTitle,
                        slug: f.id ? f.slug : slugify(nextTitle),
                      }));
                    }}
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Slug</label>
                  <input
                    type="text"
                    required
                    disabled={!canEditContent || isPending}
                    value={storyForm.slug}
                    onChange={(e) =>
                      setStoryForm((f) => ({ ...f, slug: e.target.value }))
                    }
                    className={INPUT_CLASS}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <div>
                  <label className={LABEL_CLASS}>Lifecycle</label>
                  <select
                    disabled={!canEditContent || isPending}
                    value={storyForm.status}
                    onChange={(e) =>
                      setStoryForm((f) => ({
                        ...f,
                        status: e.target.value as LifecycleStatus,
                      }))
                    }
                    className={INPUT_CLASS}
                  >
                    {LIFECYCLE_OPTIONS.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className={LABEL_CLASS}>Read (min)</label>
                  <input
                    type="number"
                    min={1}
                    disabled={!canEditContent || isPending}
                    value={storyForm.reading_minutes}
                    onChange={(e) =>
                      setStoryForm((f) => ({
                        ...f,
                        reading_minutes: Number(e.target.value),
                      }))
                    }
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Linked Episode</label>
                  <select
                    disabled={!canEditContent || isPending}
                    value={storyForm.episode_id}
                    onChange={(e) =>
                      setStoryForm((f) => ({
                        ...f,
                        episode_id: e.target.value,
                      }))
                    }
                    className={INPUT_CLASS}
                  >
                    <option value="">None</option>
                    {episodes.map((ep) => (
                      <option key={ep.id} value={ep.id}>
                        EP {ep.episode_number} — {ep.title}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className={LABEL_CLASS}>Linked Guest</label>
                  <select
                    disabled={!canEditContent || isPending}
                    value={storyForm.guest_id}
                    onChange={(e) =>
                      setStoryForm((f) => ({ ...f, guest_id: e.target.value }))
                    }
                    className={INPUT_CLASS}
                  >
                    <option value="">None</option>
                    {guests.map((g) => (
                      <option key={g.id} value={g.id}>
                        {g.full_name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className={LABEL_CLASS}>Cover Image URL</label>
                <input
                  type="text"
                  disabled={!canEditContent || isPending}
                  value={storyForm.cover_image_url}
                  onChange={(e) =>
                    setStoryForm((f) => ({
                      ...f,
                      cover_image_url: e.target.value,
                    }))
                  }
                  placeholder="Paste URL from Media library"
                  className={INPUT_CLASS}
                />
              </div>

              <div>
                <label className={LABEL_CLASS}>Excerpt</label>
                <textarea
                  rows={2}
                  disabled={!canEditContent || isPending}
                  value={storyForm.excerpt}
                  onChange={(e) =>
                    setStoryForm((f) => ({ ...f, excerpt: e.target.value }))
                  }
                  className={INPUT_CLASS}
                />
              </div>

              <div>
                <label className={LABEL_CLASS}>Story Body (Markdown)</label>
                <textarea
                  rows={8}
                  disabled={!canEditContent || isPending}
                  value={storyForm.body_markdown}
                  onChange={(e) =>
                    setStoryForm((f) => ({
                      ...f,
                      body_markdown: e.target.value,
                    }))
                  }
                  className={`${INPUT_CLASS} font-mono-tech text-xs`}
                />
              </div>

              {canEditContent && (
                <button
                  type="submit"
                  disabled={isPending}
                  className={`${PRIMARY_BTN_CLASS} w-full`}
                >
                  {storyForm.id ? "Save Story" : "Create Story"}
                </button>
              )}
            </form>
          </section>
        )}

        {/* ================================================================= */}
        {/* 5. GUESTS                                                         */}
        {/* ================================================================= */}
        {activeModule === "guests" && (
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className={`${CARD_CLASS} lg:col-span-6 space-y-4`}>
              <div className="flex items-center justify-between">
                <h2 className="font-display text-xl font-semibold">
                  Founders &amp; Guests
                </h2>
                {canEditContent && (
                  <button
                    type="button"
                    onClick={() => setGuestForm(emptyGuestForm())}
                    className={GHOST_BTN_CLASS}
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>New Guest</span>
                  </button>
                )}
              </div>

              <div className="space-y-3 max-h-[640px] overflow-y-auto pr-1">
                {guests.length === 0 ? (
                  <p className="text-sm text-[#A5A19A] py-4">
                    No guest profiles yet.
                  </p>
                ) : (
                  guests.map((guest) => (
                    <div
                      key={guest.id}
                      className="rounded-xl bg-[#101010] border border-[#F5F0E8]/10 p-4 flex items-center justify-between gap-4"
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        {guest.photo_url ? (
                          <img
                            src={guest.photo_url}
                            alt={guest.full_name}
                            className="w-11 h-11 rounded-full object-cover border border-[#F5F0E8]/15 shrink-0"
                          />
                        ) : (
                          <div className="w-11 h-11 rounded-full bg-[#252525] border border-[#F5F0E8]/15 flex items-center justify-center font-display text-sm text-[#F47735] shrink-0">
                            {guest.full_name.slice(0, 2).toUpperCase()}
                          </div>
                        )}
                        <div className="min-w-0">
                          <h3 className="font-display font-semibold text-sm truncate">
                            {guest.full_name}
                          </h3>
                          <p className="text-xs text-[#A5A19A] truncate">
                            {guest.startup_name || "Idea stage"}
                            {guest.department ? ` • ${guest.department}` : ""}
                            {guest.graduation_year
                              ? ` '${guest.graduation_year}`
                              : ""}
                          </p>
                        </div>
                      </div>

                      {canEditContent && (
                        <button
                          type="button"
                          onClick={() =>
                            setGuestForm({
                              id: guest.id,
                              full_name: guest.full_name,
                              department: guest.department ?? "",
                              graduation_year: guest.graduation_year ?? "",
                              startup_name: guest.startup_name ?? "",
                              startup_stage: guest.startup_stage ?? "",
                              bio: guest.bio ?? "",
                              photo_url: guest.photo_url ?? "",
                              linkedin_url: guest.linkedin_url ?? "",
                            })
                          }
                          className={GHOST_BTN_CLASS}
                        >
                          Edit
                        </button>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>

            <form
              onSubmit={handleSaveGuest}
              className={`${CARD_CLASS} lg:col-span-6 space-y-4 h-fit`}
            >
              <h3 className="font-display text-lg font-semibold">
                {guestForm.id ? "Edit Guest Profile" : "Add Guest Profile"}
              </h3>

              {!canEditContent && (
                <RoleLockNotice required="editor, admin, or super_admin" />
              )}

              <div>
                <label className={LABEL_CLASS}>Full Name</label>
                <input
                  type="text"
                  required
                  disabled={!canEditContent || isPending}
                  value={guestForm.full_name}
                  onChange={(e) =>
                    setGuestForm((f) => ({ ...f, full_name: e.target.value }))
                  }
                  className={INPUT_CLASS}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className={LABEL_CLASS}>Department</label>
                  <input
                    type="text"
                    disabled={!canEditContent || isPending}
                    value={guestForm.department}
                    onChange={(e) =>
                      setGuestForm((f) => ({
                        ...f,
                        department: e.target.value,
                      }))
                    }
                    placeholder="CSE / ECE / Mechanical"
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Graduation Year</label>
                  <input
                    type="text"
                    disabled={!canEditContent || isPending}
                    value={guestForm.graduation_year}
                    onChange={(e) =>
                      setGuestForm((f) => ({
                        ...f,
                        graduation_year: e.target.value,
                      }))
                    }
                    placeholder="2026"
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Startup / Venture Name</label>
                  <input
                    type="text"
                    disabled={!canEditContent || isPending}
                    value={guestForm.startup_name}
                    onChange={(e) =>
                      setGuestForm((f) => ({
                        ...f,
                        startup_name: e.target.value,
                      }))
                    }
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Startup Stage</label>
                  <input
                    type="text"
                    disabled={!canEditContent || isPending}
                    value={guestForm.startup_stage}
                    onChange={(e) =>
                      setGuestForm((f) => ({
                        ...f,
                        startup_stage: e.target.value,
                      }))
                    }
                    placeholder="Idea / MVP / Early Revenue"
                    className={INPUT_CLASS}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className={LABEL_CLASS}>Photo URL</label>
                  <input
                    type="text"
                    disabled={!canEditContent || isPending}
                    value={guestForm.photo_url}
                    onChange={(e) =>
                      setGuestForm((f) => ({ ...f, photo_url: e.target.value }))
                    }
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>LinkedIn URL</label>
                  <input
                    type="text"
                    disabled={!canEditContent || isPending}
                    value={guestForm.linkedin_url}
                    onChange={(e) =>
                      setGuestForm((f) => ({
                        ...f,
                        linkedin_url: e.target.value,
                      }))
                    }
                    className={INPUT_CLASS}
                  />
                </div>
              </div>

              <div>
                <label className={LABEL_CLASS}>Founder Bio</label>
                <textarea
                  rows={3}
                  disabled={!canEditContent || isPending}
                  value={guestForm.bio}
                  onChange={(e) =>
                    setGuestForm((f) => ({ ...f, bio: e.target.value }))
                  }
                  className={INPUT_CLASS}
                />
              </div>

              {canEditContent && (
                <button
                  type="submit"
                  disabled={isPending}
                  className={`${PRIMARY_BTN_CLASS} w-full`}
                >
                  {guestForm.id ? "Save Guest" : "Add Guest"}
                </button>
              )}
            </form>
          </section>
        )}

        {/* ================================================================= */}
        {/* 6. MEDIA LIBRARY                                                  */}
        {/* ================================================================= */}
        {activeModule === "media" && (
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <form
              onSubmit={handleUploadMedia}
              className={`${CARD_CLASS} lg:col-span-4 space-y-4 h-fit`}
            >
              <h2 className="font-display text-xl font-semibold">
                Upload to odos-media
              </h2>
              <p className="text-xs text-[#A5A19A] leading-relaxed">
                Accepts <code className="font-mono-tech">WebP</code>,{" "}
                <code className="font-mono-tech">AVIF</code>,{" "}
                <code className="font-mono-tech">PNG</code>, and{" "}
                <code className="font-mono-tech">JPEG</code> up to{" "}
                <span className="text-[#F5F0E8]">5 MB</span>.
              </p>

              {!canEditContent && (
                <RoleLockNotice required="editor, admin, or super_admin" />
              )}

              <div>
                <label className={LABEL_CLASS}>Folder</label>
                <select
                  disabled={!canEditContent || isPending}
                  value={mediaFolder}
                  onChange={(e) => setMediaFolder(e.target.value)}
                  className={INPUT_CLASS}
                >
                  <option value="episodes">episodes</option>
                  <option value="guests">guests</option>
                  <option value="stories">stories</option>
                  <option value="general">general</option>
                </select>
              </div>

              <div>
                <label className={LABEL_CLASS}>Alt Text</label>
                <input
                  type="text"
                  disabled={!canEditContent || isPending}
                  value={mediaAltText}
                  onChange={(e) => setMediaAltText(e.target.value)}
                  placeholder="Describe the guest portrait or thumbnail"
                  className={INPUT_CLASS}
                />
              </div>

              <div>
                <label className={LABEL_CLASS}>Image File</label>
                <input
                  type="file"
                  accept="image/webp,image/avif,image/png,image/jpeg"
                  disabled={!canEditContent || isPending}
                  onChange={(e) => setMediaFile(e.target.files?.[0] ?? null)}
                  className="block w-full text-xs text-[#A5A19A] file:mr-3 file:rounded-full file:border file:border-[#F5F0E8]/20 file:bg-[#252525] file:px-4 file:py-2 file:text-xs file:font-mono-tech file:text-[#F5F0E8] hover:file:border-[#F47735]"
                />
              </div>

              {canEditContent && (
                <button
                  type="submit"
                  disabled={isPending || !mediaFile}
                  className={`${PRIMARY_BTN_CLASS} w-full`}
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>Upload Asset</span>
                </button>
              )}
            </form>

            <div className={`${CARD_CLASS} lg:col-span-8 space-y-4`}>
              <div className="flex items-center justify-between">
                <h3 className="font-display text-lg font-semibold">
                  Media Assets ({mediaAssets.length})
                </h3>
              </div>

              {mediaAssets.length === 0 ? (
                <p className="text-sm text-[#A5A19A] py-6">
                  No uploaded images recorded in{" "}
                  <code className="font-mono-tech">media_assets</code> yet.
                </p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                  {mediaAssets.map((asset) => (
                    <div
                      key={asset.id}
                      className="rounded-xl bg-[#101010] border border-[#F5F0E8]/10 overflow-hidden flex flex-col"
                    >
                      <div className="aspect-video bg-[#181818] overflow-hidden">
                        <img
                          src={asset.public_url}
                          alt={asset.alt_text || asset.storage_path}
                          loading="lazy"
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="p-3 space-y-2 flex-1 flex flex-col justify-between">
                        <div>
                          <p className="font-mono-tech text-[11px] text-[#F5F0E8] truncate">
                            {asset.storage_path}
                          </p>
                          <p className="font-mono-tech text-[10px] text-[#A5A19A]">
                            {asset.mime_type ?? "image"} •{" "}
                            {asset.byte_size
                              ? `${Math.round(asset.byte_size / 1024)} KB`
                              : "—"}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleCopyMediaUrl(asset.public_url)}
                          className={`${GHOST_BTN_CLASS} w-full`}
                        >
                          {copiedUrl === asset.public_url ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-[#F47735]" />
                              <span>Copied</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" />
                              <span>Copy URL</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>
        )}

        {/* ================================================================= */}
        {/* 7. WEBSITE SETTINGS                                               */}
        {/* ================================================================= */}
        {activeModule === "settings" && (
          <form
            onSubmit={handleSaveSettings}
            className={`${CARD_CLASS} max-w-3xl space-y-5`}
          >
            <div>
              <h2 className="font-display text-xl font-semibold">
                Website Settings
              </h2>
              <p className="text-xs text-[#A5A19A] mt-1">
                Controls the live <code className="font-mono-tech">/register</code>{" "}
                external destination, interview format label, and official social
                links.
              </p>
            </div>

            {!canManageSeasonsAndSettings && (
              <RoleLockNotice required="admin or super_admin" />
            )}

            <div>
              <label className={LABEL_CLASS}>
                Registration External Form URL
              </label>
              <input
                type="url"
                required
                disabled={!canManageSeasonsAndSettings || isPending}
                value={settingsForm.registration_form_url}
                onChange={(e) =>
                  setSettingsForm((f) => ({
                    ...f,
                    registration_form_url: e.target.value,
                  }))
                }
                className={INPUT_CLASS}
              />
            </div>

            <div>
              <label className={LABEL_CLASS}>Interview Format Label</label>
              <input
                type="text"
                required
                disabled={!canManageSeasonsAndSettings || isPending}
                value={settingsForm.interview_format_label}
                onChange={(e) =>
                  setSettingsForm((f) => ({
                    ...f,
                    interview_format_label: e.target.value,
                  }))
                }
                className={INPUT_CLASS}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className={LABEL_CLASS}>Contact Email</label>
                <input
                  type="email"
                  disabled={!canManageSeasonsAndSettings || isPending}
                  value={settingsForm.contact_email}
                  onChange={(e) =>
                    setSettingsForm((f) => ({
                      ...f,
                      contact_email: e.target.value,
                    }))
                  }
                  className={INPUT_CLASS}
                />
              </div>
              <div>
                <label className={LABEL_CLASS}>Instagram URL</label>
                <input
                  type="url"
                  disabled={!canManageSeasonsAndSettings || isPending}
                  value={settingsForm.instagram_url}
                  onChange={(e) =>
                    setSettingsForm((f) => ({
                      ...f,
                      instagram_url: e.target.value,
                    }))
                  }
                  className={INPUT_CLASS}
                />
              </div>
              <div>
                <label className={LABEL_CLASS}>YouTube URL</label>
                <input
                  type="url"
                  disabled={!canManageSeasonsAndSettings || isPending}
                  value={settingsForm.youtube_url}
                  onChange={(e) =>
                    setSettingsForm((f) => ({
                      ...f,
                      youtube_url: e.target.value,
                    }))
                  }
                  className={INPUT_CLASS}
                />
              </div>
              <div>
                <label className={LABEL_CLASS}>LinkedIn URL</label>
                <input
                  type="url"
                  disabled={!canManageSeasonsAndSettings || isPending}
                  value={settingsForm.linkedin_url}
                  onChange={(e) =>
                    setSettingsForm((f) => ({
                      ...f,
                      linkedin_url: e.target.value,
                    }))
                  }
                  className={INPUT_CLASS}
                />
              </div>
            </div>

            <div>
              <label className={LABEL_CLASS}>Spotify URL</label>
              <input
                type="url"
                disabled={!canManageSeasonsAndSettings || isPending}
                value={settingsForm.spotify_url}
                onChange={(e) =>
                  setSettingsForm((f) => ({
                    ...f,
                    spotify_url: e.target.value,
                  }))
                }
                className={INPUT_CLASS}
              />
            </div>

            {canManageSeasonsAndSettings && (
              <button
                type="submit"
                disabled={isPending}
                className={PRIMARY_BTN_CLASS}
              >
                Save Website Settings
              </button>
            )}
          </form>
        )}

        {/* ================================================================= */}
        {/* 8. ADMIN MANAGEMENT                                               */}
        {/* ================================================================= */}
        {activeModule === "admins" && (
          <section className={`${CARD_CLASS} space-y-5`}>
            <div>
              <h2 className="font-display text-xl font-semibold">
                Administrator Management
              </h2>
              <p className="text-xs text-[#A5A19A] mt-1">
                Role changes are restricted to{" "}
                <code className="font-mono-tech text-[#F47735]">
                  super_admin
                </code>{" "}
                and logged to <code className="font-mono-tech">audit_logs</code>
                .
              </p>
            </div>

            {!isSuperAdmin && <RoleLockNotice required="super_admin" />}

            <div className="space-y-3">
              {adminUsers.map((user) => {
                const draft = roleDrafts[user.id] ?? {
                  role: user.role,
                  fullName: user.full_name ?? "",
                };
                const isSelf = user.id === session.userId;

                return (
                  <div
                    key={user.id}
                    className="rounded-xl bg-[#101010] border border-[#F5F0E8]/10 p-4 flex flex-wrap items-center justify-between gap-4"
                  >
                    <div className="space-y-1 min-w-[200px]">
                      <div className="flex items-center gap-2">
                        <p className="font-medium text-sm text-[#F5F0E8]">
                          {user.email}
                        </p>
                        {isSelf && (
                          <span className="font-mono-tech text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#F47735]/20 text-[#F47735]">
                            You
                          </span>
                        )}
                      </div>
                      <p className="font-mono-tech text-[11px] text-[#A5A19A]">
                        ID: {user.id.slice(0, 8)}… • Current role: {user.role}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                      <input
                        type="text"
                        aria-label={`Full name for ${user.email}`}
                        disabled={!isSuperAdmin || isPending}
                        value={draft.fullName}
                        onChange={(e) =>
                          setRoleDrafts((prev) => ({
                            ...prev,
                            [user.id]: { ...draft, fullName: e.target.value },
                          }))
                        }
                        placeholder="Display name"
                        className="rounded-xl bg-[#181818] border border-[#F5F0E8]/15 px-3 py-2 text-xs text-[#F5F0E8] focus:outline-none focus:border-[#F47735] disabled:opacity-50"
                      />

                      <select
                        aria-label={`Role for ${user.email}`}
                        disabled={!isSuperAdmin || isPending}
                        value={draft.role}
                        onChange={(e) =>
                          setRoleDrafts((prev) => ({
                            ...prev,
                            [user.id]: {
                              ...draft,
                              role: e.target.value as AdminRole,
                            },
                          }))
                        }
                        className="rounded-xl bg-[#181818] border border-[#F5F0E8]/15 px-3 py-2 text-xs font-mono-tech text-[#F5F0E8] focus:outline-none focus:border-[#F47735] disabled:opacity-50"
                      >
                        {ROLE_OPTIONS.map((r) => (
                          <option key={r} value={r}>
                            {r}
                          </option>
                        ))}
                      </select>

                      {isSuperAdmin && (
                        <button
                          type="button"
                          disabled={isPending}
                          onClick={() => handleSaveAdminRole(user)}
                          className={PRIMARY_BTN_CLASS}
                        >
                          Update Role
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}

export function AdminWorkspace(props: AdminWorkspaceProps) {
  return (
    <ToastProvider>
      <AdminWorkspaceInner {...props} />
    </ToastProvider>
  );
}
