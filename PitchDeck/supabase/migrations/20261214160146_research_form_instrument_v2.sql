create table if not exists public.research_submissions (
  id uuid primary key default gen_random_uuid(),
  audience text not null check (audience in ('founders', 'investors', 'counsel', 'partners')),
  respondent_code text not null default '' check (char_length(respondent_code) <= 200),
  quote_allowed boolean not null default false,
  answers jsonb not null check (
    jsonb_typeof(answers) = 'object'
    and not (answers ?| array['name', 'email', 'phone'])
  ),
  contact jsonb check (contact is null or jsonb_typeof(contact) = 'object'),
  instrument_version smallint not null default 1,
  created_at timestamptz not null default now()
);

alter table public.research_submissions
  add column if not exists instrument_version smallint not null default 1;

alter table public.research_submissions
  alter column instrument_version set default 2;

do $$
begin
  if not exists (
    select 1
    from pg_catalog.pg_constraint
    where conname = 'research_submissions_instrument_version_check'
      and conrelid = 'public.research_submissions'::regclass
  ) then
    alter table public.research_submissions
      add constraint research_submissions_instrument_version_check
      check (instrument_version in (1, 2));
  end if;
end;
$$;

alter table public.research_submissions enable row level security;
revoke all on table public.research_submissions from public, anon, authenticated;
grant insert, select, delete on table public.research_submissions to service_role;

create table if not exists public.research_submission_rate_limits (
  ip_hash text primary key check (ip_hash ~ '^[a-f0-9]{64}$'),
  window_started_at timestamptz not null,
  submission_count integer not null default 1 check (submission_count > 0),
  last_seen_at timestamptz not null
);

comment on table public.research_submission_rate_limits is
  'Stores keyed hashes of Vercel client IPs for short-lived market research submission limits.';

create index if not exists research_submission_rate_limits_last_seen_idx
  on public.research_submission_rate_limits (last_seen_at);

alter table public.research_submission_rate_limits enable row level security;
revoke all on table public.research_submission_rate_limits from public, anon, authenticated;
grant select, insert, update, delete
  on table public.research_submission_rate_limits to service_role;

create or replace function public.check_research_submission_rate_limit(p_ip_hash text)
returns boolean
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_now timestamptz := pg_catalog.statement_timestamp();
  v_submission_count integer;
begin
  if p_ip_hash is null or p_ip_hash !~ '^[a-f0-9]{64}$' then
    return false;
  end if;

  insert into public.research_submission_rate_limits as current_limit (
    ip_hash,
    window_started_at,
    submission_count,
    last_seen_at
  )
  values (p_ip_hash, v_now, 1, v_now)
  on conflict (ip_hash) do update
  set
    window_started_at = case
      when current_limit.window_started_at <= v_now - interval '15 minutes' then v_now
      else current_limit.window_started_at
    end,
    submission_count = case
      when current_limit.window_started_at <= v_now - interval '15 minutes' then 1
      else current_limit.submission_count + 1
    end,
    last_seen_at = v_now
  returning submission_count into v_submission_count;

  delete from public.research_submission_rate_limits
  where last_seen_at < v_now - interval '1 day';

  return v_submission_count <= 10;
end;
$$;

revoke all on function public.check_research_submission_rate_limit(text)
  from public, anon, authenticated;
grant execute on function public.check_research_submission_rate_limit(text)
  to service_role;
