// 시작하기: 나라 · 파견 학교 · 출국일 세 가지로 1년 계획을 만들어요. 가입 없이 이 기기에만 저장.
import { COUNTRIES, HOST_SCHOOLS } from '../data/italy.js';
import { getState, update, importJSON } from '../store.js';
import { esc, today, addDays, toast } from '../util.js';
import { track } from '../track.js';

export function renderStart(root, { params }) {
  const editing = params.has('edit');
  const p = getState().profile || {};
  const defDep = p.departure_on || addDays(today(), 90);
  root.innerHTML = `
  <div class="start">
    <header class="start-top"><span class="logo">twin</span><span class="pill">웹 MVP · 이탈리아 파일럿</span></header>
    <section class="start-hero">
      <div class="start-copy">
        <p class="eyebrow">교환학생 AI 친구</p>
        <h1>비자 서류,<br>블로그 열 개 띄워놓고<br>비교하고 있나요?</h1>
        <p class="lead">출국일만 알려주면 1년 일정과 서류 26종을 한 장에 그리고, 오늘 할 일 하나를 먼저 알려드려요. PC·폰에 흩어진 서류 파일도 한곳에 보관해요.</p>
        <ul class="start-points">
          <li><span>🛂</span>학교 7종 · 대사관 15종 · 도착 후 4종</li>
          <li><span>📅</span>출국일 기준 D-day 자동 계산</li>
          <li><span>🗂️</span>여권 사본은 이 기기에만 보관</li>
          <li><span>💬</span>같은 학교 선배에게 묻기</li>
        </ul>
      </div>
      <form class="start-form card" id="start-form">
        <h2>${editing ? '내 정보 바꾸기' : '3가지만 알려주세요'}</h2>
        <label>어디로 떠나요?
          <select name="country" required>
            ${COUNTRIES.map((c) => `<option value="${c.code}" ${c.enabled ? '' : 'disabled'} ${p.country === c.code ? 'selected' : ''}>${c.name} · ${c.level}${c.enabled ? '' : ' (다음 학기)'}</option>`).join('')}
          </select>
          <small class="muted">이번 학기는 서류가 가장 많은 이탈리아부터 열었어요.</small>
        </label>
        <label>파견 학교
          <input name="host_school" list="schools" placeholder="예: 나폴리 페데리코 2세 대학교" value="${esc(p.host_school || '')}" required autocomplete="off" />
          <datalist id="schools">${HOST_SCHOOLS.map((s) => `<option value="${esc(s)}"></option>`).join('')}</datalist>
          <small class="muted">같은 학교 선배를 잇는 데 쓰여요.</small>
        </label>
        <label>출국일
          <input name="departure_on" type="date" value="${defDep}" required />
          <small class="muted">모든 마감일이 이 날짜로 계산돼요.</small>
        </label>
        <button class="btn primary big" type="submit">${editing ? '저장하기' : '내 1년 계획 만들기'}</button>
        <p class="center muted small">가입 없이 이 기기에만 저장돼요.</p>
        ${editing ? '<a class="center small" href="#/settings">취소</a>' : '<button type="button" class="link small center" id="import-btn">백업 파일 불러오기</button><input type="file" id="import-file" accept="application/json" hidden />'}
      </form>
    </section>
    <footer class="start-foot muted small">안내하는 날짜는 출국일 기준 권장일이에요. 최종 확인은 학교·대사관 공식 안내로 해 주세요.</footer>
  </div>`;

  const form = root.querySelector('#start-form');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const f = new FormData(form);
    const first = !getState().profile;
    update((s) => {
      s.profile = { ...(s.profile || {}), country: f.get('country'), host_school: f.get('host_school').trim(), departure_on: f.get('departure_on') };
      if (!s.createdAt) s.createdAt = new Date().toISOString();
    });
    if (first) track('plan_created', { country: f.get('country'), days_to_departure: Math.round((new Date(f.get('departure_on')) - new Date()) / 86400000) });
    location.hash = '#/home';
  });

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
