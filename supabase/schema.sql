-- twin · Supabase 스키마
-- Supabase 대시보드 → SQL Editor → New query 에 이 파일 전체를 붙여 넣고 Run 하세요.
-- 여러 번 실행해도 안전하도록 if not exists / or replace 를 썼습니다.
--
-- 저장하는 것: Social(글·답변·신고·차단·포인트), 가입자 프로필(나라·파견 학교·출국일), 사용 기록(검증 지표)
-- 저장하지 않는 것: 서류 체크 상태, 보관함 파일(여권 사본 등). 이것들은 사용자 브라우저에만 저장됩니다.

-- ───────────────────────── 프로필 ─────────────────────────
create table if not exists public.profiles (
  id            uuid primary key references auth.users (id) on delete cascade,
  nickname      text not null check (char_length(nickname) between 1 and 20),
  status        text not null default 'preparing' check (status in ('preparing', 'abroad', 'returned')),
  country       text not null default 'IT',
  host_school   text,
  host_school_key text,
  departure_on  date,
  points        integer not null default 0,
  created_at    timestamptz not null default now()
);

-- 다른 사람에게는 닉네임·상태·파견 학교·포인트만 보이게 열 단위로 권한을 줍니다. (출국일은 비공개)
revoke all on public.profiles from anon, authenticated;
grant select (id, nickname, status, country, host_school, host_school_key, points, created_at) on public.profiles to anon, authenticated;
grant update (nickname, status, host_school, host_school_key, departure_on) on public.profiles to authenticated;

alter table public.profiles enable row level security;
drop policy if exists "profiles readable" on public.profiles;
create policy "profiles readable" on public.profiles for select using (true);
drop policy if exists "profiles self update" on public.profiles;
create policy "profiles self update" on public.profiles for update using (auth.uid() = id) with check (auth.uid() = id);

-- 가입하면 auth.users 의 메타데이터로 프로필을 자동으로 만듭니다.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  meta jsonb := coalesce(new.raw_user_meta_data, '{}'::jsonb);
begin
  insert into public.profiles (id, nickname, status, country, host_school, host_school_key, departure_on)
  values (
    new.id,
    left(coalesce(nullif(meta->>'nickname', ''), split_part(new.email, '@', 1)), 20),
    coalesce(nullif(meta->>'status', ''), 'preparing'),
    coalesce(nullif(meta->>'country', ''), 'IT'),
    nullif(meta->>'host_school', ''),
    nullif(meta->>'host_school_key', ''),
    nullif(meta->>'departure_on', '')::date
  )
  on conflict (id) do nothing;
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- ───────────────────────── 게시글 ─────────────────────────
-- board: school(우리 파견교) / country(나라 게시판) / question(질문) / review(후기, +100P)
create table if not exists public.posts (
  id              bigint generated always as identity primary key,
  author_id       uuid not null default auth.uid()
                  constraint posts_author_id_fkey references public.profiles (id) on delete cascade,
  board          text not null check (board in ('school', 'country', 'question', 'review')),
  country         text not null default 'IT',
  host_school     text,
  host_school_key text,
  title           text not null check (char_length(title) between 1 and 80),
  body            text not null check (char_length(body) between 1 and 4000),
  item_tag        text,
  hidden          boolean not null default false,
  created_at      timestamptz not null default now()
);
create index if not exists posts_board_idx on public.posts (board, created_at desc);
create index if not exists posts_school_idx on public.posts (host_school_key, created_at desc);

revoke all on public.posts from anon, authenticated;
grant select on public.posts to anon, authenticated;
grant insert (board, country, host_school, host_school_key, title, body, item_tag) on public.posts to authenticated;
grant delete on public.posts to authenticated;

alter table public.posts enable row level security;
drop policy if exists "posts readable" on public.posts;
create policy "posts readable" on public.posts for select using (not hidden or author_id = auth.uid());
drop policy if exists "posts insert own" on public.posts;
create policy "posts insert own" on public.posts for insert to authenticated with check (author_id = auth.uid());
drop policy if exists "posts delete own" on public.posts;
create policy "posts delete own" on public.posts for delete to authenticated using (author_id = auth.uid());

-- ───────────────────────── 답변(댓글) ─────────────────────────
create table if not exists public.post_comments (
  id         bigint generated always as identity primary key,
  post_id    bigint not null references public.posts (id) on delete cascade,
  author_id  uuid not null default auth.uid()
             constraint post_comments_author_id_fkey references public.profiles (id) on delete cascade,
  body       text not null check (char_length(body) between 1 and 2000),
  created_at timestamptz not null default now()
);
create index if not exists post_comments_post_idx on public.post_comments (post_id, created_at);

