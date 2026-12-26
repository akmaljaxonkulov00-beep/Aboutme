export const BOOTSTRAP_SQL = `
CREATE TABLE IF NOT EXISTS "site_settings" (
  "key" text PRIMARY KEY NOT NULL,
  "value" jsonb DEFAULT '{}'::jsonb NOT NULL,
  "updated_at" timestamp with time zone DEFAULT now() NOT NULL
);

CREATE TABLE IF NOT EXISTS "categories" (
  "id" text PRIMARY KEY NOT NULL,
  "slug" text NOT NULL,
  "scope" text NOT NULL,
  "sort_order" integer DEFAULT 0 NOT NULL,
  "translations" jsonb DEFAULT '{}'::jsonb NOT NULL,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL,
  "updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
CREATE UNIQUE INDEX IF NOT EXISTS "categories_scope_slug_idx" ON "categories" ("scope", "slug");
CREATE INDEX IF NOT EXISTS "categories_scope_idx" ON "categories" ("scope");

CREATE TABLE IF NOT EXISTS "thoughts" (
  "id" text PRIMARY KEY NOT NULL,
  "slug" text NOT NULL UNIQUE,
  "kind" text DEFAULT 'article' NOT NULL,
  "category_id" text REFERENCES "categories"("id") ON DELETE SET NULL,
  "cover_image_url" text,
  "status" text DEFAULT 'draft' NOT NULL,
  "featured" boolean DEFAULT false NOT NULL,
  "reading_time_minutes" integer DEFAULT 1 NOT NULL,
  "view_count" integer DEFAULT 0 NOT NULL,
  "published_at" timestamp with time zone,
  "scheduled_at" timestamp with time zone,
  "translations" jsonb DEFAULT '{}'::jsonb NOT NULL,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL,
  "updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
CREATE INDEX IF NOT EXISTS "thoughts_status_idx" ON "thoughts" ("status");
CREATE INDEX IF NOT EXISTS "thoughts_kind_idx" ON "thoughts" ("kind");
CREATE INDEX IF NOT EXISTS "thoughts_published_idx" ON "thoughts" ("published_at");
CREATE INDEX IF NOT EXISTS "thoughts_category_idx" ON "thoughts" ("category_id");

CREATE TABLE IF NOT EXISTS "creations" (
  "id" text PRIMARY KEY NOT NULL,
  "slug" text NOT NULL UNIQUE,
  "genre" text DEFAULT 'poem' NOT NULL,
  "category_id" text REFERENCES "categories"("id") ON DELETE SET NULL,
  "cover_image_url" text,
  "audio_url" text,
  "video_url" text,
  "written_at" text,
  "status" text DEFAULT 'draft' NOT NULL,
  "featured" boolean DEFAULT false NOT NULL,
  "view_count" integer DEFAULT 0 NOT NULL,
  "published_at" timestamp with time zone,
  "scheduled_at" timestamp with time zone,
  "translations" jsonb DEFAULT '{}'::jsonb NOT NULL,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL,
  "updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
CREATE INDEX IF NOT EXISTS "creations_status_idx" ON "creations" ("status");
CREATE INDEX IF NOT EXISTS "creations_genre_idx" ON "creations" ("genre");
CREATE INDEX IF NOT EXISTS "creations_published_idx" ON "creations" ("published_at");

CREATE TABLE IF NOT EXISTS "about_entries" (
  "id" text PRIMARY KEY NOT NULL,
  "kind" text NOT NULL,
  "period_label" text,
  "sort_order" integer DEFAULT 0 NOT NULL,
  "status" text DEFAULT 'published' NOT NULL,
  "translations" jsonb DEFAULT '{}'::jsonb NOT NULL,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL,
  "updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
CREATE INDEX IF NOT EXISTS "about_entries_kind_idx" ON "about_entries" ("kind");

CREATE TABLE IF NOT EXISTS "interests" (
  "id" text PRIMARY KEY NOT NULL,
  "slug" text NOT NULL UNIQUE,
  "icon_name" text DEFAULT 'sparkles' NOT NULL,
  "image_url" text,
  "category_id" text REFERENCES "categories"("id") ON DELETE SET NULL,
  "sort_order" integer DEFAULT 0 NOT NULL,
  "status" text DEFAULT 'draft' NOT NULL,
  "translations" jsonb DEFAULT '{}'::jsonb NOT NULL,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL,
  "updated_at" timestamp with time zone DEFAULT now() NOT NULL
);

CREATE TABLE IF NOT EXISTS "achievements" (
  "id" text PRIMARY KEY NOT NULL,
  "slug" text NOT NULL UNIQUE,
  "kind" text DEFAULT 'certificate' NOT NULL,
  "category_id" text REFERENCES "categories"("id") ON DELETE SET NULL,
  "achieved_at" text,
  "issuer" text,
  "document_url" text,
  "document_type" text DEFAULT 'image' NOT NULL,
  "featured" boolean DEFAULT false NOT NULL,
  "status" text DEFAULT 'draft' NOT NULL,
  "sort_order" integer DEFAULT 0 NOT NULL,
  "translations" jsonb DEFAULT '{}'::jsonb NOT NULL,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL,
  "updated_at" timestamp with time zone DEFAULT now() NOT NULL
);

CREATE TABLE IF NOT EXISTS "books" (
  "id" text PRIMARY KEY NOT NULL,
  "slug" text NOT NULL UNIQUE,
  "author" text NOT NULL,
  "category_id" text REFERENCES "categories"("id") ON DELETE SET NULL,
  "cover_image_url" text,
  "reading_status" text DEFAULT 'planned' NOT NULL,
  "rating" integer,
  "published_year" text,
  "featured" boolean DEFAULT false NOT NULL,
  "status" text DEFAULT 'draft' NOT NULL,
  "sort_order" integer DEFAULT 0 NOT NULL,
  "translations" jsonb DEFAULT '{}'::jsonb NOT NULL,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL,
  "updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
CREATE INDEX IF NOT EXISTS "books_reading_status_idx" ON "books" ("reading_status");

CREATE TABLE IF NOT EXISTS "principles" (
  "id" text PRIMARY KEY NOT NULL,
  "slug" text NOT NULL UNIQUE,
  "principle_date" text,
  "image_url" text,
  "sort_order" integer DEFAULT 0 NOT NULL,
  "status" text DEFAULT 'draft' NOT NULL,
  "translations" jsonb DEFAULT '{}'::jsonb NOT NULL,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL,
  "updated_at" timestamp with time zone DEFAULT now() NOT NULL
);

CREATE TABLE IF NOT EXISTS "goals" (
  "id" text PRIMARY KEY NOT NULL,
  "slug" text NOT NULL UNIQUE,
  "category" text DEFAULT 'personal' NOT NULL,
  "start_date" text,
  "target_date" text,
  "goal_status" text DEFAULT 'planned' NOT NULL,
  "sort_order" integer DEFAULT 0 NOT NULL,
  "status" text DEFAULT 'draft' NOT NULL,
  "translations" jsonb DEFAULT '{}'::jsonb NOT NULL,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL,
  "updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
CREATE INDEX IF NOT EXISTS "goals_category_idx" ON "goals" ("category");
CREATE INDEX IF NOT EXISTS "goals_goal_status_idx" ON "goals" ("goal_status");

CREATE TABLE IF NOT EXISTS "annual_reviews" (
  "id" text PRIMARY KEY NOT NULL,
  "year" integer NOT NULL UNIQUE,
  "cover_image_url" text,
  "gallery_image_urls" jsonb DEFAULT '[]'::jsonb NOT NULL,
  "status" text DEFAULT 'draft' NOT NULL,
  "published_at" timestamp with time zone,
  "scheduled_at" timestamp with time zone,
  "translations" jsonb DEFAULT '{}'::jsonb NOT NULL,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL,
  "updated_at" timestamp with time zone DEFAULT now() NOT NULL
);

CREATE TABLE IF NOT EXISTS "gallery_albums" (
  "id" text PRIMARY KEY NOT NULL,
  "slug" text NOT NULL UNIQUE,
  "category_id" text REFERENCES "categories"("id") ON DELETE SET NULL,
  "event_date" text,
  "cover_image_url" text,
  "sort_order" integer DEFAULT 0 NOT NULL,
  "status" text DEFAULT 'draft' NOT NULL,
  "translations" jsonb DEFAULT '{}'::jsonb NOT NULL,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL,
  "updated_at" timestamp with time zone DEFAULT now() NOT NULL
);

CREATE TABLE IF NOT EXISTS "gallery_photos" (
  "id" text PRIMARY KEY NOT NULL,
  "album_id" text REFERENCES "gallery_albums"("id") ON DELETE CASCADE,
  "image_url" text NOT NULL,
  "media_id" text,
  "taken_at" text,
  "sort_order" integer DEFAULT 0 NOT NULL,
  "status" text DEFAULT 'published' NOT NULL,
  "translations" jsonb DEFAULT '{}'::jsonb NOT NULL,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL,
  "updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
CREATE INDEX IF NOT EXISTS "gallery_photos_album_idx" ON "gallery_photos" ("album_id");

CREATE TABLE IF NOT EXISTS "media_assets" (
  "id" text PRIMARY KEY NOT NULL,
  "storage_key" text NOT NULL UNIQUE,
  "storage_mode" text DEFAULT 'local' NOT NULL,
  "url" text NOT NULL,
  "original_name" text NOT NULL,
  "mime_type" text NOT NULL,
  "size_bytes" integer NOT NULL,
  "width" integer,
  "height" integer,
  "kind" text DEFAULT 'image' NOT NULL,
  "alt_text" text,
  "uploaded_by_email" text,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL
);
CREATE INDEX IF NOT EXISTS "media_assets_kind_idx" ON "media_assets" ("kind");

CREATE TABLE IF NOT EXISTS "auth_accounts" (
  "id" text PRIMARY KEY NOT NULL,
  "google_sub" text NOT NULL UNIQUE,
  "email_private" text NOT NULL,
  "display_name" text NOT NULL,
  "role" text DEFAULT 'guest' NOT NULL,
  "last_login_at" timestamp with time zone DEFAULT now() NOT NULL,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL
);

CREATE TABLE IF NOT EXISTS "auth_sessions" (
  "id" text PRIMARY KEY NOT NULL,
  "token_hash" text NOT NULL UNIQUE,
  "account_id" text NOT NULL REFERENCES "auth_accounts"("id") ON DELETE CASCADE,
  "role" text DEFAULT 'guest' NOT NULL,
  "expires_at" timestamp with time zone NOT NULL,
  "ip_hash" text,
  "user_agent" text,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL
);
CREATE INDEX IF NOT EXISTS "auth_sessions_account_idx" ON "auth_sessions" ("account_id");

CREATE TABLE IF NOT EXISTS "oauth_states" (
  "state_hash" text PRIMARY KEY NOT NULL,
  "code_verifier" text NOT NULL,
  "intent" text NOT NULL,
  "return_to" text DEFAULT '/' NOT NULL,
  "expires_at" timestamp with time zone NOT NULL,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL
);

CREATE TABLE IF NOT EXISTS "guestbook_entries" (
  "id" text PRIMARY KEY NOT NULL,
  "account_id" text REFERENCES "auth_accounts"("id") ON DELETE SET NULL,
  "author_name" text NOT NULL,
  "author_email_private" text NOT NULL,
  "message" text NOT NULL,
  "locale" text DEFAULT 'uz' NOT NULL,
  "moderation_status" text DEFAULT 'pending' NOT NULL,
  "ip_hash" text,
  "moderated_at" timestamp with time zone,
  "moderated_by" text,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL
);
CREATE INDEX IF NOT EXISTS "guestbook_status_idx" ON "guestbook_entries" ("moderation_status");
CREATE INDEX IF NOT EXISTS "guestbook_created_idx" ON "guestbook_entries" ("created_at");

CREATE TABLE IF NOT EXISTS "analytics_events" (
  "id" text PRIMARY KEY NOT NULL,
  "path" text NOT NULL,
  "content_type" text,
  "content_id" text,
  "locale" text DEFAULT 'uz' NOT NULL,
  "visitor_hash" text NOT NULL,
  "country_code" text,
  "is_bot" boolean DEFAULT false NOT NULL,
  "referrer_host" text,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL
);
CREATE INDEX IF NOT EXISTS "analytics_created_idx" ON "analytics_events" ("created_at");
CREATE INDEX IF NOT EXISTS "analytics_path_idx" ON "analytics_events" ("path");
CREATE INDEX IF NOT EXISTS "analytics_visitor_idx" ON "analytics_events" ("visitor_hash");

CREATE TABLE IF NOT EXISTS "rate_limits" (
  "key" text PRIMARY KEY NOT NULL,
  "count" integer DEFAULT 0 NOT NULL,
  "reset_at" timestamp with time zone NOT NULL
);

CREATE TABLE IF NOT EXISTS "audit_logs" (
  "id" text PRIMARY KEY NOT NULL,
  "actor_email" text NOT NULL,
  "action" text NOT NULL,
  "entity_type" text NOT NULL,
  "entity_id" text,
  "details" jsonb DEFAULT '{}'::jsonb NOT NULL,
  "ip_hash" text,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL
);
CREATE INDEX IF NOT EXISTS "audit_logs_created_idx" ON "audit_logs" ("created_at");

CREATE TABLE IF NOT EXISTS "error_logs" (
  "id" text PRIMARY KEY NOT NULL,
  "level" text DEFAULT 'error' NOT NULL,
  "source" text NOT NULL,
  "message" text NOT NULL,
  "stack" text,
  "context" jsonb DEFAULT '{}'::jsonb NOT NULL,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL
);
CREATE INDEX IF NOT EXISTS "error_logs_created_idx" ON "error_logs" ("created_at");

CREATE TABLE IF NOT EXISTS "backups" (
  "id" text PRIMARY KEY NOT NULL,
  "filename" text NOT NULL,
  "storage_key" text NOT NULL,
  "storage_mode" text DEFAULT 'local' NOT NULL,
  "size_bytes" integer DEFAULT 0 NOT NULL,
  "sha256" text DEFAULT '' NOT NULL,
  "kind" text DEFAULT 'manual' NOT NULL,
  "status" text DEFAULT 'completed' NOT NULL,
  "record_counts" jsonb DEFAULT '{}'::jsonb NOT NULL,
  "error_message" text,
  "created_by" text DEFAULT 'system' NOT NULL,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL
);
CREATE INDEX IF NOT EXISTS "backups_created_idx" ON "backups" ("created_at");

CREATE TABLE IF NOT EXISTS "visitor_checkins" (
  "id" text PRIMARY KEY NOT NULL,
  "first_name" text NOT NULL,
  "last_name" text NOT NULL,
  "locale" text DEFAULT 'uz' NOT NULL,
  "entry_path" text,
  "country_code" text,
  "ip_hash" text,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL
);
CREATE INDEX IF NOT EXISTS "visitor_checkins_created_idx" ON "visitor_checkins" ("created_at");
`;
