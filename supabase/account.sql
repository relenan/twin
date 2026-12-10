-- twin · 아이디 로그인 + 가입 정보(본인만 보기)
-- Supabase 대시보드 → SQL Editor → New query 에 이 파일 전체를 붙여 넣고 Run 하세요. (schema.sql 을 먼저 실행한 상태여야 해요)
-- 여러 번 실행해도 안전해요.
--
-- 같이 해 주세요: Authentication → Sign In / Providers → Email → "Confirm email" 끄기
--   아이디로 가입하면 앱이 '아이디@id.twin.invalid' 형태의 내부 주소를 만들어 써요. 실제 메일이 아니라서 인증 메일을 받을 수 없어요.
--
-- 저장하는 것 (member_private 표 — 본인만 읽을 수 있어요)
--   아이디, 이름, 휴대폰 번호, 소속 학교, 학번
-- 다른 사람에게 보이는 것 (profiles 표 — 원래대로)
--   닉네임(처음엔 아이디), 지금 상태, 나라, 파견 학교, 포인트

create table if not exists public.member_private (
  id          uuid primary key references public.profiles (id) on delete cascade,
  login_id    text not null unique check (login_id ~ '^[a-z][a-z0-9_]{3,19}$'),
  real_name   text not null check (char_length(real_name) between 1 and 30),
  phone       text not null check (phone ~ '^01[0-9]-?[0-9]{3,4}-?[0-9]{4}$'),
  home_school text not null check (char_length(home_school) between 1 and 60),
  student_id  text not null check (student_id ~ '^[0-9A-Za-z-]{4,20}$'),
  agreed_at   timestamptz not null default now(),
  created_at  timestamptz not null default now()
);

revoke all on public.member_private from anon, authenticated;
grant select on public.member_private to authenticated;
grant update (real_name, phone, home_school, student_id) on public.member_private to authenticated;

alter table public.member_private enable row level security;
drop policy if exists "private self read" on public.member_private;
create policy "private self read" on public.member_private for select to authenticated using (auth.uid() = id);
drop policy if exists "private self update" on public.member_private;
create policy "private self update" on public.member_private for update to authenticated using (auth.uid() = id) with check (auth.uid() = id);

-- 가입하면 프로필(공개)과 가입 정보(비공개)를 함께 만들어요.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  meta jsonb := coalesce(new.raw_user_meta_data, '{}'::jsonb);
begin
  insert into public.profiles (id, nickname, status, country, host_school, host_school_key, departure_on)
  values (
    new.id,
    left(coalesce(nullif(meta->>'nickname', ''), nullif(meta->>'login_id', ''), split_part(new.email, '@', 1)), 20),
    coalesce(nullif(meta->>'status', ''), 'preparing'),
    coalesce(nullif(meta->>'country', ''), 'IT'),
    nullif(meta->>'host_school', ''),
    nullif(meta->>'host_school_key', ''),
    nullif(meta->>'departure_on', '')::date
  )
  on conflict (id) do nothing;

  if nullif(meta->>'login_id', '') is not null then
    insert into public.member_private (id, login_id, real_name, phone, home_school, student_id)
    values (new.id, lower(meta->>'login_id'), meta->>'real_name', meta->>'phone', meta->>'home_school', meta->>'student_id')
    on conflict (id) do nothing;
  end if;
  return new;
end $$;

-- 아이디 중복 확인: 아이디가 비어 있는지만 알려줘요(다른 정보는 돌려주지 않아요).
create or replace function public.login_id_available(p_login_id text)
returns boolean language sql stable security definer set search_path = public as $$
  select not exists (select 1 from public.member_private where login_id = lower(p_login_id))
     and not exists (select 1 from auth.users where email = lower(p_login_id) || '@id.twin.invalid')
$$;
revoke all on function public.login_id_available(text) from public;
grant execute on function public.login_id_available(text) to anon, authenticated;

-- 회원 탈퇴: 본인 계정만 지울 수 있어요. 프로필 · 가입 정보 · 글 · 답변이 함께 지워져요.
create or replace function public.delete_my_account()
returns void language plpgsql security definer set search_path = public, auth as $$
begin
  if auth.uid() is null then
    raise exception 'not signed in';
  end if;
  delete from auth.users where id = auth.uid();
end $$;
revoke all on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;