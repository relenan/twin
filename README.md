# twin · 교환학생 AI 친구

출국일만 넣으면 1년 일정과 서류를 한 장에 그리고, 오늘 할 일 하나를 알려주는 교환학생 친구.
이번 학기 범위는 **이탈리아(HARD) 파견 예정자**의 **일정·서류 관리**와 **같은 학교 선배를 잇는 Social** 두 가지예요.

- 화면: HTML · CSS · JavaScript (빌드 도구 없음)
- 로컬 서버: Python (`serve.py`)
- 배포: GitHub Pages
- Social 데이터: Supabase (연결 전에는 이 기기 데모 모드로 동작)

## 1. 로컬에서 켜기

```powershell
cd twin-web
python serve.py
```

브라우저에서 http://localhost:8000 이 열려요. 끌 때는 `Ctrl + C`.
파일을 고치고 새로고침하면 바로 반영돼요. (`index.html` 을 더블클릭해서 열면 JS 모듈이 막혀 동작하지 않으니 꼭 서버로 여세요.)

## 2. 무엇이 어디에 저장되나

| 데이터 | 저장 위치 | 이유 |
|---|---|---|
| 나라·파견 학교·출국일, 서류 체크, 메모, 내 날짜 | 이 브라우저 (localStorage) | 가입 없이 바로 시작 |
| 보관함 파일 (여권 사본 등) | 이 브라우저 (IndexedDB) | 여권번호는 고유식별정보라 서버로 보내지 않음 |
| Social 글·답변·신고·차단·포인트 | Supabase | 여러 사람이 같이 봐야 함 |
| 가입자 프로필 (닉네임·상태·나라·파견 학교·출국일) | Supabase | 같은 학교 연결, 가입률 지표 |
| 사용 기록 (계획 생성, 첫 할 일 완료, 재방문 등) | 이 브라우저 + Supabase `events` | 검증 지표. 이름·이메일·서류 내용은 넣지 않음 |

다른 기기로 옮길 때는 **설정 → 백업 파일 내려받기**, 새 기기의 시작 화면에서 **백업 파일 불러오기**. (보관함 파일은 포함되지 않아요)

## 3. Supabase 연결하기 (Social)

1. https://supabase.com 에서 새 프로젝트를 만들어요. (지역은 Northeast Asia (Seoul) 추천)
2. 왼쪽 **SQL Editor → New query** 에 `supabase/schema.sql` 전체를 붙여 넣고 **Run**. 이어서 `supabase/account.sql` (아이디 로그인 · 가입 정보 · 탈퇴) 도 **Run**.
3. **Project Settings → API** 에서 `Project URL` 과 `anon public` 키를 복사해 `js/config.js` 에 넣어요.
   ```js
   export const SUPABASE_URL = 'https://xxxx.supabase.co';
   export const SUPABASE_ANON_KEY = 'eyJ...';
   ```
   anon 키는 공개돼도 되는 키예요(RLS 정책이 데이터를 지켜요). **service_role 키는 절대 넣지 마세요.**
4. **Authentication → URL Configuration** 의 Site URL 과 Redirect URLs 에 주소를 넣어요.
   - 로컬: `http://localhost:8000`
   - 배포 후: `https://<아이디>.github.io/<저장소이름>/`
5. **Authentication → Sign In / Providers → Email** 에서 *Confirm email* 을 꼭 꺼 주세요. twin 은 아이디로 가입해서(내부 주소 `아이디@id.twin.invalid`) 인증 메일을 받을 수 없어요.

커뮤니티에 예시 글이 필요하면 SQL Editor 에서 `supabase/seed.sql` 을 실행하세요(더미 사용자 19명·글 44개·답변 57개). 지우는 SQL 은 파일 맨 위에 있어요.

연결되면 설정 화면에 "Supabase 연결됨"이 보이고, 데모용 예시 글은 더 이상 나오지 않아요.

