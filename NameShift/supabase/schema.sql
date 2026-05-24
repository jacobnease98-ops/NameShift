-- NameShift database schema
-- Run this in Supabase Dashboard → SQL Editor

-- ─── Certificates ───────────────────────────────────────────────────────────
create table if not exists certificates (
  id                  uuid primary key default gen_random_uuid(),
  user_id             uuid references auth.users(id) on delete cascade not null,

  -- Name before marriage
  old_first_name      text not null,
  old_middle_name     text,
  old_last_name       text not null,

  -- Name after marriage (new legal name)
  new_first_name      text not null,
  new_middle_name     text,
  new_last_name       text not null,

  marriage_date       date not null,
  county              text not null,

  -- Optional personal details — used to pre-fill the SS-5 official form
  date_of_birth       date,
  current_ssn         text,       -- stored as entered (e.g. "123-45-6789")
  phone               text,
  street_address      text,
  city                text,
  state               text,
  zip_code            text,

  -- Path in Supabase Storage (certificates bucket) — null if not uploaded
  storage_path        text,

  created_at          timestamptz default now(),
  last_accessed_at    timestamptz default now(),

  unique(user_id)   -- one certificate per user for now
);

alter table certificates enable row level security;

create policy "Users manage their own certificate"
  on certificates for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- ─── Checklist progress ──────────────────────────────────────────────────────
create table if not exists checklist_progress (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid references auth.users(id) on delete cascade not null,
  agency_id    text not null,
  completed    boolean default false,
  completed_at timestamptz,
  unique(user_id, agency_id)
);

alter table checklist_progress enable row level security;

create policy "Users manage their own checklist"
  on checklist_progress for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- ─── Payments ────────────────────────────────────────────────────────────────
create table if not exists payments (
  id                        uuid primary key default gen_random_uuid(),
  user_id                   uuid references auth.users(id) on delete cascade not null,
  stripe_session_id         text unique,
  stripe_payment_intent_id  text,
  amount_cents              integer,
  status                    text default 'pending', -- pending | paid | failed
  created_at                timestamptz default now(),
  unique(user_id)   -- one payment per user
);

alter table payments enable row level security;

create policy "Users read their own payment"
  on payments for select
  using (auth.uid() = user_id);

-- ─── Documents (vault) ───────────────────────────────────────────────────────
create table if not exists documents (
  id               uuid primary key default gen_random_uuid(),
  user_id          uuid references auth.users(id) on delete cascade not null,
  form_id          text not null,          -- e.g. 'ss5', 'dl44'
  form_label       text,                   -- e.g. 'SS-5 (Social Security)'
  storage_path     text,
  storage_option   text default 'vault',   -- vault | download_only | download_and_delete
  last_accessed_at timestamptz default now(),
  created_at       timestamptz default now()
);

alter table documents enable row level security;

create policy "Users manage their own documents"
  on documents for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- ─── Helper: check if user has paid ─────────────────────────────────────────
create or replace function user_has_paid(uid uuid)
returns boolean
language sql security definer
as $$
  select exists (
    select 1 from payments where user_id = uid and status = 'paid'
  );
$$;
