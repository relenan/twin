// 시작하기: 우리 학교 · 나라 · 파견 학교 · 출국일로 1년 계획을 만들어요. 고른 다음 로그인 · 회원가입으로 넘어가요.
// 우리 학교의 파견교 목록이 있으면(예: 가천대학교) 그 학교가 보낼 수 있는 나라 · 학교만 보여줘요.
import { COUNTRIES, LEVELS, SCHOOL_ITEMS, countryOf } from '../data/countries.js';
import { HOME_SCHOOLS, homeSchoolOf, partnersIn, langLine } from '../data/home-schools.js';
import { getState, update } from '../store.js';
import { esc, today, addDays, toast, privacyModal, fmtDot } from '../util.js';
import { track } from '../track.js';
import { shortSchool } from '../shared.js';
import { social } from '../social.js';

export function renderStart(root, { params }) {
  const editing = params.has('edit');
  // 새 기기에서 로그인했으면 계정에 저장된 나라·파견 학교를 먼저 채워 둬요.
  const me = social.me();
  const p = getState().profile || (me ? { country: me.country, host_school: me.host_school || '' } : {});
  const authed = Boolean(social.userId());
  const defDep = p.departure_on || addDays(today(), 90);
  let showAll = false;

  root.innerHTML = `
  <div class="start">
    <header class="start-top"><span class="logo">twin</span><span class="pill">${COUNTRIES.length}개 나라 지원</span></header>
    <section class="start-hero">
      <div class="start-copy">
        <p class="eyebrow">교환학생 AI 친구</p>
        <h1>비자 서류,<br>블로그 열 개 띄워놓고<br>비교하고 있나요?</h1>
        <p class="lead">나라와 출국일만 고르면 해야 할 서류를 순서대로 줄 세우고, <b>오늘 할 일 하나</b>만 먼저 알려드려요. 어려운 말은 한 줄로 풀어 드려요.</p>
        <ol class="start-steps">
          <li><b>나라 고르기</b><span>우리 학교 파견교 기준 · 나라마다 다른 비자·도착 후 절차</span></li>
          <li><b>출국일 넣기</b><span>모든 마감일이 자동으로 계산돼요</span></li>
          <li><b>오늘 할 일 하나씩</b><span>끝나면 '다 했어요'만 누르면 돼요</span></li>
        </ol>
      </div>
      <form class="start-form card" id="start-form">
        <h2>${editing ? '내 정보 바꾸기' : '4가지만 알려주세요'}</h2>
        <div class="field">
          <label class="field-label" for="home-school"><span class="num">1</span> 우리 학교 <small class="muted">(다니는 대학교)</small></label>
          <input id="home-school" name="home_school" list="home-schools" placeholder="예: 가천대학교" value="${esc(p.home_school || '')}" autocomplete="off" />
          <datalist id="home-schools">${HOME_SCHOOLS.map((h) => `<option value="${esc(h.name)}"></option>`).join('')}</datalist>
          <div class="home-picks">${HOME_SCHOOLS.map((h) => `<button type="button" class="pick" data-home="${esc(h.name)}">${esc(h.name)}</button>`).join('')}</div>
          <p class="home-note" id="home-note"></p>
        </div>
        <div class="field">
          <p class="field-label"><span class="num">2</span> 어디로 떠나요?</p>
          <input class="country-search" id="country-search" type="search" placeholder="나라 이름으로 찾기" autocomplete="off" />
          <div class="country-list" id="country-list"></div>
          <p class="country-summary" id="country-summary"></p>
        </div>
        <div class="field">
          <label class="field-label" for="host-school"><span class="num">3</span> 파견 학교 <small class="muted">(아직 모르면 비워 두세요)</small></label>
          <input id="host-school" name="host_school" list="schools" placeholder="학교 이름을 적거나 아래에서 골라요" value="${esc(p.host_school || '')}" autocomplete="off" />
          <datalist id="schools"></datalist>
          <div class="school-picks" id="school-picks"></div>
        </div>
        <label><span class="field-label"><span class="num">4</span> 출국일 <small class="muted">(대략이어도 괜찮아요)</small></span>
          <input name="departure_on" type="date" value="${defDep}" required />
        </label>
        <button class="btn primary big" type="submit">${editing ? '저장하기' : authed ? '내 1년 계획 만들기' : '다음: 회원가입 ›'}</button>
        ${authed ? '<p class="center muted small">나중에 언제든 바꿀 수 있어요.</p>' : '<p class="center muted small">여권 사본 같은 개인 서류를 다루니까, 다음 단계에서 가입하면 내 계정으로만 볼 수 있어요.</p><p class="center small start-login">이미 계정이 있나요? <a href="#/auth?mode=login">로그인</a></p>'}
        ${editing ? '<a class="center small" href="' + (authed ? '#/settings' : '#/auth') + '">취소</a>' : ''}
      </form>
    </section>
    <footer class="start-foot muted small">안내하는 날짜는 출국일 기준 권장일이에요. 비자 규정은 체류 기간·해마다 달라질 수 있으니 최종 확인은 학교·대사관 공식 안내로 해 주세요.<br>© 2026 twin · <button type="button" class="link small" id="privacy">개인정보 처리 안내</button></footer>
  </div>`;

  const form = root.querySelector('#start-form');
  const homeInput = form.home_school;
  const homeNote = root.querySelector('#home-note');
  const listEl = root.querySelector('#country-list');
  const summary = root.querySelector('#country-summary');
  const schools = root.querySelector('#schools');
  const picks = root.querySelector('#school-picks');
  const schoolInput = form.host_school;
  const home = () => homeSchoolOf(homeInput.value);
  const selected = () => form.querySelector('input[name="country"]:checked')?.value;

  // ── 1. 우리 학교 ──
  const showHome = () => {
    const h = home();
    root.querySelectorAll('[data-home]').forEach((b) => b.classList.toggle('on', h?.name === b.dataset.home));
    if (h) {
      const nCountries = new Set(h.partners.map((x) => x.country)).size;
      homeNote.innerHTML = `✓ <b>${esc(h.name)} 파견교 ${h.partners.length}곳 · ${nCountries}개 나라</b>로 맞췄어요 <span class="muted">· ${fmtDot(h.updated)} 국제교류처 리스트 기준, 학기마다 바뀔 수 있어요</span>`;
      homeNote.className = 'home-note on';
    } else if (homeInput.value.trim()) {
      homeNote.innerHTML = '이 학교 파견교 목록은 아직 없어서 모든 나라와 많이 가는 학교를 보여드려요.';
      homeNote.className = 'home-note';
    } else {
      homeNote.textContent = '';
      homeNote.className = 'home-note';
    }
  };

  // ── 2. 나라 ── (우리 학교 파견교가 있는 나라만, 원하면 전체)
  const renderCountries = () => {
    const h = home();
    const keep = selected() || p.country || 'IT';
    const avail = (c) => !h || partnersIn(h, c.code).length > 0;
    const visible = COUNTRIES.filter((c) => showAll || avail(c));
    const picked = visible.some((c) => c.code === keep) ? keep : visible.find(avail)?.code || visible[0].code;
    const hiddenCount = COUNTRIES.length - COUNTRIES.filter(avail).length;
    listEl.innerHTML =
      ['HARD', 'MIDDLE', 'EASY']
        .map((lv) => {
          const list = visible.filter((c) => c.level === lv);
          if (!list.length) return '';
          return `<div class="country-group">
            <p class="country-level"><span class="badge level">${lv}</span> ${LEVELS[lv].label} <small class="muted">${LEVELS[lv].desc}</small></p>
            <div class="country-grid">${list
              .map((c) => {
                const n = h ? partnersIn(h, c.code).length : 0;
                return `<label class="country-opt ${h && !n ? 'no-partner' : ''}" data-search="${esc(c.name)} ${c.code}">
                  <input type="radio" name="country" value="${c.code}" ${c.code === picked ? 'checked' : ''} />
                  <span class="cc">${c.code}</span><b>${esc(c.name)}</b>${h ? `<em class="cnt">${n ? `${n}곳` : '없음'}</em>` : c.detail === 'full' ? '<i class="star" title="블로그 요약까지 있는 가장 자세한 안내">★</i>' : ''}
                </label>`;
              })
              .join('')}</div>
          </div>`;
        })
        .join('') + (h && hiddenCount ? `<button type="button" class="link small more-countries" id="more-countries">${showAll ? `${esc(h.name)} 파견교가 있는 나라만 보기` : `파견교가 없는 나라 ${hiddenCount}곳도 보기`}</button>` : '');
    listEl.querySelectorAll('input[name="country"]').forEach((r) => r.addEventListener('change', showCountry));
    listEl.querySelector('#more-countries')?.addEventListener('click', () => {
      showAll = !showAll;
      renderCountries();
    });
    filterCountries();
    showCountry();
  };
  const filterCountries = () => {
    const q = root.querySelector('#country-search').value.trim().toLowerCase();
    listEl.querySelectorAll('.country-opt').forEach((o) => (o.hidden = q && !o.dataset.search.toLowerCase().includes(q)));
    listEl.querySelectorAll('.country-group').forEach((g) => (g.hidden = ![...g.querySelectorAll('.country-opt')].some((o) => !o.hidden)));
  };
  const showCountry = () => {
    const c = countryOf(selected());
    const n = SCHOOL_ITEMS.length + c.items.length;
    summary.innerHTML = `<b>${esc(c.name)}</b> · ${esc(c.summary)} <span class="muted">· 서류·절차 ${n}개${c.detail === 'full' ? ' · ★ 블로그 요약 포함' : ''}</span>`;
    renderPicks(c);
  };

  // ── 3. 파견 학교 ── 우리 학교 파견교면 지원 기준(GPA·어학)까지 카드로, 아니면 많이 가는 학교 버튼으로
  const renderPicks = (c) => {
    const h = home();
    const partners = partnersIn(h, c.code);
    schools.innerHTML = (partners.length ? partners.map((x) => x.name) : c.schools || []).map((s) => `<option value="${esc(s)}"></option>`).join('');
    if (partners.length) {
      picks.innerHTML = `<p class="picks-head"><b>${esc(h.name)} 파견교 · ${esc(c.name)} ${partners.length}곳</b> <small class="muted">GPA·어학 기준은 지원 전에 모집 공고와 파견교 홈페이지로 다시 확인하세요</small></p>
        <div class="partner-list">${partners
          .map(
            (x) => `<button type="button" class="partner ${schoolInput.value === x.name ? 'on' : ''}" data-school="${esc(x.name)}">
              <span class="pt-top"><b>${esc(x.name)}</b><span class="tag pt-type ${x.type === '방문' ? 'visit' : ''}">${esc(x.type)}학생</span></span>
              <span class="pt-req">${x.gpa ? `GPA ${esc(x.gpa)} 이상` : 'GPA 기준 공고 확인'}${langLine(x) ? ` · ${esc(langLine(x))}` : ''}</span>
              ${x.note ? `<span class="pt-note ${/미파견|여학생/.test(x.note) ? 'warn' : ''}">${/미파견|여학생/.test(x.note) ? '⚠ ' : ''}${esc(x.note)}</span>` : ''}
            </button>`,
          )
          .join('')}</div>
        <p class="muted small pt-legend">교환학생: 우리 학교 등록금으로 가요 · 방문학생: 파견교 학비를 따로 내요</p>`;
      return;
    }
    const list = c.schools || [];
    picks.innerHTML = list.length
      ? `<p class="picks-head"><b>${h ? `${esc(h.name)} 파견교가 없는 나라예요 · ` : ''}${esc(c.name)}에서 많이 가는 학교</b> <small class="muted">우리 학교 협정교인지 국제처 목록에서 꼭 확인하세요</small></p>
         <div class="picks">${list.map((s) => `<button type="button" class="pick ${schoolInput.value === s ? 'on' : ''}" data-school="${esc(s)}" title="${esc(s)}">${esc(shortSchool(s))}</button>`).join('')}</div>`
      : '';
  };
  picks.addEventListener('click', (e) => {
    const b = e.target.closest('[data-school]');
    if (!b) return;
    schoolInput.value = b.dataset.school;
    picks.querySelectorAll('[data-school]').forEach((x) => x.classList.toggle('on', x === b));
  });
  schoolInput.addEventListener('input', () => picks.querySelectorAll('[data-school]').forEach((x) => x.classList.toggle('on', x.dataset.school === schoolInput.value)));

  let lastHome = home()?.key;
  const onHomeChange = () => {
    showHome();
    if (home()?.key !== lastHome) {
      lastHome = home()?.key;
      showAll = false;
      renderCountries();
    }
  };
  homeInput.addEventListener('input', onHomeChange);
  root.querySelectorAll('[data-home]').forEach((b) =>
    b.addEventListener('click', () => {
      homeInput.value = b.dataset.home;
      onHomeChange();
    }),
  );
  root.querySelector('#country-search').addEventListener('input', filterCountries);
  showHome();
  renderCountries();

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const f = new FormData(form);
    const first = !getState().profile;
    const changedCountry = getState().profile && getState().profile.country !== f.get('country');
    const h = home();
    update((s) => {
      s.profile = { ...(s.profile || {}), home_school: h ? h.name : f.get('home_school').trim(), country: f.get('country'), host_school: f.get('host_school').trim(), departure_on: f.get('departure_on') };
      if (!s.createdAt) s.createdAt = new Date().toISOString();
    });
    if (first) track('plan_created', { country: f.get('country'), home: h?.key || 'other', days_to_departure: Math.round((new Date(f.get('departure_on')) - new Date()) / 86400000) });
    if (changedCountry) toast(`${countryOf(f.get('country')).name} 서류로 바꿨어요`);
    // 아직 로그인 전이면 회원가입으로. 로그인했으면 처음 만든 사람은 "이미 한 서류" 정리부터
    location.hash = !social.userId() ? '#/auth' : first ? '#/catchup' : '#/home';
  });

  root.querySelector('#privacy').addEventListener('click', privacyModal);
}
