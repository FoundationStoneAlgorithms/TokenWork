create table public.research_submissions (
  id uuid primary key default gen_random_uuid(),
  audience text not null check (audience in ('founders', 'investors', 'counsel', 'partners')),
  respondent_code text not null default '' check (char_length(respondent_code) <= 200),
  quote_allowed boolean not null default false,
  answers jsonb not null check (
    jsonb_typeof(answers) = 'object'
    and not (answers ?| array['name', 'email', 'phone'])
  ),
  contact jsonb check (contact is null or jsonb_typeof(contact) = 'object'),
  created_at timestamptz not null default now()
);

alter table public.research_submissions enable row level security;
revoke all on public.research_submissions from anon, authenticated;
grant insert, select, delete on public.research_submissions to service_role;
