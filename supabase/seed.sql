-- twin · 커뮤니티 더미 데이터
-- Supabase 대시보드 → SQL Editor → New query 에 이 파일 전체를 붙여 넣고 Run 하세요.
-- 여러 번 실행해도 같은 데이터로 다시 채워져요(앞서 넣은 더미 글은 지우고 새로 넣어요).
--
-- 무엇을 넣나요?
--   더미 사용자 19명(14개 나라) · 글 44개(학교/나라/질문/후기 게시판) · 답변 57개
--   더미 사용자는 이메일이 '@seed.twin.invalid' 로 끝나고 비밀번호가 없어서 로그인할 수 없어요.
--   후기 글을 넣으면 작성자에게 +100P 가 자동으로 쌓여요.
--
-- 지우고 싶을 때 (사용자·글·답변이 한 번에 지워져요):
--   delete from auth.users where email like '%@seed.twin.invalid';

-- SQL Editor 에서 앞 문장이 만든 표를 뒤 문장이 못 찾는 일이 없도록, 데이터 넣는 부분 전체를 DO 블록 하나로 실행해요.
-- 작업용 스키마(twin_seed)는 블록 끝에서 지워요.
do $seed$
begin
create schema if not exists twin_seed;

-- 학교 키는 앱의 schoolKey() 와 같은 규칙으로 만들어요: 괄호 안 지우기 → 공백·가운뎃점·마침표·쉼표·하이픈 지우기 → 소문자

drop table if exists twin_seed.users;
create table twin_seed.users (h text primary key, id uuid, nickname text, status text, country text, school text);
insert into twin_seed.users values
  ('napoli',    '5eed0000-0000-4000-8000-000000000001', '나폴리선배',       'returned',  'IT', '나폴리 페데리코 2세 대학교 (Università degli Studi di Napoli Federico II)'),
  ('bologna',   '5eed0000-0000-4000-8000-000000000002', '볼로냐에서살아요', 'abroad',    'IT', '볼로냐 대학교 (Università di Bologna)'),
  ('visa',      '5eed0000-0000-4000-8000-000000000003', '비자준비중',       'preparing', 'IT', '나폴리 페데리코 2세 대학교 (Università degli Studi di Napoli Federico II)'),
  ('roma',      '5eed0000-0000-4000-8000-000000000004', '로마는처음',       'preparing', 'IT', '로마 사피엔차 대학교 (Sapienza Università di Roma)'),
  ('madrid',    '5eed0000-0000-4000-8000-000000000005', '마드리드한학기',   'returned',  'ES', '마드리드 콤플루텐세 대학교 (Universidad Complutense de Madrid)'),
  ('barcelona', '5eed0000-0000-4000-8000-000000000006', '바르셀로나가는중', 'preparing', 'ES', '바르셀로나 대학교 (Universitat de Barcelona)'),
  ('paris',     '5eed0000-0000-4000-8000-000000000007', '파리유학일기',     'abroad',    'FR', '소르본 대학교 (Sorbonne Université)'),
  ('waseda',    '5eed0000-0000-4000-8000-000000000008', '와세다교환',       'returned',  'JP', '와세다 대학교 (早稲田大学)'),
  ('tokyo',     '5eed0000-0000-4000-8000-000000000009', '도쿄준비생',       'preparing', 'JP', '와세다 대학교 (早稲田大学)'),
  ('illinois',  '5eed0000-0000-4000-8000-000000000010', '일리노이교환',     'abroad',    'US', '일리노이 대학교 어배너-섐페인 (University of Illinois Urbana-Champaign)'),
  ('munich',    '5eed0000-0000-4000-8000-000000000011', '뮌헨에서',         'returned',  'DE', '뮌헨 대학교 (LMU München)'),
  ('nus',       '5eed0000-0000-4000-8000-000000000012', 'NUS다녀옴',        'returned',  'SG', '싱가포르 국립대학교 (National University of Singapore)'),
  ('london',    '5eed0000-0000-4000-8000-000000000013', '런던한학기',       'preparing', 'GB', '킹스 칼리지 런던 (King’s College London)'),
  ('sydney',    '5eed0000-0000-4000-8000-000000000014', '시드니교환',       'returned',  'AU', '시드니 대학교 (The University of Sydney)'),
  ('beijing',   '5eed0000-0000-4000-8000-000000000015', '베이징교환',       'returned',  'CN', '베이징 대학교 (北京大学)'),
  ('amsterdam', '5eed0000-0000-4000-8000-000000000016', '암스테르담자전거', 'abroad',    'NL', '암스테르담 대학교 (Universiteit van Amsterdam)'),
  ('toronto',   '5eed0000-0000-4000-8000-000000000017', '토론토가요',       'preparing', 'CA', '토론토 대학교 (University of Toronto)'),
  ('taipei',    '5eed0000-0000-4000-8000-000000000018', '타이베이야시장',   'returned',  'TW', '국립 대만 대학교 (National Taiwan University)'),
  ('hongkong',  '5eed0000-0000-4000-8000-000000000019', '홍콩교환',         'abroad',    'HK', '홍콩 대학교 (The University of Hong Kong)');

