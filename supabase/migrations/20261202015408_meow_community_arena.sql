begin;

create schema meow_community;
revoke all on schema meow_community from public;
grant usage on schema meow_community to authenticated;

create table meow_community.lanterns (
  player_id uuid not null references auth.users(id) on delete cascade,
  period date not null,
  floor smallint not null check (floor between 1 and 100),
  rare boolean not null default false,
  primary key(period,player_id,floor)
);
create table meow_community.splits (
  player_id uuid not null references public.meow_profiles(player_id) on delete cascade,
  difficulty text not null check (difficulty in ('vigil','blood','abyss')),
  floor smallint not null check (floor in (50,100)),
  elapsed_ms integer not null check (elapsed_ms between 5000 and 604800000),
  primary key (player_id,difficulty,floor)
);
create index meow_split_ranks on meow_community.splits (difficulty,floor,elapsed_ms);
create table meow_community.rooms (
  ticket text primary key check (ticket ~ '^[a-f0-9]{32}$'),
  owner_id uuid not null references auth.users(id) on delete cascade,
  guest_id uuid references auth.users(id) on delete cascade,
  mode text not null check (mode in ('coop','watch')),
  expires_at timestamptz not null
);
create index meow_rooms_by_owner on meow_community.rooms (owner_id);
create index meow_rooms_by_expiry on meow_community.rooms (expires_at);

alter table meow_community.lanterns enable row level security;
alter table meow_community.splits enable row level security;
alter table meow_community.rooms enable row level security;

create function public.meow_offer_lantern(p_floor smallint,p_rare boolean) returns boolean
language plpgsql security definer set search_path='' as $$
declare v_uid uuid := auth.uid(); v_period date := date_trunc('month',now() at time zone 'UTC')::date;
begin
  if v_uid is null or coalesce(auth.jwt()->>'is_anonymous','false')='true' then return false; end if;
  insert into meow_community.lanterns values(v_uid,v_period,p_floor,coalesce(p_rare,false))
    on conflict(period,player_id,floor) do update set rare=lanterns.rare or excluded.rare;
  return true;
end $$;

create function public.meow_lantern_totals() returns jsonb
language sql stable security definer set search_path='' as $$
  with month as (select floor,player_id,rare from meow_community.lanterns
    where period=date_trunc('month',now() at time zone 'UTC')::date),
  groups as (select floor,count(*) as players from month where rare group by floor having count(*)>=3)
  select jsonb_build_object('total',(select count(*) from month),'goal',500,
    'sightings',coalesce((select jsonb_object_agg(floor,players) from groups),'{}'::jsonb));
$$;

create function public.meow_submit_split(p_run_id uuid,p_floor smallint,p_elapsed integer) returns boolean
language plpgsql security definer set search_path='' as $$
declare v_uid uuid := auth.uid(); v_difficulty text;
begin
  if v_uid is null or coalesce(auth.jwt()->>'is_anonymous','false')='true' then return false; end if;
  select difficulty into v_difficulty from public.meow_runs where id=p_run_id and player_id=v_uid and highest_floor>=p_floor
    and (highest_floor>p_floor or cleared_ms=p_elapsed) and cleared_ms>=p_elapsed;
  if v_difficulty is null then return false; end if;
  insert into meow_community.splits values(v_uid,v_difficulty,p_floor,p_elapsed)
    on conflict(player_id,difficulty,floor) do update set elapsed_ms=least(splits.elapsed_ms,excluded.elapsed_ms);
  return true;
end $$;

create function public.meow_split_ranking(p_difficulty text,p_floor smallint)
returns table(display_name text,elapsed_ms integer)
language sql stable security definer set search_path='' as $$
  select p.display_name,s.elapsed_ms from meow_community.splits s
  join public.meow_profiles p on s.player_id=p.player_id
  where s.difficulty=p_difficulty and s.floor=p_floor order by s.elapsed_ms,s.player_id limit 30;
$$;

create function public.meow_arena_ticket(p_ticket text,p_mode text,p_create boolean) returns text
language plpgsql security definer set search_path='' as $$
declare v_uid uuid := auth.uid(); v_room meow_community.rooms%rowtype;
begin
  if v_uid is null or coalesce(auth.jwt()->>'is_anonymous','false')='true' or
      p_ticket is null or p_ticket !~ '^[a-f0-9]{32}$' or p_mode not in ('coop','watch') then return null; end if;
  if p_create then
    perform pg_advisory_xact_lock(hashtextextended(v_uid::text,0));
    delete from meow_community.rooms where owner_id=v_uid or expires_at<now();
    insert into meow_community.rooms(ticket,owner_id,mode,expires_at) values(p_ticket,v_uid,p_mode,now()+interval '45 minutes');
    return 'host';
  end if;
  select * into v_room from meow_community.rooms where ticket=p_ticket and expires_at>now() and mode=p_mode for update;
  if not found then return null; end if;
  if v_room.owner_id=v_uid then return 'host'; end if;
  if v_room.guest_id is not null and v_room.guest_id<>v_uid then return null; end if;
  update meow_community.rooms set guest_id=v_uid where ticket=p_ticket;
  return 'guest';
end $$;

create function meow_community.invited(p_topic text) returns boolean
language sql stable security definer set search_path='' as $$
  select p_topic ~ '^meow:[a-f0-9]{32}$' and coalesce(auth.jwt()->>'is_anonymous','false')<>'true'
    and exists(select 1 from meow_community.rooms where ticket=substr(p_topic,6) and expires_at>now()
      and (owner_id=(select auth.uid()) or guest_id=(select auth.uid())));
$$;

revoke all on function public.meow_offer_lantern(smallint,boolean),public.meow_lantern_totals(),
  public.meow_submit_split(uuid,smallint,integer),public.meow_split_ranking(text,smallint),
  public.meow_arena_ticket(text,text,boolean),meow_community.invited(text) from public,anon,authenticated;
grant execute on function public.meow_lantern_totals(),public.meow_split_ranking(text,smallint) to anon,authenticated;
grant execute on function public.meow_offer_lantern(smallint,boolean),public.meow_submit_split(uuid,smallint,integer),
  public.meow_arena_ticket(text,text,boolean),meow_community.invited(text) to authenticated;

create policy meow_arena_receive on realtime.messages for select to authenticated
  using (extension='broadcast' and (select meow_community.invited(realtime.topic())));
create policy meow_arena_send on realtime.messages for insert to authenticated
  with check (extension='broadcast' and (select meow_community.invited(realtime.topic())));

commit;
