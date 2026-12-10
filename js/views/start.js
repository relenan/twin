// 시작하기: 나라 · 파견 학교 · 출국일 세 가지로 1년 계획을 만들어요. 가입 없이 이 기기에만 저장.
import { COUNTRIES, LEVELS, SCHOOL_ITEMS, countryOf } from '../data/countries.js';
import { getState, update, importJSON } from '../store.js';
import { esc, today, addDays, toast, privacyModal } from '../util.js';
import { track } from '../track.js';

export function renderStart(root, { params }) {
  const editing = params.has('edit');
  const p = getState().profile || {};
  const defDep = p.departure_on || addDays(today(), 90);
  const picked = p.country || 'IT';

  const group = (lv) => {
    const list = COUNTRIES.filter((c) => c.level === lv);
    return `<div class="country-group">
      <p class="country-level"><span class="badge level">${lv}</span> ${LEVELS[lv].label} <small class="muted">${LEVELS[lv].desc}</small></p>
      <div class="country-grid">${list
        .map(
          (c) => `<label class="country-opt" data-search="${esc(c.name)} ${c.code}">
            <input type="radio" name="country" value="${c.code}" ${c.code === picked ? 'checked' : ''} />
            <span class="cc">${c.code}</span><b>${esc(c.name)}</b>${c.detail === 'full' ? '<i class="star" title="블로그 요약까지 있는 가장 자세한 안내">★</i>' : ''}
          </label>`,
        )
        .join('')}</div>
    </div>`;
  };

  root.innerHTML = `
  <div class="start">
    <header class="start-top"><span class="logo">twin</span><span class="pill">${COUNTRIES.length}개 나라 지원</span></header>
    <section class="start-hero">
      <div class="start-copy">
        <p class="eyebrow">교환학생 AI 친구</p>
        <h1>비자 서류,<br>블로그 열 개 띄워놓고<br>비교하고 있나요?</h1>
        <p class="lead">나라와 출국일만 고르면 해야 할 서류를 순서대로 줄 세우고, <b>오늘 할 일 하나</b>만 먼저 알려드려요. 어려운 말은 한 줄로 풀어 드려요.</p>
        <ol class="start-steps">
          <li><b>나라 고르기</b><span>${COUNTRIES.length}개 나라 · 나라마다 다른 비자·도착 후 절차</span></li>
          <li><b>출국일 넣기</b><span>모든 마감일이 자동으로 계산돼요</span></li>
          <li><b>오늘 할 일 하나씩</b><span>끝나면 '다 했어요'만 누르면 돼요</span></li>
        </ol>
      </div>
      <form class="start-form card" id="start-form">
        <h2>${editing ? '내 정보 바꾸기' : '3가지만 알려주세요'}</h2>
        <div class="field">
          <p class="field-label"><span class="num">1</span> 어디로 떠나요?</p>
          <input class="country-search" id="country-search" type="search" placeholder="나라 이름으로 찾기" autocomplete="off" />
          <div class="country-list">${['HARD', 'MIDDLE', 'EASY'].map(group).join('')}</div>
          <p class="country-summary" id="country-summary"></p>
        </div>
        <label><span class="field-label"><span class="num">2</span> 파견 학교 <small class="muted">(아직 모르면 비워 두세요)</small></span>
          <input name="host_school" list="schools" placeholder="예: 나폴리 페데리코 2세 대학교" value="${esc(p.host_school || '')}" autocomplete="off" />
          <datalist id="schools"></datalist>
        </label>
        <label><span class="field-label"><span class="num">3</span> 출국일 <small class="muted">(대략이어도 괜찮아요)</small></span>
          <input name="departure_on" type="date" value="${defDep}" required />
        </label>
        <button class="btn primary big" type="submit">${editing ? '저장하기' : '내 1년 계획 만들기'}</button>
        <p class="center muted small">가입 없이 이 기기에만 저장돼요. 나중에 언제든 바꿀 수 있어요.</p>
        ${editing ? '<a class="center small" href="#/settings">취소</a>' : '<button type="button" class="link small center" id="import-btn">백업 파일 불러오기</button><input type="file" id="import-file" accept="application/json" hidden />'}
      </form>
    </section>
    <footer class="start-foot muted small">안내하는 날짜는 출국일 기준 권장일이에요. 비자 규정은 체류 기간·해마다 달라질 수 있으니 최종 확인은 학교·대사관 공식 안내로 해 주세요.<br>© 2026 twin · <button type="button" class="link small" id="privacy">개인정보 처리 안내</button></footer>
  </div>`;

  const form = root.querySelector('#start-form');
  const summary = root.querySelector('#country-summary');
  const schools = root.querySelector('#schools');
  const showCountry = () => {
    const c = countryOf(form.country.value);
    const n = SCHOOL_ITEMS.length + c.items.length;
    summary.innerHTML = `<b>${esc(c.name)}</b> · ${esc(c.summary)} <span class="muted">· 서류·절차 ${n}개${c.detail === 'full' ? ' · ★ 블로그 요약 포함' : ''}</span>`;
    schools.innerHTML = (c.schools || []).map((s) => `<option value="${esc(s)}"></option>`).join('');
  };
  form.querySelectorAll('input[name="country"]').forEach((r) => r.addEventListener('change', showCountry));
  showCountry();

  root.querySelector('#country-search').addEventListener('input', (e) => {
    const q = e.target.value.trim().toLowerCase();
    root.querySelectorAll('.country-opt').forEach((o) => (o.hidden = q && !o.dataset.search.toLowerCase().includes(q)));
    root.querySelectorAll('.country-group').forEach((g) => (g.hidden = ![...g.querySelectorAll('.country-opt')].some((o) => !o.hidden)));
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const f = new FormData(form);
    const first = !getState().profile;
    const changedCountry = getState().profile && getState().profile.country !== f.get('country');
    update((s) => {
      s.profile = { ...(s.profile || {}), country: f.get('country'), host_school: f.get('host_school').trim(), departure_on: f.get('departure_on') };
      if (!s.createdAt) s.createdAt = new Date().toISOString();
    });
    if (first) track('plan_created', { country: f.get('country'), days_to_departure: Math.round((new Date(f.get('departure_on')) - new Date()) / 86400000) });
    if (changedCountry) toast(`${countryOf(f.get('country')).name} 서류로 바꿨어요`);
    // 처음 만든 사람은 "이미 한 서류" 정리부터 (출국이 가까울수록 이미 한 게 많아요)
    location.hash = first ? '#/catchup' : '#/home';
  });

  root.querySelector('#privacy').addEventListener('click', privacyModal);
  root.querySelector('#import-btn')?.addEventListener('click', () => root.querySelector('#import-file').click());
  root.querySelector('#import-file')?.addEventListener('change', async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    try {
      importJSON(await file.text());
      toast('백업을 불러왔어요');
      location.hash = '#/home';
    } catch (err) {
      toast(err.message);
    }
  });
}