-- 1) 더미 사용자 (로그인 불가) → 트리거가 프로필을 만들어요
insert into auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
                        raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
                        confirmation_token, recovery_token, email_change_token_new, email_change)
select '00000000-0000-0000-0000-000000000000', u.id, 'authenticated', 'authenticated',
       'seed-' || u.h || '@seed.twin.invalid', '', now(),
       '{"provider":"email","providers":["email"]}'::jsonb,
       jsonb_build_object('nickname', u.nickname, 'status', u.status, 'country', u.country,
                          'host_school', u.school, 'host_school_key', lower(regexp_replace(regexp_replace(coalesce(u.school, ''), '\([^)]*\)', '', 'g'), '[[:space:]·.,-]', '', 'g'))),
       now() - interval '60 days', now(), '', '', '', ''
from twin_seed.users u
on conflict (id) do nothing;

-- 다시 실행할 때를 대비해 프로필 값을 맞추고, 앞서 넣은 더미 글을 지워요(답변도 함께 지워짐)
insert into public.profiles (id, nickname, status, country, host_school, host_school_key, created_at)
select u.id, u.nickname, u.status, u.country, u.school, lower(regexp_replace(regexp_replace(coalesce(u.school, ''), '\([^)]*\)', '', 'g'), '[[:space:]·.,-]', '', 'g')), now() - interval '60 days' from twin_seed.users u
on conflict (id) do update set nickname = excluded.nickname, status = excluded.status, country = excluded.country,
  host_school = excluded.host_school, host_school_key = excluded.host_school_key;
delete from public.posts where author_id in (select id from twin_seed.users);
update public.profiles set points = 0 where id in (select id from twin_seed.users);

