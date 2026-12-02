begin;

create table meow_community.boss_polish_votes (
  ballot text not null,
  player_id uuid not null references auth.users(id) on delete cascade,
  candidate text not null check (candidate in ('floor-20','floor-40','floor-80')),
  primary key (ballot,player_id)
);
create index meow_boss_polish_votes_candidate on meow_community.boss_polish_votes(ballot,candidate);
create index meow_boss_polish_votes_player on meow_community.boss_polish_votes(player_id);
alter table meow_community.boss_polish_votes enable row level security;
revoke all on meow_community.boss_polish_votes from public,anon,authenticated;

create function public.meow_boss_polish_status() returns jsonb
language sql stable security definer set search_path=''
as $$
  select jsonb_build_object(
    'ends_at','2027-01-01T00:00:00+08:00',
    'open',now()<timestamptz '2027-01-01T00:00:00+08:00',
    'mine',(select v.candidate from meow_community.boss_polish_votes v
      where v.ballot='winter-2026' and v.player_id=auth.uid()
        and coalesce(auth.jwt()->>'is_anonymous','false')<>'true'),
    'totals',(select jsonb_object_agg(c.candidate,c.total)
      from (select candidate,count(*) total from meow_community.boss_polish_votes where ballot='winter-2026' group by candidate) c)
  );
$$;

create function public.meow_boss_polish_vote(p_candidate text) returns jsonb
language plpgsql security definer set search_path=''
as $$
declare account uuid:=auth.uid();
begin
  if account is null or coalesce(auth.jwt()->>'is_anonymous','false')='true' then
    raise exception 'authenticated account required' using errcode='42501';
  end if;
  if now()>=timestamptz '2027-01-01T00:00:00+08:00' then
    raise exception 'ballot closed' using errcode='22023';
  end if;
  if p_candidate is null or p_candidate not in ('floor-20','floor-40','floor-80') then
    raise exception 'unknown candidate' using errcode='22023';
  end if;
  insert into meow_community.boss_polish_votes(ballot,player_id,candidate)
    values('winter-2026',account,p_candidate)
    on conflict(ballot,player_id) do update set candidate=excluded.candidate;
  return public.meow_boss_polish_status();
end;
$$;

revoke all on function public.meow_boss_polish_status() from public,anon,authenticated;
revoke all on function public.meow_boss_polish_vote(text) from public,anon,authenticated;
grant execute on function public.meow_boss_polish_status() to anon,authenticated;
grant execute on function public.meow_boss_polish_vote(text) to authenticated;

commit;
