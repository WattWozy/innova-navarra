-- Innova Navarra: esquema inicial.
--
-- Security model
-- * The publishable/anon key ships to the browser, so anyone can call the
--   Supabase API directly. Every rule therefore lives here, in Postgres,
--   not only in the Next.js server code.
-- * profiles: nobody can SELECT other people's rows from the table. Reads go
--   through visible_profiles(), which blanks each field the viewer is not
--   allowed to see according to the owner's per-field visibility settings.
-- * Everything else (posts, connections, messages) is protected by RLS.

create extension if not exists pgcrypto;

create type public.role_id as enum ('innovator', 'company', 'mentor', 'investor', 'host');
create type public.post_type as enum ('update', 'challenge', 'show_tell', 'question');

-- ---------------------------------------------------------------------------
-- Profiles
-- ---------------------------------------------------------------------------

create table public.profiles (
  id            uuid primary key references auth.users (id) on delete cascade,
  name          text not null default '' check (char_length(name) <= 120),
  role          public.role_id not null default 'innovator',
  headline      text not null default '' check (char_length(headline) <= 200),
  organization  text not null default '' check (char_length(organization) <= 160),
  location      text not null default '' check (char_length(location) <= 160),
  bio           text not null default '' check (char_length(bio) <= 2000),
  offers        text[] not null default '{}',
  needs         text[] not null default '{}',
  role_details  jsonb not null default '{}'::jsonb,
  contact_email text not null default '' check (char_length(contact_email) <= 254),
  -- Map of field key -> 'public' | 'members' | 'connections' | 'private'.
  -- Missing keys fall back to 'members' (see can_see).
  visibility    jsonb not null default '{}'::jsonb,
  verified      boolean not null default false,
  -- A profile appears in the directory only once its owner has saved it.
  onboarded     boolean not null default false,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "owner reads own profile" on public.profiles
  for select to authenticated using (id = (select auth.uid()));

create policy "owner updates own profile" on public.profiles
  for update to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

-- Supabase grants everything on public tables by default; narrow it.
-- `verified` is deliberately not updatable by users.
revoke all on public.profiles from anon, authenticated;
grant select on public.profiles to authenticated;
grant update (name, role, headline, organization, location, bio, offers, needs,
              role_details, contact_email, visibility, onboarded, updated_at)
  on public.profiles to authenticated;

-- New auth user -> empty, not-yet-onboarded profile.
create function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id) values (new.id);
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------------
-- Connections (double opt-in) and direct messages
-- ---------------------------------------------------------------------------

create table public.connections (
  id           uuid primary key default gen_random_uuid(),
  requester_id uuid not null references public.profiles (id) on delete cascade,
  addressee_id uuid not null references public.profiles (id) on delete cascade,
  status       text not null default 'pending' check (status in ('pending', 'accepted')),
  intro_note   text not null check (char_length(intro_note) between 1 and 1000),
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  check (requester_id <> addressee_id)
);

-- One connection per pair, whichever side started it.
create unique index connections_pair_idx on public.connections
  (least(requester_id, addressee_id), greatest(requester_id, addressee_id));

alter table public.connections enable row level security;

create policy "participants read connections" on public.connections
  for select to authenticated
  using ((select auth.uid()) in (requester_id, addressee_id));

create policy "users send intro requests" on public.connections
  for insert to authenticated
  with check (requester_id = (select auth.uid()) and status = 'pending');

create policy "addressee accepts" on public.connections
  for update to authenticated
  using (addressee_id = (select auth.uid()))
  with check (addressee_id = (select auth.uid()) and status = 'accepted');

create policy "participants remove connection" on public.connections
  for delete to authenticated
  using ((select auth.uid()) in (requester_id, addressee_id));

revoke all on public.connections from anon, authenticated;
grant select, insert, delete on public.connections to authenticated;
grant update (status, updated_at) on public.connections to authenticated;

create table public.messages (
  id            uuid primary key default gen_random_uuid(),
  connection_id uuid not null references public.connections (id) on delete cascade,
  sender_id     uuid not null references public.profiles (id) on delete cascade,
  body          text not null check (char_length(body) between 1 and 4000),
  created_at    timestamptz not null default now()
);

create index messages_connection_idx on public.messages (connection_id, created_at);

alter table public.messages enable row level security;

create policy "participants read messages" on public.messages
  for select to authenticated
  using (exists (
    select 1 from public.connections c
    where c.id = connection_id
      and (select auth.uid()) in (c.requester_id, c.addressee_id)
  ));

create policy "participants send messages on accepted connections" on public.messages
  for insert to authenticated
  with check (
    sender_id = (select auth.uid())
    and exists (
      select 1 from public.connections c
      where c.id = connection_id
        and c.status = 'accepted'
        and (select auth.uid()) in (c.requester_id, c.addressee_id)
    )
  );

revoke all on public.messages from anon, authenticated;
grant select, insert on public.messages to authenticated;

-- ---------------------------------------------------------------------------
-- Posts, replies, endorsements (members only)
-- ---------------------------------------------------------------------------

