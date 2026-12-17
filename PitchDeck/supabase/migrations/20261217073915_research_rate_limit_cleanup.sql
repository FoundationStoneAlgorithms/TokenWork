create extension if not exists pg_cron with schema pg_catalog;

-- Run independently of submission traffic so expired IP hashes do not linger.
select cron.schedule(
  'research-submission-rate-limit-cleanup',
  '* * * * *',
  $cleanup$
    delete from public.research_submission_rate_limits
    where last_seen_at < pg_catalog.statement_timestamp() - interval '1 day';
  $cleanup$
);