### 운영자가 할 일
- 신고가 3건 쌓인 글은 자동으로 숨겨져요(`posts.hidden = true`). **Table Editor → posts** 에서 확인 후 되돌리거나 지우세요.
- 지표 보기: SQL Editor 에서 `select * from kpi_summary;`
  - `plans_created`(계획 만든 기기 수), `signups_with_plan`(출국일·파견 학교와 함께 가입), `first_task_done`, `returned_next_day`, `reviews`

## 4. GitHub Pages 로 배포하기

이 `twin-web` 폴더의 내용이 저장소의 **맨 위(root)** 에 오도록 올려요.

1. GitHub 에서 새 저장소를 만들어요 (예: `twin`).
2. 이 폴더 안의 파일들(`index.html`, `css/`, `js/`, `assets/`, `.nojekyll` …)을 올려요.
   - git 이 없다면 저장소 화면의 **Add file → Upload files** 로 폴더째 끌어다 놓아도 돼요.
3. 저장소 **Settings → Pages → Build and deployment** 에서 Source: *Deploy from a branch*, Branch: `main` / `(root)` 저장.
4. 1~2분 뒤 `https://<아이디>.github.io/twin/` 에서 열려요.
5. Supabase 의 Site URL / Redirect URLs 에 이 주소를 추가하세요.

주소는 `#/home` 처럼 해시를 써서, GitHub Pages 에서 새로고침해도 404 가 나지 않아요.

## 5. 고치는 곳

| 바꾸고 싶은 것 | 파일 |
|---|---|
| 서류 목록, 권장일(출국일 기준 며칠 전), 제출처, 공식 링크 | `js/data/italy.js` 의 `ITEMS` |
| 블로그 요약, 출처, 확인일 | `js/data/italy.js` 의 `SUMMARIES` (확인하면 `verified: '2026-12-10'`) |
| 파견 학교 자동완성 목록 | `js/data/italy.js` 의 `HOST_SCHOOLS` |
| 소속 대학별 파견교 목록 (가천대 62곳, GPA·어학 기준) | `js/data/home-schools.js` 의 `HOME_SCHOOLS` — 학교 하나를 더 추가하면 시작 화면이 그 학교 기준으로 바뀌어요 |
| 알림 규칙 (D-90, D-60, D-14, 8근무일) | `js/plan.js` 의 `alerts` |
| 색·간격 | `css/style.css` 맨 위 `:root` |
| Supabase 표·권한 | `supabase/schema.sql` · `supabase/account.sql` |

> 서류 목록과 요약은 2025년 파견 경험과 조사를 바탕으로 한 **초안**이에요. 날짜는 출국일 기준 **권장일**이고, 공식 마감은 학교·대사관마다 달라요. 공식 출처로 확인한 뒤 `verified` 를 채워 주세요.

## 6. 사용자 테스트 (피드백 반영)

주소창에 `#/lab` 을 붙여 열어요 (예: https://relenan.github.io/twin/#/lab). 메뉴에는 보이지 않아요.
- 같은 과제("다음 할 일 찾기", "비자 서류 찾기", "체류허가 마감 찾기")를 **twin** 과 **기존 안내(학교 공지·블로그)** 로 각각 해 보게 하고 걸린 시간을 재요.
- 시작하면 화면 아래에 타이머가 떠서, 참가자가 앱을 돌아다니는 동안에도 계속 재요.
- 결과는 CSV 로 내려받을 수 있어요. 응답자가 적을 때는 전체 수요로 넓혀 해석하지 마세요.

## 폴더

```
twin-web/
  index.html          앱 틀
  serve.py            로컬 서버 (Python)
  css/style.css
  js/
    app.js            라우터 · 상단바 · 알림 · 검색
    config.js         Supabase 주소·키
    data/italy.js     서류 26종 · 블로그 요약
    data/home-schools.js  소속 대학별 파견교 (가천대 2026.12.04 기준)
    plan.js           출국일 → 마감일·1년 막대·알림 계산
    store.js          이 기기 저장 (localStorage, IndexedDB 보관함)
    social.js         Supabase / 데모 모드
    track.js          검증 지표 기록
    views/            start · auth · home · time · docs · money · social · settings · lab
  supabase/schema.sql
```
