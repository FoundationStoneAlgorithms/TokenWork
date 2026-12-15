begin;

do $$
declare
  v_ip_hash text := repeat('a', 64);
  v_allowed boolean;
  v_attempt integer;
begin
  for v_attempt in 1..10 loop
    select public.check_research_submission_rate_limit(v_ip_hash) into v_allowed;
    if not v_allowed then
      raise exception 'request % should be allowed', v_attempt;
    end if;
  end loop;

  select public.check_research_submission_rate_limit(v_ip_hash) into v_allowed;
  if v_allowed then
    raise exception 'request 11 should be rate limited';
  end if;
end;
$$;

rollback;