create table public.posts (
  id         uuid primary key default gen_random_uuid(),
  author_id  uuid not null references public.profiles (id) on delete cascade,
  type       public.post_type not null,
  title      text not null check (char_length(title) between 1 and 200),
  body       text not null check (char_length(body) between 1 and 5000),
  tags       text[] not null default '{}' check (cardinality(tags) <= 5),
  created_at timestamptz not null default now()
);

create index posts_created_idx on public.posts (created_at desc);

create table public.replies (
  id         uuid primary key default gen_random_uuid(),
  post_id    uuid not null references public.posts (id) on delete cascade,
  author_id  uuid not null references public.profiles (id) on delete cascade,
  body       text not null check (char_length(body) between 1 and 2000),
  created_at timestamptz not null default now()
);

create index replies_post_idx on public.replies (post_id, created_at);

create table public.endorsements (
  post_id    uuid not null references public.posts (id) on delete cascade,
  profile_id uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (post_id, profile_id)
);

alter table public.posts enable row level security;
alter table public.replies enable row level security;
alter table public.endorsements enable row level security;

create policy "members read posts" on public.posts
  for select to authenticated using (true);
create policy "members write own posts" on public.posts
  for insert to authenticated with check (author_id = (select auth.uid()));
create policy "authors delete own posts" on public.posts
  for delete to authenticated using (author_id = (select auth.uid()));

create policy "members read replies" on public.replies
  for select to authenticated using (true);
create policy "members write own replies" on public.replies
  for insert to authenticated with check (author_id = (select auth.uid()));
create policy "authors delete own replies" on public.replies
  for delete to authenticated using (author_id = (select auth.uid()));

create policy "members read endorsements" on public.endorsements
  for select to authenticated using (true);
create policy "members endorse as themselves" on public.endorsements
  for insert to authenticated with check (profile_id = (select auth.uid()));
create policy "members remove own endorsement" on public.endorsements
  for delete to authenticated using (profile_id = (select auth.uid()));

revoke all on public.posts, public.replies, public.endorsements from anon, authenticated;
grant select, insert, delete on public.posts, public.replies, public.endorsements to authenticated;

-- ---------------------------------------------------------------------------
-- Field-level visibility
-- ---------------------------------------------------------------------------

-- Viewer levels: 0 anonymous, 1 member, 2 accepted connection, 3 owner.
-- Field levels:  public 0, members 1, connections 2, private 3.
create function public.can_see(vis jsonb, field text, viewer_level int)
returns boolean
language sql
immutable
set search_path = ''
as $$
  select viewer_level >= case coalesce(vis ->> field, 'members')
    when 'public' then 0
    when 'members' then 1
    when 'connections' then 2
    else 3
  end;
$$;

-- The only way to read other people's profiles. Name, role and verified
-- are always public; every other field is NULL when hidden from the viewer.
create function public.visible_profiles(only_id uuid default null)
returns table (
  id            uuid,
  name          text,
  role          public.role_id,
  verified      boolean,
  headline      text,
  organization  text,
  location      text,
  bio           text,
  offers        text[],
  needs         text[],
  role_details  jsonb,
  contact_email text,
  hidden_fields text[]
)
language sql
stable
security definer
set search_path = ''
as $$
  with viewer as (select auth.uid() as uid),
  scoped as (
    select p.*,
      case
        when v.uid is null then 0
        when p.id = v.uid then 3
        when exists (
          select 1 from public.connections c
          where c.status = 'accepted'
            and ((c.requester_id = v.uid and c.addressee_id = p.id)
              or (c.addressee_id = v.uid and c.requester_id = p.id))
        ) then 2
        else 1
      end as lvl
    from public.profiles p, viewer v
    where p.onboarded
      and (only_id is null or p.id = only_id)
  )
  select
    s.id,
    s.name,
    s.role,
    s.verified,
    case when public.can_see(s.visibility, 'headline', s.lvl) then s.headline end,
    case when public.can_see(s.visibility, 'organization', s.lvl) then s.organization end,
    case when public.can_see(s.visibility, 'location', s.lvl) then s.location end,
    case when public.can_see(s.visibility, 'bio', s.lvl) then s.bio end,
    case when public.can_see(s.visibility, 'offers', s.lvl) then s.offers end,
    case when public.can_see(s.visibility, 'needs', s.lvl) then s.needs end,
    (select coalesce(jsonb_object_agg(d.key, d.value), '{}'::jsonb)
       from jsonb_each_text(s.role_details) d
      where public.can_see(s.visibility, d.key, s.lvl)),
    case when public.can_see(s.visibility, 'contactEmail', s.lvl) then s.contact_email end,
    array(
      select f from unnest(
        array['headline', 'organization', 'location', 'bio', 'offers', 'needs', 'contactEmail']
        || array(select jsonb_object_keys(s.role_details))
      ) f
      where not public.can_see(s.visibility, f, s.lvl)
    )
  from scoped s
  order by s.created_at;
$$;

revoke all on function public.visible_profiles(uuid) from public;
grant execute on function public.visible_profiles(uuid) to anon, authenticated;
