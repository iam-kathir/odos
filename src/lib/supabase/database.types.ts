export type AdminRole = "super_admin" | "admin" | "editor" | "viewer";
export type LifecycleStatus = "draft" | "review" | "published" | "archived";
export type VideoStatus = "unpublished" | "pending" | "released";

export interface JsonChapter {
  time: string;
  seconds: number;
  title: string;
}

export interface WebsiteSettingsRow {
  id: number;
  registration_form_url: string;
  interview_format_label: string;
  instagram_url: string | null;
  youtube_url: string | null;
  linkedin_url: string | null;
  spotify_url: string | null;
  contact_email: string | null;
  updated_by: string | null;
  updated_at: string;
}

export interface SeasonRow {
  id: string;
  number: number;
  title: string;
  tagline: string | null;
  interview_format: string;
  is_current: boolean;
  status: LifecycleStatus;
  created_at: string;
  updated_at: string;
}

export interface GuestRow {
  id: string;
  full_name: string;
  department: string | null;
  graduation_year: string | null;
  startup_name: string | null;
  startup_stage: string | null;
  bio: string | null;
  photo_url: string | null;
  linkedin_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface EpisodeRow {
  id: string;
  season_id: string | null;
  guest_id: string | null;
  episode_number: number;
  slug: string;
  title: string;
  summary: string | null;
  show_notes: string | null;
  key_takeaways: string[];
  chapters: JsonChapter[];
  duration_seconds: number | null;
  audio_url: string | null;
  embed_url: string | null;
  thumbnail_url: string | null;
  youtube_url: string | null;
  instagram_url: string | null;
  video_state: VideoStatus;
  status: LifecycleStatus;
  published_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface StoryRow {
  id: string;
  episode_id: string | null;
  guest_id: string | null;
  slug: string;
  title: string;
  excerpt: string | null;
  body_markdown: string;
  cover_image_url: string | null;
  reading_minutes: number | null;
  status: LifecycleStatus;
  published_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface AdminUserRow {
  id: string;
  email: string;
  full_name: string | null;
  role: AdminRole;
  created_at: string;
  updated_at: string;
}

export interface MediaAssetRow {
  id: string;
  bucket: string;
  storage_path: string;
  public_url: string;
  mime_type: string | null;
  byte_size: number | null;
  alt_text: string | null;
  uploaded_by: string | null;
  created_at: string;
}

export interface AuditLogRow {
  id: string;
  actor_id: string | null;
  actor_role: AdminRole | null;
  action: string;
  entity_type: string;
  entity_id: string | null;
  metadata: Record<string, unknown>;
  created_at: string;
}

export interface Database {
  public: {
    Tables: {
      admin_users: {
        Row: AdminUserRow;
        Insert: Partial<AdminUserRow> & { id: string; email: string };
        Update: Partial<AdminUserRow>;
        Relationships: [];
      };
      website_settings: {
        Row: WebsiteSettingsRow;
        Insert: Partial<WebsiteSettingsRow>;
        Update: Partial<WebsiteSettingsRow>;
        Relationships: [];
      };
      seasons: {
        Row: SeasonRow;
        Insert: Partial<SeasonRow> & { number: number; title: string };
        Update: Partial<SeasonRow>;
        Relationships: [];
      };
      guests: {
        Row: GuestRow;
        Insert: Partial<GuestRow> & { full_name: string };
        Update: Partial<GuestRow>;
        Relationships: [];
      };
      episodes: {
        Row: EpisodeRow;
        Insert: Partial<EpisodeRow> & {
          episode_number: number;
          slug: string;
          title: string;
        };
        Update: Partial<EpisodeRow>;
        Relationships: [];
      };
      stories: {
        Row: StoryRow;
        Insert: Partial<StoryRow> & { slug: string; title: string };
        Update: Partial<StoryRow>;
        Relationships: [];
      };
      media_assets: {
        Row: MediaAssetRow;
        Insert: Partial<MediaAssetRow> & {
          storage_path: string;
          public_url: string;
        };
        Update: Partial<MediaAssetRow>;
        Relationships: [];
      };
      audit_logs: {
        Row: AuditLogRow;
        Insert: Partial<AuditLogRow> & {
          action: string;
          entity_type: string;
        };
        Update: Partial<AuditLogRow>;
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: {
      admin_role: AdminRole;
      lifecycle_status: LifecycleStatus;
      video_status: VideoStatus;
    };
    CompositeTypes: Record<string, never>;
  };
}
