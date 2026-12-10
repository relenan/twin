// 라우터와 공통 틀(사이드바·상단바·알림·검색). 주소는 #/home 처럼 해시를 써서 GitHub Pages 에서도 새로고침이 돼요.
import { getState, subscribe, useAccount } from './store.js';
import { getVault, refreshVault, onVault, shortSchool } from './shared.js';
import { buildPlan, alerts } from './plan.js';
import { countryOf } from './data/countries.js';
import { $, $$, esc, fmtMD } from './util.js';
import { social } from './social.js';
import { trackVisit } from './track.js';
import { renderStart } from './views/start.js';
import { renderHome } from './views/home.js';
import { renderTime } from './views/time.js';
import { renderDocs } from './views/docs.js';
import { renderSocial } from './views/social.js';
import { renderSettings } from './views/settings.js';
import { renderLab } from './views/lab.js';
import { renderCatchup } from './views/catchup.js';
import { renderMoney } from './views/money.js';
import { renderAuth } from './views/auth.js';

const VIEWS = {
  home: { title: '홈', render: renderHome },
  time: { title: '일정', render: renderTime },
  docs: { title: '서류', render: renderDocs },
  money: { title: '가계부', render: renderMoney },
  social: { title: '커뮤니티', render: renderSocial },
  catchup: { title: '이미 한 서류 정리', render: renderCatchup, nav: 'docs' },
  settings: { title: '설정', render: renderSettings },
  lab: { title: '사용자 테스트', render: renderLab },
};

