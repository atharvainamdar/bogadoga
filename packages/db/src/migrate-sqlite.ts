import { sql } from "drizzle-orm";
import { getDb, type Db } from "./client";

const statements = [
  `CREATE TABLE IF NOT EXISTS users (
    id text PRIMARY KEY NOT NULL,
    email text NOT NULL,
    password_hash text NOT NULL,
    display_name text NOT NULL,
    role text NOT NULL DEFAULT 'both',
    verification_tier text NOT NULL DEFAULT 'none',
    membership_status text NOT NULL DEFAULT 'guest',
    membership_renews_at integer,
    stripe_customer_id text,
    pen_privacy_mode integer NOT NULL DEFAULT 1,
    trusted_reader_score integer NOT NULL DEFAULT 0,
    onboarding_stage integer NOT NULL DEFAULT 0,
    created_at integer NOT NULL
  )`,
  `CREATE UNIQUE INDEX IF NOT EXISTS users_email_idx ON users (email)`,
  `CREATE TABLE IF NOT EXISTS sessions (
    id text PRIMARY KEY NOT NULL,
    user_id text NOT NULL,
    expires_at integer NOT NULL,
    created_at integer NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS pen_names (
    id text PRIMARY KEY NOT NULL,
    user_id text NOT NULL,
    imprint_id text,
    name text NOT NULL,
    slug text NOT NULL,
    bio text NOT NULL DEFAULT '',
    avatar_color text NOT NULL DEFAULT '#b45309',
    brand_voice text NOT NULL DEFAULT '',
    genre_focus text,
    created_at integer NOT NULL
  )`,
  `CREATE UNIQUE INDEX IF NOT EXISTS pen_names_slug_idx ON pen_names (slug)`,
  `CREATE TABLE IF NOT EXISTS imprints (
    id text PRIMARY KEY NOT NULL,
    owner_user_id text NOT NULL,
    name text NOT NULL,
    slug text NOT NULL,
    created_at integer NOT NULL
  )`,
  `CREATE UNIQUE INDEX IF NOT EXISTS imprints_slug_idx ON imprints (slug)`,
  `CREATE TABLE IF NOT EXISTS imprint_members (
    id text PRIMARY KEY NOT NULL,
    imprint_id text NOT NULL,
    user_id text NOT NULL,
    role text NOT NULL DEFAULT 'author',
    created_at integer NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS byok_keys (
    id text PRIMARY KEY NOT NULL,
    user_id text NOT NULL,
    partner text NOT NULL,
    label text NOT NULL,
    encrypted_key text NOT NULL,
    created_at integer NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS books (
    id text PRIMARY KEY NOT NULL,
    pen_name_id text NOT NULL,
    user_id text NOT NULL,
    title text NOT NULL,
    slug text NOT NULL,
    genre text NOT NULL,
    series_name text,
    series_index integer,
    status text NOT NULL DEFAULT 'draft',
    ai_disclosure text NOT NULL DEFAULT 'human_only',
    description text NOT NULL DEFAULT '',
    content_warnings text NOT NULL DEFAULT '[]',
    heat_level integer,
    mode text NOT NULL DEFAULT 'auto',
    stage_modes text NOT NULL DEFAULT '{}',
    current_version_id text,
    latest_gate_run_id text,
    latest_gate_verdict text,
    seal_granted_at integer,
    published_at integer,
    price_cents integer NOT NULL DEFAULT 499,
    cover_url text,
    cover_prompt text,
    created_at integer NOT NULL
  )`,
  `CREATE UNIQUE INDEX IF NOT EXISTS books_slug_idx ON books (slug)`,
  `CREATE INDEX IF NOT EXISTS books_pen_idx ON books (pen_name_id)`,
  `CREATE INDEX IF NOT EXISTS books_status_idx ON books (status)`,
  `CREATE TABLE IF NOT EXISTS book_versions (
    id text PRIMARY KEY NOT NULL,
    book_id text NOT NULL,
    version_number integer NOT NULL,
    changelog text NOT NULL DEFAULT '',
    linked_suggestion_ids text NOT NULL DEFAULT '[]',
    word_count integer NOT NULL DEFAULT 0,
    created_at integer NOT NULL,
    published_at integer
  )`,
  `CREATE INDEX IF NOT EXISTS book_versions_book_idx ON book_versions (book_id)`,
  `CREATE TABLE IF NOT EXISTS chapters (
    id text PRIMARY KEY NOT NULL,
    book_version_id text NOT NULL,
    index_num integer NOT NULL,
    title text NOT NULL,
    content text NOT NULL,
    word_count integer NOT NULL DEFAULT 0
  )`,
  `CREATE INDEX IF NOT EXISTS chapters_version_idx ON chapters (book_version_id)`,
  `CREATE TABLE IF NOT EXISTS gate_runs (
    id text PRIMARY KEY NOT NULL,
    book_id text NOT NULL,
    book_version_id text NOT NULL,
    verdict text NOT NULL,
    ai_likelihood integer NOT NULL,
    predicted_quality integer NOT NULL,
    live_reader_score integer,
    composite integer NOT NULL,
    checklist text NOT NULL DEFAULT '[]',
    rubric_version text NOT NULL,
    model_notes text NOT NULL DEFAULT '',
    provider text NOT NULL DEFAULT 'mock',
    created_at integer NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS gate_runs_book_idx ON gate_runs (book_id)`,
  `CREATE TABLE IF NOT EXISTS metadata_packs (
    id text PRIMARY KEY NOT NULL,
    book_id text NOT NULL,
    blurb text NOT NULL,
    tagline text NOT NULL,
    categories text NOT NULL DEFAULT '[]',
    keywords text NOT NULL DEFAULT '[]',
    back_matter text NOT NULL DEFAULT '',
    created_at integer NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS format_artifacts (
    id text PRIMARY KEY NOT NULL,
    book_id text NOT NULL,
    book_version_id text NOT NULL,
    kind text NOT NULL,
    location text NOT NULL,
    created_at integer NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS store_pushes (
    id text PRIMARY KEY NOT NULL,
    book_id text NOT NULL,
    store text NOT NULL,
    mode text NOT NULL,
    status text NOT NULL DEFAULT 'prepared',
    payload text NOT NULL DEFAULT '{}',
    created_at integer NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS sites (
    id text PRIMARY KEY NOT NULL,
    kind text NOT NULL,
    subject_id text NOT NULL,
    slug text NOT NULL,
    custom_domain text,
    theme text NOT NULL DEFAULT 'hearth',
    status text NOT NULL DEFAULT 'draft',
    published_at integer,
    created_at integer NOT NULL
  )`,
  `CREATE UNIQUE INDEX IF NOT EXISTS sites_kind_subject_idx ON sites (kind, subject_id)`,
  `CREATE TABLE IF NOT EXISTS suggestions (
    id text PRIMARY KEY NOT NULL,
    book_id text NOT NULL,
    reader_user_id text NOT NULL,
    chapter_index integer NOT NULL,
    quote text NOT NULL DEFAULT '',
    body text NOT NULL,
    status text NOT NULL DEFAULT 'open',
    author_response text,
    resolved_in_version_id text,
    created_at integer NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS suggestions_book_idx ON suggestions (book_id)`,
  `CREATE TABLE IF NOT EXISTS reviews (
    id text PRIMARY KEY NOT NULL,
    book_id text NOT NULL,
    reader_user_id text NOT NULL,
    rating integer NOT NULL,
    body text NOT NULL DEFAULT '',
    created_at integer NOT NULL
  )`,
  `CREATE UNIQUE INDEX IF NOT EXISTS reviews_book_reader_idx ON reviews (book_id, reader_user_id)`,
  `CREATE TABLE IF NOT EXISTS reading_progress (
    id text PRIMARY KEY NOT NULL,
    user_id text NOT NULL,
    book_id text NOT NULL,
    chapter_index integer NOT NULL DEFAULT 0,
    percent integer NOT NULL DEFAULT 0,
    finished_at integer,
    updated_at integer NOT NULL
  )`,
  `CREATE UNIQUE INDEX IF NOT EXISTS progress_user_book_idx ON reading_progress (user_id, book_id)`,
  `CREATE TABLE IF NOT EXISTS shelf_items (
    id text PRIMARY KEY NOT NULL,
    user_id text NOT NULL,
    book_id text NOT NULL,
    shelf text NOT NULL,
    created_at integer NOT NULL
  )`,
  `CREATE UNIQUE INDEX IF NOT EXISTS shelf_user_book_idx ON shelf_items (user_id, book_id)`,
  `CREATE TABLE IF NOT EXISTS follows (
    id text PRIMARY KEY NOT NULL,
    user_id text NOT NULL,
    pen_name_id text NOT NULL,
    created_at integer NOT NULL
  )`,
  `CREATE UNIQUE INDEX IF NOT EXISTS follows_user_pen_idx ON follows (user_id, pen_name_id)`,
  `CREATE TABLE IF NOT EXISTS clubs (
    id text PRIMARY KEY NOT NULL,
    name text NOT NULL,
    slug text NOT NULL,
    genre text,
    description text NOT NULL DEFAULT '',
    created_at integer NOT NULL
  )`,
  `CREATE UNIQUE INDEX IF NOT EXISTS clubs_slug_idx ON clubs (slug)`,
  `CREATE TABLE IF NOT EXISTS club_posts (
    id text PRIMARY KEY NOT NULL,
    club_id text NOT NULL,
    user_id text NOT NULL,
    book_id text,
    body text NOT NULL,
    spoiler integer NOT NULL DEFAULT 0,
    moderation_status text NOT NULL DEFAULT 'visible',
    created_at integer NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS club_posts_club_idx ON club_posts (club_id)`,
  `CREATE TABLE IF NOT EXISTS qa_threads (
    id text PRIMARY KEY NOT NULL,
    book_id text NOT NULL,
    asker_user_id text NOT NULL,
    question text NOT NULL,
    answer text,
    answered_at integer,
    created_at integer NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS qa_book_idx ON qa_threads (book_id)`,
  `CREATE TABLE IF NOT EXISTS chat_messages (
    id text PRIMARY KEY NOT NULL,
    user_id text NOT NULL,
    role text NOT NULL,
    content text NOT NULL,
    actions text NOT NULL DEFAULT '[]',
    created_at integer NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS chat_user_idx ON chat_messages (user_id)`,
  `CREATE TABLE IF NOT EXISTS email_lists (
    id text PRIMARY KEY NOT NULL,
    pen_name_id text NOT NULL,
    name text NOT NULL,
    created_at integer NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS subscribers (
    id text PRIMARY KEY NOT NULL,
    list_id text NOT NULL,
    email text NOT NULL,
    name text NOT NULL DEFAULT '',
    source text NOT NULL DEFAULT 'site',
    created_at integer NOT NULL
  )`,
  `CREATE UNIQUE INDEX IF NOT EXISTS subscribers_list_email_idx ON subscribers (list_id, email)`,
  `CREATE TABLE IF NOT EXISTS email_sequences (
    id text PRIMARY KEY NOT NULL,
    pen_name_id text NOT NULL,
    book_id text,
    name text NOT NULL,
    kind text NOT NULL,
    emails text NOT NULL DEFAULT '[]',
    status text NOT NULL DEFAULT 'draft',
    created_at integer NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS social_accounts (
    id text PRIMARY KEY NOT NULL,
    pen_name_id text NOT NULL,
    platform text NOT NULL,
    handle text NOT NULL,
    status text NOT NULL DEFAULT 'connected',
    created_at integer NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS social_posts (
    id text PRIMARY KEY NOT NULL,
    pen_name_id text NOT NULL,
    book_id text,
    platform text NOT NULL,
    content text NOT NULL,
    scheduled_at integer NOT NULL,
    status text NOT NULL DEFAULT 'scheduled',
    created_at integer NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS social_posts_pen_idx ON social_posts (pen_name_id)`,
  `CREATE TABLE IF NOT EXISTS arc_teams (
    id text PRIMARY KEY NOT NULL,
    pen_name_id text NOT NULL,
    imprint_id text,
    name text NOT NULL,
    created_at integer NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS arc_members (
    id text PRIMARY KEY NOT NULL,
    team_id text NOT NULL,
    email text NOT NULL,
    name text NOT NULL DEFAULT '',
    status text NOT NULL DEFAULT 'invited',
    created_at integer NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS ad_campaigns (
    id text PRIMARY KEY NOT NULL,
    pen_name_id text NOT NULL,
    book_id text NOT NULL,
    platform text NOT NULL,
    name text NOT NULL,
    spec text NOT NULL DEFAULT '{}',
    spend_account text NOT NULL DEFAULT 'author',
    daily_budget_cents integer NOT NULL DEFAULT 500,
    status text NOT NULL DEFAULT 'draft',
    created_at integer NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS launch_plans (
    id text PRIMARY KEY NOT NULL,
    book_id text NOT NULL,
    items text NOT NULL DEFAULT '[]',
    status text NOT NULL DEFAULT 'active',
    created_at integer NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS royalty_entries (
    id text PRIMARY KEY NOT NULL,
    pen_name_id text NOT NULL,
    book_id text,
    kind text NOT NULL,
    source text NOT NULL,
    period_month text NOT NULL,
    amount_cents integer NOT NULL,
    units integer NOT NULL DEFAULT 0,
    imported_at integer NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS royalty_pen_idx ON royalty_entries (pen_name_id)`,
  `CREATE TABLE IF NOT EXISTS universes (
    id text PRIMARY KEY NOT NULL,
    book_id text NOT NULL,
    pen_name_id text NOT NULL,
    title text NOT NULL,
    slug text NOT NULL,
    description text NOT NULL DEFAULT '',
    status text NOT NULL DEFAULT 'draft',
    created_at integer NOT NULL
  )`,
  `CREATE UNIQUE INDEX IF NOT EXISTS universes_slug_idx ON universes (slug)`,
  `CREATE TABLE IF NOT EXISTS universe_entries (
    id text PRIMARY KEY NOT NULL,
    universe_id text NOT NULL,
    kind text NOT NULL,
    title text NOT NULL,
    body text NOT NULL,
    spoiler_gate_chapter integer NOT NULL DEFAULT 0,
    canon integer NOT NULL DEFAULT 1,
    contributor_user_id text,
    created_at integer NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS universe_entries_uni_idx ON universe_entries (universe_id)`,
  `CREATE TABLE IF NOT EXISTS courses (
    id text PRIMARY KEY NOT NULL,
    book_id text NOT NULL,
    pen_name_id text NOT NULL,
    title text NOT NULL,
    slug text NOT NULL,
    description text NOT NULL DEFAULT '',
    price_cents integer NOT NULL DEFAULT 4900,
    status text NOT NULL DEFAULT 'draft',
    created_at integer NOT NULL
  )`,
  `CREATE UNIQUE INDEX IF NOT EXISTS courses_slug_idx ON courses (slug)`,
  `CREATE TABLE IF NOT EXISTS course_lessons (
    id text PRIMARY KEY NOT NULL,
    course_id text NOT NULL,
    module_index integer NOT NULL,
    module_title text NOT NULL,
    lesson_index integer NOT NULL,
    title text NOT NULL,
    content text NOT NULL,
    exercise text NOT NULL DEFAULT '',
    quiz text NOT NULL DEFAULT '[]'
  )`,
  `CREATE INDEX IF NOT EXISTS course_lessons_course_idx ON course_lessons (course_id)`,
  `CREATE TABLE IF NOT EXISTS content_artifacts (
    id text PRIMARY KEY NOT NULL,
    book_id text NOT NULL,
    kind text NOT NULL,
    title text NOT NULL,
    body text NOT NULL,
    created_at integer NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS events (
    id text PRIMARY KEY NOT NULL,
    type text NOT NULL,
    actor text NOT NULL,
    user_id text,
    subject_id text,
    amount_cents integer,
    summary text NOT NULL,
    payload text NOT NULL DEFAULT '{}',
    created_at integer NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS events_user_idx ON events (user_id)`,
  `CREATE INDEX IF NOT EXISTS events_subject_idx ON events (subject_id)`,
  `CREATE INDEX IF NOT EXISTS events_type_idx ON events (type)`,
  `CREATE TABLE IF NOT EXISTS jobs (
    id text PRIMARY KEY NOT NULL,
    type text NOT NULL,
    status text NOT NULL DEFAULT 'queued',
    payload text NOT NULL DEFAULT '{}',
    attempts integer NOT NULL DEFAULT 0,
    max_attempts integer NOT NULL DEFAULT 3,
    run_after integer NOT NULL,
    last_error text,
    created_at integer NOT NULL,
    updated_at integer NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS jobs_status_idx ON jobs (status, run_after)`,
  `CREATE TABLE IF NOT EXISTS circuits (
    job_type text PRIMARY KEY NOT NULL,
    state text NOT NULL DEFAULT 'closed',
    failure_count integer NOT NULL DEFAULT 0,
    opened_at integer,
    updated_at integer NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS incidents (
    id text PRIMARY KEY NOT NULL,
    kind text NOT NULL,
    severity text NOT NULL DEFAULT 'warning',
    detail text NOT NULL,
    status text NOT NULL DEFAULT 'open',
    created_at integer NOT NULL,
    resolved_at integer
  )`,
  `CREATE TABLE IF NOT EXISTS cogs_counters (
    day text NOT NULL,
    category text NOT NULL,
    spent_cents integer NOT NULL DEFAULT 0,
    budget_cents integer NOT NULL
  )`,
  `CREATE UNIQUE INDEX IF NOT EXISTS cogs_day_cat_idx ON cogs_counters (day, category)`,
];

export function migrateSQLiteSchema(db: Db = getDb()): number {
  for (const statement of statements) {
    db.run(sql.raw(statement));
  }
  return statements.length;
}

if (process.argv[1]?.endsWith("migrate-sqlite.ts")) {
  const count = migrateSQLiteSchema();
  console.log(`[db:migrate-sqlite] applied ${count} statement(s).`);
}
