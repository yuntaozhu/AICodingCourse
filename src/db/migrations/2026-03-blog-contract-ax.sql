-- Blog P0–P3 schema increments (idempotent-ish; run against Postgres before deploying subscribe/events).
-- Prefer: npm run db:push:vercel  when linked to the target DB.

ALTER TABLE blog_posts
  ADD COLUMN IF NOT EXISTS editorial_kind text NOT NULL DEFAULT 'empirical',
  ADD COLUMN IF NOT EXISTS maturity_stage text NOT NULL DEFAULT 'evergreen',
  ADD COLUMN IF NOT EXISTS evidence_chain_json jsonb NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS explorable_model_id text NOT NULL DEFAULT '';

CREATE TABLE IF NOT EXISTS blog_subscribers (
  id serial PRIMARY KEY,
  email text NOT NULL,
  frequency text NOT NULL DEFAULT 'weekly',
  source_slug text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT 'active',
  unsubscribe_token text NOT NULL UNIQUE,
  created_at timestamp NOT NULL DEFAULT now(),
  updated_at timestamp NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS blog_subscribers_email_uidx ON blog_subscribers (email);

CREATE TABLE IF NOT EXISTS blog_events (
  id serial PRIMARY KEY,
  slug text NOT NULL,
  event_type text NOT NULL,
  utm_source text NOT NULL DEFAULT '',
  created_at timestamp NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS blog_events_slug_created_idx ON blog_events (slug, created_at DESC);

-- Federated replies land as pending_federation until staff approves to visible.
-- blog_comments.status already text; no ALTER required beyond app-level enum usage.
