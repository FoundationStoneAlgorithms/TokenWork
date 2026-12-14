begin;

alter table public.research_submissions drop column instrument_version;

insert into public.research_submissions (audience, respondent_code, answers, contact)
values (
  'founders',
  'MIGRATION-UPGRADE-TEST',
  '{"consent":["I consent"],"profile":"Synthetic legacy response"}'::jsonb,
  '{"email":"synthetic@example.org"}'::jsonb
);

alter table public.research_submissions
  add column instrument_version smallint not null default 1;

do $$
begin
  if not exists (
    select 1
    from public.research_submissions
    where respondent_code = 'MIGRATION-UPGRADE-TEST'
      and instrument_version = 1
      and answers->>'profile' = 'Synthetic legacy response'
      and contact->>'email' = 'synthetic@example.org'
  ) then
    raise exception 'legacy row was not preserved at instrument version 1';
  end if;
end;
$$;

rollback;
