-- Nexus Book Awards — database schema
-- Safe to run repeatedly (npm run db:migrate): every statement is idempotent.

CREATE EXTENSION IF NOT EXISTS pgcrypto; -- gen_random_uuid()

-- Admin team members who can log in to /admin
CREATE TABLE IF NOT EXISTS admins (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email         text NOT NULL UNIQUE,
  name          text NOT NULL,
  password_hash text NOT NULL,
  created_at    timestamptz NOT NULL DEFAULT now(),
  last_login_at timestamptz
);

-- Human-friendly entry numbers: NBA-2027-00001
CREATE SEQUENCE IF NOT EXISTS submission_ref_seq START 1;

-- One row per book nomination (may cover several categories)
CREATE TABLE IF NOT EXISTS submissions (
  id                  uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  reference           text NOT NULL UNIQUE,
  author_name         text NOT NULL,
  email               text NOT NULL,
  phone               text,
  book_title          text NOT NULL,
  publisher_type      text NOT NULL,
  copyright_year      int  NOT NULL CHECK (copyright_year BETWEEN 2017 AND 2027),
  isbn                text,
  edition_target      text NOT NULL,
  categories          text[] NOT NULL,
  synopsis            text NOT NULL,
  author_bio          text NOT NULL,
  purchase_links      text,
  website_and_socials text,
  is_audiobook        boolean NOT NULL DEFAULT false,
  audiobook_gift_code text,
  human_authored      boolean NOT NULL,
  fee_per_entry_cents int NOT NULL,
  total_cents         int NOT NULL,
  currency            text NOT NULL DEFAULT 'USD',
  -- received → screening → judging → gold/silver/bronze | not_awarded | declined
  status              text NOT NULL DEFAULT 'received',
  -- unpaid → paid | refunded | failed
  payment_status      text NOT NULL DEFAULT 'unpaid',
  payment_tx_ref      text UNIQUE,
  payment_provider_id text,
  paid_at             timestamptz,
  admin_notes         text,
  created_at          timestamptz NOT NULL DEFAULT now(),
  updated_at          timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS submissions_created_idx ON submissions (created_at DESC);
CREATE INDEX IF NOT EXISTS submissions_status_idx  ON submissions (status);
CREATE INDEX IF NOT EXISTS submissions_email_idx   ON submissions (lower(email));

-- Uploaded files (manuscript, cover, author photo), stored in Postgres for now.
-- Files arrive in chunks so each request stays under Vercel's 4.5 MB body limit.
CREATE TABLE IF NOT EXISTS files (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  submission_id uuid REFERENCES submissions(id) ON DELETE CASCADE,
  kind          text NOT NULL CHECK (kind IN ('manuscript', 'cover', 'author_photo')),
  filename      text NOT NULL,
  mime_type     text NOT NULL,
  size_bytes    bigint NOT NULL,
  total_chunks  int NOT NULL,
  upload_token  text NOT NULL,          -- proves the uploader owns this file before it's attached
  completed     boolean NOT NULL DEFAULT false,
  created_at    timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS files_submission_idx ON files (submission_id);

CREATE TABLE IF NOT EXISTS file_chunks (
  file_id uuid NOT NULL REFERENCES files(id) ON DELETE CASCADE,
  idx     int  NOT NULL,
  data    bytea NOT NULL,
  PRIMARY KEY (file_id, idx)
);

-- Status changes and notes, shown as a timeline in the admin
CREATE TABLE IF NOT EXISTS submission_events (
  id            bigserial PRIMARY KEY,
  submission_id uuid NOT NULL REFERENCES submissions(id) ON DELETE CASCADE,
  admin_id      uuid REFERENCES admins(id) ON DELETE SET NULL,
  type          text NOT NULL,   -- created | status | payment | note | email
  message       text NOT NULL,
  created_at    timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS submission_events_sub_idx ON submission_events (submission_id, created_at);

CREATE TABLE IF NOT EXISTS contact_messages (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name       text NOT NULL,
  email      text NOT NULL,
  subject    text NOT NULL,
  message    text NOT NULL,
  handled    boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS newsletter_subscribers (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email           text NOT NULL UNIQUE,
  created_at      timestamptz NOT NULL DEFAULT now(),
  unsubscribed_at timestamptz
);

-- Every email we try to send, so the admin can see what went out (or failed)
CREATE TABLE IF NOT EXISTS email_log (
  id            bigserial PRIMARY KEY,
  submission_id uuid REFERENCES submissions(id) ON DELETE SET NULL,
  to_email      text NOT NULL,
  subject       text NOT NULL,
  template      text NOT NULL,
  status        text NOT NULL,  -- sent | failed | logged (no SMTP configured)
  error         text,
  created_at    timestamptz NOT NULL DEFAULT now()
);

-- ── Public book & author pages ──
-- An entry appears on the website only after an admin publishes it.
ALTER TABLE submissions ADD COLUMN IF NOT EXISTS is_published  boolean NOT NULL DEFAULT false;
ALTER TABLE submissions ADD COLUMN IF NOT EXISTS published_at  timestamptz;
ALTER TABLE submissions ADD COLUMN IF NOT EXISTS book_slug     text;
ALTER TABLE submissions ADD COLUMN IF NOT EXISTS author_slug   text;
ALTER TABLE submissions ADD COLUMN IF NOT EXISTS consent_public_page boolean NOT NULL DEFAULT false;
CREATE UNIQUE INDEX IF NOT EXISTS submissions_book_slug_idx ON submissions (book_slug) WHERE book_slug IS NOT NULL;
CREATE INDEX IF NOT EXISTS submissions_author_slug_idx ON submissions (author_slug) WHERE is_published;
CREATE INDEX IF NOT EXISTS submissions_published_idx ON submissions (published_at DESC) WHERE is_published;

-- Author's website & social profiles, one field per platform: {"website": "...", "instagram": "...", ...}
ALTER TABLE submissions ADD COLUMN IF NOT EXISTS social_links jsonb NOT NULL DEFAULT '{}'::jsonb;

-- Pen name (shown publicly instead of the legal name when given), subtitle,
-- and who filled in the form (the author, an agent, a publisher…).
ALTER TABLE submissions ADD COLUMN IF NOT EXISTS pen_name               text;
ALTER TABLE submissions ADD COLUMN IF NOT EXISTS subtitle               text;
ALTER TABLE submissions ADD COLUMN IF NOT EXISTS submitter_relationship text NOT NULL DEFAULT 'author';
ALTER TABLE submissions ADD COLUMN IF NOT EXISTS submitter_name         text;

-- ── Payments by country ──
-- Authors based in Nigeria pay in naira through Paystack; everyone else in USD.
-- residence: what the author chose on the form ('NG' or 'INTL').
-- ip_country: where the request came from (Vercel geo header), to spot mismatches.
ALTER TABLE submissions ADD COLUMN IF NOT EXISTS residence        text;
ALTER TABLE submissions ADD COLUMN IF NOT EXISTS ip_country       text;
ALTER TABLE submissions ADD COLUMN IF NOT EXISTS payment_provider text; -- paystack | flutterwave | null (manual)

-- Site settings the admin can change, e.g. key 'pricing' → {"usdCents": 5340, "ngnKobo": 2000000}
CREATE TABLE IF NOT EXISTS settings (
  key         text PRIMARY KEY,
  value       jsonb NOT NULL,
  updated_by  uuid REFERENCES admins(id) ON DELETE SET NULL,
  updated_at  timestamptz NOT NULL DEFAULT now()
);

-- ── Newsletter extras ──
-- name (optional), where they signed up (home, footer, medalists…), and a secret
-- token for the unsubscribe link in every email.
ALTER TABLE newsletter_subscribers ADD COLUMN IF NOT EXISTS name   text;
ALTER TABLE newsletter_subscribers ADD COLUMN IF NOT EXISTS source text;
ALTER TABLE newsletter_subscribers ADD COLUMN IF NOT EXISTS unsubscribe_token text NOT NULL DEFAULT encode(gen_random_bytes(24), 'hex');
CREATE UNIQUE INDEX IF NOT EXISTS newsletter_unsubscribe_token_idx ON newsletter_subscribers (unsubscribe_token);

-- Entries paying online (Paystack / Flutterwave) stay "unfinished" until paid:
-- hidden from the admin list and totals, and no confirmation emails go out.
ALTER TABLE submissions ADD COLUMN IF NOT EXISTS checkout_pending boolean NOT NULL DEFAULT false;

-- Judges shown on /judges and the About page, managed in Admin → Judges.
-- The photo is stored here (resized in the browser to ~800px, so usually under 200 KB).
CREATE TABLE IF NOT EXISTS judges (
  id               uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name             text NOT NULL,
  role             text,
  bio              text NOT NULL DEFAULT '',
  photo            bytea,
  photo_mime       text,
  photo_updated_at timestamptz,
  sort_order       int NOT NULL DEFAULT 0,
  is_published     boolean NOT NULL DEFAULT true,
  created_at       timestamptz NOT NULL DEFAULT now(),
  updated_at       timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS judges_order_idx ON judges (sort_order, created_at);
-- Judge profile pages live at /judges/<slug> (made from the name when saved).
ALTER TABLE judges ADD COLUMN IF NOT EXISTS slug text;
CREATE UNIQUE INDEX IF NOT EXISTS judges_slug_idx ON judges (slug);
