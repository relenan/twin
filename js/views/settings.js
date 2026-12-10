// 설정: 내 정보 · 날짜 · 백업 · 계정 · 앱 정보.
import { COUNTRIES, countryOf } from '../data/countries.js';
import { update, resetAll, exportJSON, importJSON, vault, deleteAccountData } from '../store.js';
import { social, STATUS } from '../social.js';
import { esc, toast, confirmBox, schoolKey, fmtFull, privacyModal } from '../util.js';
import { refreshVault } from '../shared.js';
import { DEFAULT_STAY_DAYS } from '../plan.js';

export async function renderSettings(main, { state, plan, go }) {
  await social.init();
  const p = state.profile;
  const me = social.me();
  const priv = await social.getPrivate().catch(() => null);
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
      <h3>내 계정</h3>
      <dl class="account-info">
        <div><dt>아이디</dt><dd>${esc(priv?.login_id || me?.nickname || '-')}</dd></div>
        <div><dt>이름</dt><dd>${esc(priv?.real_name || '-')}</dd></div>
        <div><dt>휴대폰</dt><dd>${esc(priv?.phone || '-')}</dd></div>
        <div><dt>학교 · 학번</dt><dd>${priv?.home_school ? `${esc(priv.home_school)} · ${esc(priv.student_id || '')}` : '-'}</dd></div>
      </dl>
      <p class="muted small">이름 · 휴대폰 · 학교 · 학번은 나만 볼 수 있어요.${priv?.real_name ? '' : ' (가입 정보가 비어 있으면 Supabase 에서 account.sql 을 실행했는지 확인해 주세요)'}</p>
      ${me ? `<form class="form" id="me-form">
          <p class="sub-head">커뮤니티에 보이는 정보 · 포인트 <b>${me.points || 0}P</b></p>
          <label>닉네임<input name="nickname" maxlength="20" value="${esc(me.nickname)}" required /></label>
          <label>지금 나는<select name="status">${Object.entries(STATUS).map(([k, v]) => `<option value="${k}" ${me.status === k ? 'selected' : ''}>${v}</option>`).join('')}</select></label>
          <button class="btn ghost">저장</button>
        </form>` : ''}
      <div class="row gap wrap account-actions"><button type="button" class="btn ghost" id="logout">로그아웃</button><button type="button" class="link small muted" id="withdraw">회원 탈퇴</button></div>
    </section>

    <section class="card">
      <h3>내 데이터</h3>
      <p class="muted small">서류 체크·메모·가계부·보관함 파일은 이 브라우저에 내 계정으로만 저장돼요. 로그아웃하면 다른 사람이 볼 수 없어요. 다른 기기로 옮길 때는 백업 파일을 쓰세요. (보관함 파일은 백업에 포함되지 않아요)</p>
      <div class="row gap wrap">
        <button class="btn ghost" id="export">백업 파일 내려받기</button>
        <button class="btn ghost" id="import-btn">백업 파일 불러오기</button><input type="file" id="import-file" accept="application/json" hidden />
        <button class="btn ghost danger" id="reset">처음부터 다시</button>
      </div>
    </section>

    <section class="card">
      <h3>twin 정보</h3>
      <div class="scope">
        <div><h4>지금 쓸 수 있어요</h4><ul>
          <li>${COUNTRIES.length}개 나라 서류 체크리스트 · 출국일 기준 마감일 자동 계산</li>
          <li>서류마다 '이게 뭐예요?' 한 줄 설명 · 이미 한 서류 한 번에 체크</li>
          <li>오늘 할 일 · D-day · 1년 일정 · 달력</li>
          <li>서류 보관함 · 여권·보험 만료일 알림</li>
          <li>같은 학교·나라 게시판, 선배에게 묻기, 후기 +100P</li>
        </ul></div>
        <div><h4>곧 만나요</h4><ul>
          <li>나라별 선배 후기 요약 더 많이</li>
          <li>휴대폰 푸시 알림 · 같은 학교 선배 연결</li>
          <li>여러 기기에서 보관함 함께 쓰기</li>
          <li>워킹홀리데이 · 해외 한 달 살기</li>
        </ul></div>
      </div>
      <p class="muted small">안내 날짜와 요약은 참고용이에요. 최종 확인은 학교·대사관 공식 안내로 해 주세요. 계획 만든 날: ${state.createdAt ? fmtFull(state.createdAt.slice(0, 10)) : '-'}</p>
      <p class="muted small"><button class="link small" id="privacy">개인정보 처리 안내</button> · 버전 1.0</p>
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
  main.querySelector('#logout').addEventListener('click', async () => {
    await social.signOut();
    toast('로그아웃했어요');
    location.hash = '#/auth?mode=login';
  });
  main.querySelector('#withdraw').addEventListener('click', async () => {
    if (!(await confirmBox('탈퇴하면 계정과 가입 정보, 내가 쓴 글·답변, 이 기기에 저장된 내 서류·보관함 파일이 모두 지워져요. 되돌릴 수 없어요. 탈퇴할까요?', '탈퇴하기'))) return;
    const id = social.userId();
    try {
      await social.deleteAccount();
      await deleteAccountData(id);
      toast('탈퇴했어요. 그동안 고마웠어요');
      location.hash = '#/start';
    } catch (err) {
      toast(err.message);
    }
  });
  main.querySelector('#import-btn').addEventListener('click', () => main.querySelector('#import-file').click());
  main.querySelector('#import-file').addEventListener('change', async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (!(await confirmBox('백업 파일로 지금 계획·체크·메모를 바꿀까요? (보관함 파일은 그대로예요)', '불러오기'))) return;
    try {
      importJSON(await file.text());
      toast('백업을 불러왔어요');
      go('#/home');
    } catch (err) {
      toast(err.message);
    }
  });
  main.querySelector('#privacy').addEventListener('click', privacyModal);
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
