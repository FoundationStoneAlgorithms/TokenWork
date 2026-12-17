do $$
declare
  v_expired_hash text := repeat('b', 64);
  v_fresh_hash text := repeat('c', 64);
  v_recent_hash text := repeat('d', 64);
  v_cleanup_command text;
  v_cleanup_schedule text;
begin
  if pg_catalog.to_regclass('cron.job') is null then
    raise exception 'research submission rate-limit cleanup job is missing';
  end if;

  select command, schedule
  into v_cleanup_command, v_cleanup_schedule
  from cron.job
  where jobname = 'research-submission-rate-limit-cleanup';

  if not found then
    raise exception 'research submission rate-limit cleanup job is missing';
  end if;

  if v_cleanup_schedule <> '* * * * *' then
    raise exception 'rate-limit cleanup must run every minute';
  end if;

  insert into public.research_submission_rate_limits (
    ip_hash,
    window_started_at,
    submission_count,
    last_seen_at
  )
  values
    (
      v_expired_hash,
      pg_catalog.statement_timestamp() - interval '1 day 1 minute',
      1,
      pg_catalog.statement_timestamp() - interval '1 day 1 minute'
    ),
    (
      v_fresh_hash,
      pg_catalog.statement_timestamp(),
      1,
      pg_catalog.statement_timestamp()
    ),
    (
      v_recent_hash,
      pg_catalog.statement_timestamp() - interval '23 hours 59 minutes',
      1,
      pg_catalog.statement_timestamp() - interval '23 hours 59 minutes'
    );

  execute v_cleanup_command;

  if exists (
    select 1
    from public.research_submission_rate_limits
    where ip_hash = v_expired_hash
  ) then
    raise exception 'expired rate-limit hash was not removed';
  end if;

  if not exists (
    select 1
    from public.research_submission_rate_limits
    where ip_hash = v_fresh_hash
  ) then
    raise exception 'fresh rate-limit hash was removed';
  end if;

  if not exists (
    select 1
    from public.research_submission_rate_limits
    where ip_hash = v_recent_hash
  ) then
    raise exception 'rate-limit hash younger than one day was removed';
  end if;

  delete from public.research_submission_rate_limits
  where ip_hash in (v_expired_hash, v_fresh_hash, v_recent_hash);
end;
$$;