-- 2) 글 + 3) 답변
-- 글: (작성자, 게시판, 나라, 제목, 내용, 관련 서류 id, 몇 시간 전)
-- 답변: (글 제목, 작성자, 내용, 몇 시간 전)
with p_src(h, board, country, title, body, item_tag, hrs) as (values
  -- ───── 이탈리아 · 우리 학교(나폴리) ─────
  ('napoli', 'school', 'IT', '나폴리 페데리코 2세 오시는 분들 단톡방 있어요', '이번 학기 출국하시는 분들 모아서 오픈채팅 만들었어요. 숙소·수강신청·도착 첫 주 일정 같이 나눠요. 답변 남겨 주시면 링크 드릴게요.', null, 30),
  ('visa',   'school', 'IT', '국제처 Incoming 등록 때 뭐 챙겨 가셨어요?', '도착하고 3일 안에 국제처에 가야 한다는데, 여권 말고 따로 출력해 간 서류가 있었는지 궁금해요.', 'ar-incoming', 52),
  ('napoli', 'school', 'IT', '몬테 산탄젤로 캠퍼스 근처 숙소 후기', '공대·경제학과는 몬테 산탄젤로 캠퍼스라서 Fuorigrotta 쪽에 많이 살아요. 지하철 Linea 6 + Cumana 이용하면 편하고, 월세는 방 하나 기준 350~450유로 정도였어요.', 'vi-housing', 140),
  -- ───── 이탈리아 · 우리 학교(볼로냐·로마) ─────
  ('bologna', 'school', 'IT', '볼로냐 대학교 오리엔테이션 일정 공유', '9월 둘째 주 화요일에 International Desk 오리엔테이션 있어요. 학생증(Badge)은 그날 같이 신청하면 일주일 뒤에 나와요.', 'ar-incoming', 20),
  ('roma',    'school', 'IT', '사피엔차 수강신청은 언제 열리나요?', '파견 확정은 됐는데 수강신청 일정 공지를 못 찾겠어요. Infostud 계정은 언제 나오는지 아시는 분 계신가요?', 'sc-la', 75),
  -- ───── 이탈리아 · 나라 게시판 ─────
  ('napoli',  'country', 'IT', 'Prenot@mi 예약 오늘 아침 9시에 열렸어요', '학생 비자 예약이 오늘 9시에 두 달치 한꺼번에 열렸고, 20분 만에 거의 다 찼어요. 다음 오픈 공지 보이면 여기 또 올릴게요.', 'vi-prenotami', 6),
  ('bologna', 'country', 'IT', '이탈리아 유심은 Iliad 추천해요', '월 9.99유로에 데이터 넉넉하고, 공항보다 시내 매장(또는 자판기)에서 사는 게 편해요. 개통할 때 Codice Fiscale 필요하니까 먼저 받아 두세요.', 'ar-codice', 44),
  ('roma',    'country', 'IT', '로마 공항에서 시내 가는 방법 정리', '피우미치노 공항에서 Leonardo Express 타면 테르미니역까지 32분이에요. 짐이 많으면 공항버스(7~8유로)가 더 싸요.', null, 96),
  ('napoli',  'country', 'IT', '체류허가 키트 받는 우체국 찾는 법', '모든 우체국에 있는 건 아니고 Sportello Amico 표시가 있는 곳에서 받을 수 있어요. 키트는 무료, 접수할 때 우편 요금이랑 인지대가 들어요.', 'ar-permesso', 210),
  -- ───── 이탈리아 · 질문 ─────
  ('visa', 'question', 'IT', '잔액증명서 금액 기준이 얼마인가요?', '대사관 안내를 봐도 헷갈려서요. 한 학기(5개월) 기준으로 얼마 이상이어야 하는지, 원화로 떼도 되는지 궁금해요.', 'vi-bank', 3),
  ('roma', 'question', 'IT', 'Universitaly 승인이 안 나요 ㅠ', '사전 등록 신청한 지 2주가 지났는데 아직 파견교 승인이 안 났어요. 국제처에 메일 보내면 되나요?', 'vi-universitaly', 12),
  ('visa', 'question', 'IT', '보험은 어떤 걸로 드셨어요?', '비자용 보험이 기준에 안 맞아서 다시 든 사례가 있다고 해서 걱정돼요. 추천하는 보험이나 확인해야 할 문구 있을까요?', 'vi-insurance', 28),
  ('roma', 'question', 'IT', 'Codice Fiscale 학교가 대신 신청해 주나요?', '파견교에서 해 준다는 말도 있고, 직접 세무서 가야 한다는 말도 있어서요.', 'ar-codice', 60),
  -- ───── 이탈리아 · 후기 ─────
  ('napoli',  'review', 'IT', '도착 첫 주에 한 일 순서 (나폴리)', '1) 국제처 Incoming 등록 2) Codice Fiscale 3) 유심 개통 4) 우체국 체류허가 접수 5) 은행 계좌. 체류허가 접수 영수증은 체류허가증 나올 때까지 신분증처럼 들고 다녔어요.', 'ar-permesso', 160),
  ('bologna', 'review', 'IT', '비자 준비 3개월 타임라인 후기', 'D-100 Universitaly → D-75 입학허가서 → D-60 Prenot@mi 예약 → D-40 잔액증명서·보험 → D-28 대사관 방문 → D-14 비자 수령. 예약만 빨리 잡으면 나머지는 여유 있었어요.', 'vi-prenotami', 230),
  -- ───── 스페인 ─────
  ('madrid',    'school',   'ES', '콤플루텐세 경영대 오시는 분 계세요?', '경영·경제학부(Somosaguas 캠퍼스) 수업 정보 공유해요. 스페인어 수업 비중이 높아서 영어 강의 리스트 따로 정리해 뒀어요.', null, 70),
  ('barcelona', 'country',  'ES', '바르셀로나 집 구할 때 사기 조심하세요', '보증금 먼저 보내라는 매물은 거의 사기예요. Idealista나 학교 추천 업체 통해서, 계약서 확인 후에 송금하세요.', null, 34),
  ('barcelona', 'question', 'ES', '한 학기(5개월)인데 학생 비자 필요한가요?', '90일 넘게 있으니까 필요할 것 같은데, 건강진단서랑 범죄경력회보서도 내야 하는지 궁금해요.', 'es-form', 9),
  ('madrid',    'question', 'ES', 'TIE 경찰서 예약이 안 잡혀요', 'Cita previa 사이트에 예약 가능한 날짜가 계속 없다고 나와요. 다들 어떻게 잡으셨나요?', 'es-tie', 80),
  ('madrid',    'review',   'ES', '마드리드 도착 후 TIE 받기까지', 'Empadronamiento(거주지 등록) → Cita previa 예약 → 지문 등록 → 한 달 뒤 카드 수령. 예약은 아침 8시쯤 새로고침하면 자리가 잘 나와요.', 'es-tie', 300),
  -- ───── 프랑스 ─────
  ('paris', 'country',  'FR', 'Campus France 면담 질문 정리', '왜 프랑스인지, 왜 이 학교인지, 돌아가서 무엇을 할지 세 가지는 꼭 물어봐요. 15분 정도로 짧았어요.', 'fr-campus', 26),
  ('paris', 'question', 'FR', 'CAF 주거보조금 교환학생도 되나요?', '기숙사(CROUS) 살아도 신청 가능하다고 들었는데 실제로 받으신 분 계신가요?', 'fr-caf', 48),
  ('paris', 'review',   'FR', '파리 한 학기 생활비 정리', '기숙사 월 500유로, 교통 Navigo 학생 할인, 식비 월 300유로 정도. CAF 받으면 월세 부담이 꽤 줄어요.', 'fr-caf', 190),
  -- ───── 일본 ─────
  ('waseda', 'school',   'JP', '와세다 교환학생 기숙사 신청 팁', '학교 기숙사는 신청 기간이 짧아서 메일 공지를 꼭 확인하세요. 니시와세다 근처 셰어하우스도 많이 살아요.', null, 55),
  ('tokyo',  'question', 'JP', 'CoE는 언제쯤 나오나요?', '파견교에서 신청했다고 연락은 왔는데 보통 얼마나 걸리는지 궁금해요. 출국이 2달 남았어요.', 'jp-coe', 15),
  ('waseda', 'country',  'JP', '전입신고 할 때 국민건강보험도 같이 하세요', '구청에서 전입신고 하면서 국민건강보험이랑 마이넘버 신청까지 한 번에 했어요. 학생은 보험료가 저렴해요.', 'jp-address', 120),
  ('waseda', 'review',   'JP', '도쿄 도착 첫날부터 일주일', '나리타에서 재류카드 받고 → 구청 전입신고 → 은행(유초은행) → 휴대폰 개통. 재류카드 주소 기재가 먼저라 구청을 제일 먼저 가세요.', 'jp-address', 260),
  -- ───── 미국 ─────
  ('illinois', 'school',   'US', 'UIUC 교환학생 체크인 같이 가실 분', 'ISSS 체크인 다음 주 월요일 오전에 가려고 해요. 같이 가실 분 답변 주세요!', 'us-checkin', 18),
  ('illinois', 'question', 'US', 'DS-160 사진 계속 반려돼요', '사진 규격 맞췄는데도 업로드 오류가 나요. 배경이나 크기 말고 또 확인할 게 있을까요?', 'us-ds160', 40),
  ('illinois', 'review',   'US', '대사관 인터뷰 후기 (J-1)', 'DS-2019, SEVIS 영수증, 재정 증명 챙겨 갔고 질문은 전공·파견교·귀국 계획 세 개였어요. 5분 만에 끝났어요.', 'us-interview', 280),
  -- ───── 독일 ─────
  ('munich', 'country',  'DE', 'Anmeldung 예약은 미리 잡으세요', '뮌헨은 KVR 예약이 2~3주씩 밀려 있어요. 집 계약하자마자 온라인으로 예약하는 걸 추천해요.', 'de-anmeldung', 36),
  ('munich', 'question', 'DE', '공보험 vs 사보험 뭐가 나아요?', '교환학생은 사보험도 된다고 들었는데, 체류허가 받을 때 문제없었는지 궁금해요.', 'de-permit', 66),
  ('munich', 'review',   'DE', '뮌헨 체류허가 받기까지 걸린 시간', '입국 → Anmeldung 2주 → 외국인청 예약 4주 → 카드 수령 3주. 총 두 달 정도 걸렸고 그동안은 여권만으로 문제없었어요.', 'de-permit', 320),
  -- ───── 영국 ─────
  ('london', 'question', 'GB', '한 학기 교환이면 ETA만 받으면 되나요?', '킹스칼리지 5개월 파견인데 학생 비자 없이 ETA로 들어가도 되는지 확인하고 싶어요.', 'gb-eta', 7),
  ('london', 'country',  'GB', 'ETA 신청 앱으로 10분이면 돼요', 'UK ETA 앱에서 여권 스캔하고 얼굴 사진 찍으면 끝이에요. 저는 이틀 만에 승인 메일 왔어요.', 'gb-eta', 50),
  -- ───── 싱가포르 ─────
  ('nus', 'country', 'SG', 'Student''s Pass IPA 레터 꼭 출력하세요', '입국 심사에서 IPA 레터 보여 달라고 했어요. 휴대폰 화면보다 출력본이 편해요.', 'sg-ipa', 58),
  ('nus', 'review',  'SG', 'NUS 한 학기 후기: 기숙사·수업·물가', '기숙사는 UTown 추천, 수업은 팀플이 많아요. 물가는 서울보다 조금 비싸지만 호커센터 덕분에 식비는 괜찮았어요.', null, 240),
  -- ───── 호주 ─────
  ('sydney', 'question', 'AU', 'OSHC 보험은 어디 걸로 드셨어요?', '비자 신청할 때 필요하다는데 회사마다 가격 차이가 커서요.', 'au-oshc', 22),
  ('sydney', 'review',   'AU', '시드니 도착 후 해야 할 일', '학교에 주소 알리기(7일 안) → 오팔카드 → 유심 → 은행 계좌. 아르바이트할 거면 TFN도 바로 신청하세요.', 'au-address', 200),
  -- ───── 중국 · 네덜란드 · 캐나다 · 대만 · 홍콩 ─────
  ('beijing',   'review',   'CN', '베이징 도착 24시간 안에 거주 등록', '기숙사 살면 학교에서 같이 처리해 주는데, 자취하면 직접 파출소에 가야 해요. 늦으면 벌금이 있어서 첫날 바로 했어요.', 'cn-register', 170),
  ('amsterdam', 'country',  'NL', '암스테르담 집 구하기 정말 어려워요', '학교 기숙사 신청 열리면 바로 하세요. 저는 출국 3개월 전부터 찾았는데도 빠듯했어요.', 'nl-housing', 64),
  ('toronto',   'question', 'CA', '4개월 교환인데 eTA로 충분한가요?', '6개월 이하 과정이면 학업허가가 필요 없다고 들었는데, 입국할 때 따로 챙길 서류가 있을까요?', 'ca-eta', 11),
  ('taipei',    'review',   'TW', '대만 거류증(ARC) 받은 후기', '거류 비자로 입국해서 15일 안에 이민서 갔어요. 학교에서 단체로 예약해 줘서 편했어요.', 'tw-arc', 150),
  ('hongkong',  'question', 'HK', '홍콩 학생 비자 처리 기간 얼마나 걸렸어요?', '파견교에 서류 보낸 지 3주째인데 아직 소식이 없어요.', 'hk-visa', 33)
),
p as (
  insert into public.posts (author_id, board, country, host_school, host_school_key, title, body, item_tag, created_at)
  select u.id, s.board, s.country, u.school, lower(regexp_replace(regexp_replace(coalesce(u.school, ''), '\([^)]*\)', '', 'g'), '[[:space:]·.,-]', '', 'g')), s.title, s.body, s.item_tag, now() - make_interval(hours => s.hrs)
  from p_src s join twin_seed.users u on u.h = s.h
  returning id, title, created_at
),
c_src(title, h, body, hrs) as (values
  ('나폴리 페데리코 2세 오시는 분들 단톡방 있어요', 'visa', '저도 들어가고 싶어요! 2월 출국이에요.', 28),
  ('나폴리 페데리코 2세 오시는 분들 단톡방 있어요', 'napoli', '프로필에 링크 남겨 둘게요. 같이 준비해요 🙂', 27),
  ('국제처 Incoming 등록 때 뭐 챙겨 가셨어요?', 'napoli', '여권, 입학허가서, 비자 사본, 증명사진 2장이요. 사진은 학생증 만들 때 써요.', 50),
  ('몬테 산탄젤로 캠퍼스 근처 숙소 후기', 'visa', '정보 감사합니다! Fuorigrotta 치안은 괜찮았나요?', 130),
  ('몬테 산탄젤로 캠퍼스 근처 숙소 후기', 'napoli', '밤늦게만 조심하면 괜찮았어요. 역 근처로 구하는 걸 추천해요.', 128),
  ('볼로냐 대학교 오리엔테이션 일정 공유', 'roma', '볼로냐는 오리엔테이션 때 Codice Fiscale도 같이 안내해 주나요?', 18),
  ('볼로냐 대학교 오리엔테이션 일정 공유', 'bologna', '네, 신청서 쓰는 법 알려주고 다음 날 세무서 같이 가요.', 17),
  ('사피엔차 수강신청은 언제 열리나요?', 'bologna', '파견교마다 달라서 국제처 Erasmus/Exchange 담당자한테 직접 메일 보내는 게 제일 빨라요.', 70),
  ('Prenot@mi 예약 오늘 아침 9시에 열렸어요', 'visa', '헉 놓쳤어요... 다음 오픈은 보통 언제쯤인가요?', 5),
  ('Prenot@mi 예약 오늘 아침 9시에 열렸어요', 'napoli', '보통 한 달 간격이었어요. 대사관 공지 자주 확인하세요!', 4),
  ('Prenot@mi 예약 오늘 아침 9시에 열렸어요', 'roma', '공유 감사합니다. 저는 다행히 잡았어요!', 4),
  ('이탈리아 유심은 Iliad 추천해요', 'roma', 'Iliad 자판기 여권으로도 되나요?', 40),
  ('이탈리아 유심은 Iliad 추천해요', 'bologna', '여권 + Codice Fiscale 있으면 돼요. 영어 메뉴도 있어요.', 38),
  ('로마 공항에서 시내 가는 방법 정리', 'visa', '테르미니 도착하면 소매치기 조심하세요!', 90),
  ('체류허가 키트 받는 우체국 찾는 법', 'visa', '이 글 보고 바로 찾았어요. 감사합니다!', 180),
  ('잔액증명서 금액 기준이 얼마인가요?', 'napoli', '기준은 해마다 바뀌어서 대사관 공지 금액 꼭 다시 보세요. 저는 "즉시 출금 가능" 문구 넣어 달라고 했어요.', 2),
  ('잔액증명서 금액 기준이 얼마인가요?', 'bologna', '원화 잔액증명서도 영문으로 발급받으면 됐어요. 발급일은 예약일 기준 한 달 이내로 했어요.', 1),
  ('Universitaly 승인이 안 나요 ㅠ', 'napoli', '국제처에 메일 보내면 하루 이틀 안에 처리해 주더라고요. 신청 번호 같이 적어서 보내세요.', 10),
  ('Universitaly 승인이 안 나요 ㅠ', 'roma', '메일 보냈더니 바로 승인됐어요! 감사합니다.', 6),
  ('보험은 어떤 걸로 드셨어요?', 'bologna', '보장 기간이 체류 기간 전체를 덮는지, 영문 증서에 의료비 보장 금액이 적혀 있는지 확인하세요.', 25),
  ('Codice Fiscale 학교가 대신 신청해 주나요?', 'napoli', '나폴리는 국제처에서 신청서를 받아서 한꺼번에 처리해 줬어요. 학교마다 달라요.', 55),
  ('도착 첫 주에 한 일 순서 (나폴리)', 'visa', '이 순서대로 체크리스트 만들었어요. 최고예요 👍', 150),
  ('도착 첫 주에 한 일 순서 (나폴리)', 'roma', '체류허가 접수 때 사진 몇 장 필요했나요?', 140),
  ('도착 첫 주에 한 일 순서 (나폴리)', 'napoli', '4장이요! 경찰서 지문 등록 때도 달라고 했어요.', 138),
  ('비자 준비 3개월 타임라인 후기', 'visa', 'D-day 기준으로 정리해 주셔서 너무 좋아요.', 220),
  ('콤플루텐세 경영대 오시는 분 계세요?', 'barcelona', '영어 강의 리스트 저도 받을 수 있을까요?', 60),
  ('바르셀로나 집 구할 때 사기 조심하세요', 'madrid', '맞아요. 저는 학교 기숙사 연결 업체 썼는데 안전했어요.', 30),
  ('한 학기(5개월)인데 학생 비자 필요한가요?', 'madrid', '네, 90일 넘으면 필요해요. 180일 넘지 않으면 건강진단서·범죄경력회보서는 안 냈어요.', 7),
  ('TIE 경찰서 예약이 안 잡혀요', 'madrid', '아침 8~9시에 새로고침하면 취소표가 나와요. 마드리드 외곽 경찰서도 같이 보세요.', 75),
  ('마드리드 도착 후 TIE 받기까지', 'barcelona', 'Empadronamiento 때 집 계약서 원본 필요했나요?', 290),
  ('마드리드 도착 후 TIE 받기까지', 'madrid', '네 원본이랑 여권 가져갔어요.', 288),
  ('Campus France 면담 질문 정리', 'london', '프랑스는 아니지만 면담 준비 팁 좋네요!', 20),
  ('CAF 주거보조금 교환학생도 되나요?', 'paris', '직접 신청해 보니 됐어요. 서류 처리에 두 달 정도 걸렸고 소급해서 받았어요.', 40),
  ('파리 한 학기 생활비 정리', 'madrid', '마드리드보다 확실히 비싸네요 😮', 180),
  ('와세다 교환학생 기숙사 신청 팁', 'tokyo', '셰어하우스는 어디서 찾으셨어요?', 50),
  ('와세다 교환학생 기숙사 신청 팁', 'waseda', 'Oakhouse나 Borderless House 많이 써요. 학교 근처 매물도 많아요.', 48),
  ('CoE는 언제쯤 나오나요?', 'waseda', '저는 신청하고 한 달 반 정도 걸렸어요. 나오면 바로 비자 신청하면 일주일이면 나와요.', 12),
  ('CoE는 언제쯤 나오나요?', 'tokyo', '감사해요! 조금 더 기다려 볼게요.', 10),
  ('도쿄 도착 첫날부터 일주일', 'tokyo', '구청 먼저! 메모했어요.', 250),
  ('UIUC 교환학생 체크인 같이 가실 분', 'illinois', '혹시 같이 가실 분 없으면 혼자라도 다녀와서 후기 남길게요!', 16),
  ('DS-160 사진 계속 반려돼요', 'illinois', '해결했어요. 파일 용량이 240KB를 넘어서 그랬어요.', 35),
  ('대사관 인터뷰 후기 (J-1)', 'tokyo', '인터뷰 대기 시간은 얼마나 걸렸어요?', 270),
  ('대사관 인터뷰 후기 (J-1)', 'illinois', '보안 검색 포함 1시간 반 정도였어요.', 268),
  ('Anmeldung 예약은 미리 잡으세요', 'amsterdam', '네덜란드도 시청 등록 예약이 밀려요. 공감해요.', 30),
  ('공보험 vs 사보험 뭐가 나아요?', 'munich', '저는 교환학생용 사보험 들었고 체류허가 문제없었어요. 다만 30세 이하면 공보험이 학생 요금이라 비슷해요.', 60),
  ('뮌헨 체류허가 받기까지 걸린 시간', 'london', '생각보다 오래 걸리네요. 미리 알아서 다행이에요.', 300),
  ('한 학기 교환이면 ETA만 받으면 되나요?', 'nus', '6개월 이하 공부면 ETA로 들어갔다는 사람 많아요. 그래도 파견교 국제처에 한 번 확인해 보세요.', 5),
  ('ETA 신청 앱으로 10분이면 돼요', 'london', '저도 앱으로 했는데 하루 만에 승인됐어요!', 45),
  ('Student''s Pass IPA 레터 꼭 출력하세요', 'hongkong', '홍콩도 e-Visa 출력본 챙기라고 하더라고요.', 50),
  ('NUS 한 학기 후기: 기숙사·수업·물가', 'sydney', 'UTown 정말 좋다고 들었어요. 부러워요!', 230),
  ('OSHC 보험은 어디 걸로 드셨어요?', 'sydney', '학교에서 연결해 주는 회사로 했어요. 비교 사이트에서 보면 가격 차이 꽤 나요.', 20),
  ('시드니 도착 후 해야 할 일', 'toronto', '캐나다도 비슷하겠죠? 참고할게요.', 190),
  ('베이징 도착 24시간 안에 거주 등록', 'taipei', '대만은 그런 규정이 없어서 신기하네요.', 160),
  ('암스테르담 집 구하기 정말 어려워요', 'munich', '뮌헨도 비슷해요... 다들 화이팅!', 60),
  ('4개월 교환인데 eTA로 충분한가요?', 'toronto', '입학허가서랑 재정 증명 출력해서 들고 가라고 국제처에서 답장 왔어요.', 8),
  ('대만 거류증(ARC) 받은 후기', 'beijing', '학교에서 단체 예약해 주는 거 너무 좋네요.', 140),
  ('홍콩 학생 비자 처리 기간 얼마나 걸렸어요?', 'hongkong', '방금 승인 메일 왔어요! 총 4주 걸렸어요.', 20)
)
insert into public.post_comments (post_id, author_id, body, created_at)
select p.id, u.id, c.body, greatest(p.created_at + interval '10 minutes', now() - make_interval(hours => c.hrs))
from c_src c
join p on p.title = c.title
join twin_seed.users u on u.h = c.h;

drop schema twin_seed cascade;
end
$seed$;

-- 지표 요약에서 더미 사용자·글은 빼고 셉니다.
create or replace view public.kpi_summary as
select
  (select count(distinct anon_id) from public.events where name = 'plan_created')    as plans_created,
  (select count(distinct anon_id) from public.events where name = 'first_task_done') as first_task_done,
  (select count(distinct anon_id) from public.events where name = 'return_visit')    as returned_next_day,
  (select count(*) from public.profiles p where not exists (select 1 from auth.users u where u.id = p.id and u.email like '%@seed.twin.invalid')) as signups,
  (select count(*) from public.profiles p where host_school is not null and departure_on is not null
     and not exists (select 1 from auth.users u where u.id = p.id and u.email like '%@seed.twin.invalid'))  as signups_with_plan,
  (select count(*) from public.posts po where board = 'review'
     and not exists (select 1 from auth.users u where u.id = po.author_id and u.email like '%@seed.twin.invalid')) as reviews;
revoke all on public.kpi_summary from anon, authenticated;

-- 확인: 게시판별 더미 글 수
select board, country, count(*) from public.posts
where author_id in (select id from auth.users where email like '%@seed.twin.invalid')
group by board, country order by country, board;