revoke all on public.post_comments from anon, authenticated;
grant select on public.post_comments to anon, authenticated;
grant insert (post_id, body) on public.post_comments to authenticated;
grant delete on public.post_comments to authenticated;

alter table public.post_comments enable row level security;
drop policy if exists "comments readable" on public.post_comments;
create policy "comments readable" on public.post_comments for select using (true);
drop policy if exists "comments insert own" on public.post_comments;
create policy "comments insert own" on public.post_comments for insert to authenticated with check (author_id = auth.uid());
drop policy if exists "comments delete own" on public.post_comments;
create policy "comments delete own" on public.post_comments for delete to authenticated using (author_id = auth.uid());

-- ───────────────────────── 신고 · 차단 ─────────────────────────
create table if not exists public.post_reports (
  id          bigint generated always as identity primary key,
  post_id     bigint not null references public.posts (id) on delete cascade,
  reporter_id uuid not null references public.profiles (id) on delete cascade default auth.uid(),
  reason      text,
  created_at  timestamptz not null default now(),
  unique (post_id, reporter_id)
);
revoke all on public.post_reports from anon, authenticated;
grant insert (post_id, reason) on public.post_reports to authenticated;
alter table public.post_reports enable row level security;
drop policy if exists "reports insert own" on public.post_reports;
create policy "reports insert own" on public.post_reports for insert to authenticated with check (reporter_id = auth.uid());

create table if not exists public.user_blocks (
  blocker_id uuid not null references public.profiles (id) on delete cascade default auth.uid(),
  blocked_id uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (blocker_id, blocked_id)
);
revoke all on public.user_blocks from anon, authenticated;
grant select, delete on public.user_blocks to authenticated;
grant insert (blocked_id) on public.user_blocks to authenticated;
alter table public.user_blocks enable row level security;
drop policy if exists "blocks own" on public.user_blocks;
create policy "blocks own" on public.user_blocks for all to authenticated
  using (blocker_id = auth.uid()) with check (blocker_id = auth.uid());

-- 신고가 3건 쌓이면 글을 자동으로 숨깁니다. 운영자가 Table Editor 에서 hidden 을 false 로 되돌릴 수 있어요.
create or replace function public.hide_reported_post()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if (select count(*) from public.post_reports where post_id = new.post_id) >= 3 then
    update public.posts set hidden = true where id = new.post_id;
  end if;
  return new;
end $$;
drop trigger if exists on_post_reported on public.post_reports;
create trigger on_post_reported after insert on public.post_reports
  for each row execute function public.hide_reported_post();

-- ───────────────────────── 후기 포인트 (+100P) ─────────────────────────
create or replace function public.review_points()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'INSERT' and new.board = 'review' then
    update public.profiles set points = points + 100 where id = new.author_id;
  elsif tg_op = 'DELETE' and old.board = 'review' then
    update public.profiles set points = greatest(points - 100, 0) where id = old.author_id;
  end if;
  return null;
end $$;
drop trigger if exists on_review_points on public.posts;
create trigger on_review_points after insert or delete on public.posts
  for each row execute function public.review_points();

-- ───────────────────────── 사용 기록 (검증 지표) ─────────────────────────
-- xyz 가설: 안내를 받은 뒤 2주 안에 출국일·파견 학교를 입력하고 가입하는 비율.
-- 브라우저마다 무작위 anon_id 를 쓰고, 이름·이메일 같은 개인정보는 넣지 않습니다.
create table if not exists public.events (
  id         bigint generated always as identity primary key,
  anon_id    text not null check (char_length(anon_id) <= 64),
  user_id    uuid references auth.users (id) on delete set null,
  name       text not null check (char_length(name) <= 40),
  props      jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
revoke all on public.events from anon, authenticated;
grant insert (anon_id, user_id, name, props) on public.events to anon, authenticated;
alter table public.events enable row level security;
drop policy if exists "events insert" on public.events;
create policy "events insert" on public.events for insert to anon, authenticated
  with check (user_id is null or user_id = auth.uid());

-- 지표 요약. SQL Editor 에서 `select * from public.kpi_summary;` 로 봅니다. (앱에서는 읽을 수 없음)
create or replace view public.kpi_summary as
select
  (select count(distinct anon_id) from public.events where name = 'plan_created')    as plans_created,
  (select count(distinct anon_id) from public.events where name = 'first_task_done') as first_task_done,
  (select count(distinct anon_id) from public.events where name = 'return_visit')    as returned_next_day,
  (select count(*) from public.profiles)                                              as signups,
  (select count(*) from public.profiles where host_school is not null and departure_on is not null) as signups_with_plan,
  (select count(*) from public.posts where board = 'review')                         as reviews;
revoke all on public.kpi_summary from anon, authenticated;