function parseHash() {
  const raw = location.hash.replace(/^#\/?/, '');
  const [name, query = ''] = raw.split('?');
  return { name: name || 'home', params: new URLSearchParams(query) };
}

function go(hash) {
  if (location.hash === hash) route();
  else location.hash = hash;
}

// 로그인한 계정의 저장 공간으로 바꿔요. 여러 곳에서 동시에 불러도 순서대로 한 번씩만 처리해요.
let syncing = Promise.resolve(false);
function syncAccount() {
  syncing = syncing.then(async () => {
    const changed = await useAccount(social.userId());
    if (changed) await refreshVault();
    return changed;
  });
  return syncing;
}
// 로그인·가입이 끝나면: 계정 데이터로 바꾸고, 가입이면 '이미 한 서류' 정리부터
async function onAuthed(kind) {
  await syncAccount();
  if (!getState().profile) return go('#/start');
  go(kind === 'signup' ? '#/catchup' : '#/home');
}

let rendering = false;
async function route() {
  const state = getState();
  const { name, params } = parseHash();
  const bare = $('#bare');
  const app = $('#app');
  const authed = Boolean(social.userId());

  // 로그인 · 회원가입 화면 (나라를 고른 다음 거쳐요)
  if (name === 'auth') {
    if (authed) return go(state.profile ? '#/home' : '#/start');
    app.hidden = true;
    bare.hidden = false;
    document.title = '로그인 · twin';
    renderAuth(bare, { params, onAuthed });
    return;
  }

  if (!state.profile || name === 'start') {
    if (state.profile && name === 'start' && !params.has('edit')) return go('#/home');
    app.hidden = true;
    bare.hidden = false;
    document.title = 'twin · 교환학생 AI 친구';
    renderStart(bare, { params });
    return;
  }
  // 앱 안은 로그인해야 볼 수 있어요
  if (!authed) return go('#/auth');
  app.hidden = false;
  bare.hidden = true;
  bare.innerHTML = '';

  const view = VIEWS[name] || VIEWS.home;
  const key = VIEWS[name] ? name : 'home';
  const country = countryOf(state.profile.country);
  $('#crumb').innerHTML = `<span class="muted">${esc(country.name)} ›</span> <b>${esc(view.title)}</b>`;
  $$('[data-nav]').forEach((a) => a.classList.toggle('active', a.dataset.nav === (view.nav || key)));
  document.title = `${view.title} · twin`;
  renderShell(state, country);

  const main = $('#view');
  rendering = true;
  try {
    await view.render(main, { state, plan: buildPlan(state), params, go, refresh: route });
  } catch (e) {
    console.error(e);
    main.innerHTML = `<div class="card empty">화면을 그리다 문제가 생겼어요.<br><small>${esc(e.message)}</small></div>`;
  }
  rendering = false;
  updateBell();
}

function renderShell(state, country) {
  const p = state.profile;
  const me = social.me();
  const initial = (me?.nickname || p.nickname || '나').slice(0, 1);
  $('#avatar').textContent = initial;
  $('#side-user').innerHTML = `<span class="avatar">${esc(initial)}</span><span><b>${esc(shortSchool(p.host_school) || '파견 학교 미입력')}</b><small>${esc(country.name)} · ${country.level}</small></span>`;
}
// ───────── 알림 ─────────
function currentAlerts() {
  const s = getState();
  if (!s.profile) return [];
  return alerts(buildPlan(s), getVault());
}
function updateBell() {
  const list = currentAlerts();
  $('#bell .dot').hidden = list.length === 0;
}
function openBell() {
  const list = currentAlerts();
  closePop();
  const pop = document.createElement('div');
  pop.className = 'pop bell-pop';
  pop.innerHTML = `<div class="pop-head"><b>먼저 알려드려요</b><small class="muted">출국일 기준으로 계산했어요</small></div>
    ${list.length ? list.map((a) => `<a class="alert ${a.level}" href="${a.go}"><b>${esc(a.title)}</b><span>${esc(a.body)}</span></a>`).join('') : '<p class="muted pad">지금 챙길 알림이 없어요.</p>'}`;
  $('.top-actions').append(pop);
  setTimeout(() => document.addEventListener('click', closePopOutside), 0);
}
function closePop() {
  $$('.pop').forEach((p) => p.remove());
  document.removeEventListener('click', closePopOutside);
}
function closePopOutside(e) {
  if (!e.target.closest('.pop') && !e.target.closest('#bell')) closePop();
}

// ───────── 검색 ─────────
function bindSearch() {
  const input = $('#search');
  const box = $('#search-results');
  const show = () => {
    const q = input.value.trim().toLowerCase();
    const s = getState();
    if (!q || !s.profile) {
      box.hidden = true;
      return;
    }
    const hits = buildPlan(s).items.filter((i) => i.title.toLowerCase().includes(q) || (i.to || '').toLowerCase().includes(q) || (i.desc || '').toLowerCase().includes(q)).slice(0, 8);
    box.innerHTML = hits.length ? hits.map((i) => `<a href="#/docs?item=${i.id}"><span>${esc(i.title)}</span><small>${fmtMD(i.due)} · ${esc(i.to || '')}</small></a>`).join('') : '<p class="muted pad">찾는 서류가 없어요</p>';
    box.hidden = false;
  };
  input.addEventListener('input', show);
  input.addEventListener('focus', show);
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') box.querySelector('a')?.click();
    if (e.key === 'Escape') input.blur();
  });
  box.addEventListener('click', () => {
    input.value = '';
    box.hidden = true;
  });
  document.addEventListener('click', (e) => {
    if (!e.target.closest('.search')) box.hidden = true;
  });
}

// ───────── 시작 ─────────
$('#bell').addEventListener('click', (e) => {
  e.stopPropagation();
  if ($('.bell-pop')) closePop();
  else openBell();
});
bindSearch();
window.addEventListener('hashchange', () => {
  closePop();
  route();
  $('#view')?.focus({ preventScroll: true });
  window.scrollTo(0, 0);
});
subscribe(() => updateBell());
onVault(() => updateBell());
social.onChange(async () => {
  const changed = await syncAccount();
  const name = parseHash().name;
  if (name === 'auth') return; // 로그인 화면은 onAuthed 가 다음 화면으로 보내요
  if (changed || (!rendering && name === 'social')) route();
  else if (getState().profile && social.userId()) renderShell(getState(), countryOf(getState().profile.country));
});

// 로그인 상태를 먼저 확인하고, 그 계정의 데이터로 화면을 그려요.
await social.init();
await syncAccount();
await refreshVault();
route();
trackVisit();
