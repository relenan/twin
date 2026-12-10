// 설정: 내 정보 · 날짜 · 백업 · 계정 · 이번 학기 범위.
import { COUNTRIES, countryOf } from '../data/countries.js';
import { update, resetAll, exportJSON, vault } from '../store.js';
import { social, STATUS } from '../social.js';
import { esc, toast, confirmBox, schoolKey, fmtFull } from '../util.js';
import { refreshVault } from '../shared.js';
import { DEFAULT_STAY_DAYS } from '../plan.js';

export async function renderSettings(main, { state, plan, go }) {
  await social.init();
  const p = state.profile;
  const me = social.me();
  const country = countryOf(p.country);

  main.innerHTML = `
  <div class="settings">
    <section class="card">
      <h3>내 계획</h3>
      <form class="form" id="profile-form">
        <label>나라<span class="row gap"><input value="${esc(country.name)} · ${country.level}" disabled /><a class="btn ghost small" href="#/start?edit">바꾸기</a></span><small class="muted">바꿔도 체크한 학교 서류는 그대로 남아요.</small></label>
        <label>파견 학교<input name="host_school" list="schools2" value="${esc(p.host_school || '')}" placeholder="아직 모르면 비워 두세요" />
          <datalist id="schools2">${(country.schools || []).map((s) => `<option value="${esc(s)}"></option>`).join('')}</datalist></label>
        <div class="grid3">
          <label>출국일<input name="departure_on" type="date" value="${p.departure_on}" required /></label>
          <label>도착일<input name="arrival_on" type="date" value="${p.arrival_on || plan.arr}" /><small class="muted">도착 후 서류 마감 계산 기준</small></label>
          <label>귀국일<input name="return_on" type="date" value="${p.return_on || plan.ret}" /><small class="muted">비우면 출국 후 ${DEFAULT_STAY_DAYS}일</small></label>
        </div>
        <button class="btn primary">저장</button>
      </form>
    </section>

    <section class="card">
      <h3>커뮤니티 계정</h3>
      ${me ? `<p>${esc(me.nickname)} · ${STATUS[me.status] || ''} · <b>${me.points || 0}P</b>${me.email ? `<br><small class="muted">${esc(me.email)}</small>` : ''}</p>
        <form class="form" id="me-form">
          <label>닉네임<input name="nickname" maxlength="20" value="${esc(me.nickname)}" required /></label>
          <label>지금 나는<select name="status">${Object.entries(STATUS).map(([k, v]) => `<option value="${k}" ${me.status === k ? 'selected' : ''}>${v}</option>`).join('')}</select></label>
          <div class="row gap"><button class="btn ghost">계정 정보 저장</button><button type="button" class="btn ghost" id="logout">${social.mode === 'local' ? '데모 닉네임 지우기' : '로그아웃'}</button></div>
        </form>`
      : `<p class="muted">아직 로그인하지 않았어요. 서류 관리는 로그인 없이 쓸 수 있고, 선배에게 묻기와 후기는 <a href="#/social">커뮤니티</a>에서 가입 후 쓸 수 있어요.</p>`}
      <p class="muted small">연결 상태: ${social.mode === 'supabase' ? 'Supabase 연결됨' : '이 기기 데모 모드 (js/config.js 에 Supabase 정보를 넣으면 연결돼요)'}</p>
    </section>

    <section class="card">
      <h3>이 기기 데이터</h3>
      <p class="muted small">서류 체크·메모·보관함 파일은 이 브라우저에만 있어요. 다른 기기로 옮길 때는 백업 파일을 쓰세요. (보관함 파일은 백업에 포함되지 않아요)</p>
      <div class="row gap wrap">
        <button class="btn ghost" id="export">백업 파일 내려받기</button>
        <a class="btn ghost" href="#/lab">사용자 테스트 도구</a>
        <button class="btn ghost danger" id="reset">처음부터 다시</button>
      </div>
    </section>

    <section class="card">
      <h3>이번 학기 범위</h3>
      <div class="scope">
        <div><h4>지금 되는 것</h4><ul>
          <li>${COUNTRIES.length}개 나라(HARD·MIDDLE·EASY) 서류 체크리스트와 출국일 기준 권장일 · 이탈리아는 블로그 요약까지</li>
          <li>서류마다 '이게 뭐예요?' 한 줄 설명 · 이미 한 서류 한 번에 체크</li>
          <li>오늘 할 일 하나 · D-day · 1년 계획 · 달력</li>
          <li>블로그 요약(출처·확인일 표시) · 이 기기 보관함 · 만료일 알림</li>
          <li>같은 학교·나라 게시판, 질문, 후기 +100P, 신고·차단</li>
          <li>사용자 테스트 기록(첫 할 일까지 걸린 시간 등)</li>
        </ul></div>
        <div><h4>다음 학기 이후</h4><ul>
          <li>이탈리아 외 나라의 블로그 요약 · 공식 출처 확인일 표시</li>
          <li>휴대폰 푸시 알림, 선배 자동 매칭</li>
          <li>보관함 암호화 동기화(별도 동의 후)</li>
          <li>워킹홀리데이 · 해외 한 달 살기</li>
        </ul></div>
      </div>
      <p class="muted small">안내 날짜와 요약은 참고용이에요. 최종 확인은 학교·대사관 공식 안내로 해 주세요. 계획 만든 날: ${state.createdAt ? fmtFull(state.createdAt.slice(0, 10)) : '-'}</p>
    </section>
  </div>`;

  main.querySelector('#profile-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const f = new FormData(e.target);
    update((s) => {
      s.profile.host_school = f.get('host_school').trim();
      s.profile.departure_on = f.get('departure_on');
      s.profile.arrival_on = f.get('arrival_on') || null;
      s.profile.return_on = f.get('return_on') || null;
    });
    if (me) await social.updateProfile({ host_school: f.get('host_school').trim(), host_school_key: schoolKey(f.get('host_school')), ...(social.mode === 'supabase' ? { departure_on: f.get('departure_on') } : {}) }).catch(() => {});
    toast('저장했어요. 날짜를 다시 계산했어요');
    go(location.hash);
  });
  main.querySelector('#me-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const f = new FormData(e.target);
    try {
      await social.updateProfile({ nickname: f.get('nickname').trim(), status: f.get('status') });
      toast('계정 정보를 저장했어요');
      go(location.hash);
    } catch (err) {
      toast(err.message);
    }
  });
  main.querySelector('#logout')?.addEventListener('click', async () => {
    await social.signOut();
    go(location.hash);
  });
  main.querySelector('#export').addEventListener('click', () => {
    const blob = new Blob([exportJSON()], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `twin-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  });
  main.querySelector('#reset').addEventListener('click', async () => {
    if (!(await confirmBox('이 기기의 계획·체크·메모·보관함 파일을 모두 지울까요? 되돌릴 수 없어요.', '모두 지우기'))) return;
    await vault.clear().catch(() => {});
    await refreshVault();
    resetAll();
    location.hash = '#/start';
  });
}
