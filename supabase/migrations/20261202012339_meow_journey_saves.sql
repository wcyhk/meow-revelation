create table public.meow_journey_saves (
    player_id uuid primary key references auth.users (id) on delete cascade,
    checkpoint jsonb not null,
    revision bigint not null default 1 check (revision > 0),
    updated_at timestamptz not null default now(),
    check (
        jsonb_typeof(checkpoint) = 'object'
        and octet_length(checkpoint::text) <= 36000
        and coalesce(checkpoint->>'floor' ~ '^([1-9]|[1-9][0-9])$', false)
        and coalesce(checkpoint->>'difficulty' in ('vigil', 'blood', 'abyss'), false)
        and coalesce(length(checkpoint->>'weapon') between 1 and 96, false)
    )
);

alter table public.meow_journey_saves enable row level security;
revoke all on table public.meow_journey_saves from public, anon, authenticated;
grant select on table public.meow_journey_saves to authenticated;
grant insert (player_id, checkpoint), update (checkpoint)
on table public.meow_journey_saves to authenticated;

create policy meow_journey_own_read on public.meow_journey_saves
for select to authenticated
using (player_id = (select auth.uid()) and not coalesce((select auth.jwt())->>'is_anonymous', 'false') = 'true');

create policy meow_journey_own_insert on public.meow_journey_saves
for insert to authenticated
with check (player_id = (select auth.uid()) and not coalesce((select auth.jwt())->>'is_anonymous', 'false') = 'true');

create policy meow_journey_own_update on public.meow_journey_saves
for update to authenticated
using (player_id = (select auth.uid()) and not coalesce((select auth.jwt())->>'is_anonymous', 'false') = 'true')
with check (player_id = (select auth.uid()) and not coalesce((select auth.jwt())->>'is_anonymous', 'false') = 'true');

create function public.meow_journey_touch_revision()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $trigger$
begin
    new.revision := old.revision + 1;
    new.updated_at := pg_catalog.now();
    return new;
end;
$trigger$;

revoke execute on function public.meow_journey_touch_revision() from public, anon, authenticated;

create trigger meow_journey_revision_before_update
before update on public.meow_journey_saves
for each row execute function public.meow_journey_touch_revision();
