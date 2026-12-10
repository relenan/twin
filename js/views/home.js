// Home: 들어오자마자 오늘 할 일 하나. D-day · 진행률 · 바로가기 · 나의 1년 한눈에.
import { nextTask, progress, status, folderOf, alerts, bookingItem, arrivalItem } from '../plan.js';
import { countryOf } from '../data/countries.js';
import { update } from '../store.js';
import { esc, fmtMD, fmtFull, diffDays, today, dLabel, toast } from '../util.js';
import { timelineHTML } from './timeline.js';
import { getVault } from '../shared.js';
import { trackDone, track } from '../track.js';

export function renderHome(main, { state, plan, refresh }) {
  const t = today();
  const task = nextTask(plan.items);
  const prog = progress(plan.items);
  const country = countryOf(state.profile.country);
  const book = bookingItem(plan);
  const arr = arrivalItem(plan);
  const showGuide = !state.guideSeen;
  const toDep = diffDays(t, plan.dep);
  const list = alerts(plan, getVault()).slice(0, 2);
  const upcoming = plan.items.filter((i) => !i.done && i !== task).slice(0, 4);

  const todayCard = task
    ? (() => {
        const st = status(task);
        const f = folderOf(task.folder);
        return `<section class="today-card">
          <p class="today-label">Today · ${fmtMD(t)}</p>
          <h2>${esc(task.title)}</h2>
          ${task.desc ? `<p class="today-desc">${esc(task.desc)}</p>` : ''}
          <p class="today-meta">${esc(f?.name || '내 서류')} · ${esc(task.to || '')} · ${fmtMD(task.due)}까지 <span class="badge on-dark ${st.cls}">${st.label}</span></p>
          ${st.cls === 'over' ? `<p class="today-tip">이미 한 서류라면 '다 했어요'를 눌러 주세요. 다음 할 일이 올라와요.</p>` : task.tip ? `<p class="today-tip">${esc(task.tip)}</p>` : ''}
          <div class="row gap">
            <button class="btn dark" id="done-today">다 했어요 ✓</button>
            <a class="btn light" href="#/docs?item=${task.id}">어떻게 해요?</a>
          </div>
        </section>`;
      })()
    : `<section class="today-card done-all"><p class="today-label">Today · ${fmtMD(t)}</p><h2>서류를 모두 챙겼어요 🎉</h2><p class="today-meta">다녀온 뒤 후기를 남기면 다음 학생이 더 정확하게 시작해요.</p><div class="row gap"><a class="btn dark" href="#/social?board=review&write=1">후기 쓰기</a></div></section>`;

  const guide = showGuide
    ? `<section class="card guide">
        <div class="card-head"><h3>처음이라면 이렇게 써 보세요</h3><button class="link small" id="guide-close">알겠어요 ✕</button></div>
        <ol class="guide-steps">
          <li><b>위의 '오늘 할 일' 하나만 보세요</b><span>다 했으면 '다 했어요'를 누르면 다음 할 일이 올라와요.</span></li>
          <li><b>이미 한 서류는 한 번에 체크해요</b><span><a href="#/catchup">이미 한 서류 정리하기 ›</a></span></li>
          <li><b>서류 사진은 보관함에</b><span>여권 사본을 올리고 만료일을 적으면 미리 알려드려요.</span></li>
          <li><b>모르는 건 선배에게</b><span>커뮤니티에서 같은 나라·학교 선배에게 물어보세요.</span></li>
        </ol>
      </section>`
    : '';

  main.innerHTML = `
  <div class="home-top">
    ${todayCard}
    <section class="card stat">
      <p class="muted small">${toDep >= 0 ? '출국까지' : '출국 후'}</p>
      <p class="stat-num">${toDep >= 0 ? dLabel(toDep) : `${-toDep}일째`}</p>
      <p class="muted small">${fmtFull(plan.dep)} · ${esc(country.name)} <span class="badge level">${country.level}</span></p>
    </section>
    <section class="card stat">
      <p class="muted small">서류 진행</p>
      <p class="stat-num">${prog.done}<small>/${prog.total}</small></p>
      <div class="bar"><i style="width:${prog.total ? (prog.done / prog.total) * 100 : 0}%"></i></div>
    </section>
  </div>

  ${guide}

  ${list.length ? `<section class="alerts-inline">${list.map((a) => `<a class="alert ${a.level}" href="${a.go}"><b>${esc(a.title)}</b><span>${esc(a.body)}</span></a>`).join('')}</section>` : ''}

  <nav class="shortcuts" aria-label="바로가기">
    ${book ? `<a href="#/docs?item=${book.id}"><span>🛂</span>${esc(book.short || '비자')}</a>` : '<a href="#/catchup"><span>✅</span>한 번에 체크</a>'}
    <a href="#/time"><span>📅</span>1년 일정</a>
    <a href="#/docs?tab=vault"><span>🗂️</span>서류 보관함</a>
    ${arr ? `<a href="#/docs?item=${arr.id}"><span>🏠</span>${esc(arr.short || '도착 후')}</a>` : '<a href="#/docs?folder=arrival"><span>🏠</span>도착 후</a>'}
    <a href="#/social?board=question"><span>💬</span>선배 질문</a>
    <a href="#/social?board=review&write=1"><span>🎁</span>후기 쓰기</a>
  </nav>

  <section class="card">
    <div class="card-head"><h3>나의 1년 한눈에</h3><a class="small" href="#/time">일정에서 자세히 ›</a></div>
    ${timelineHTML(plan)}
  </section>

  ${upcoming.length ? `<section class="card">
    <div class="card-head"><h3>그다음 할 일</h3><a class="small" href="#/docs">전체 서류 ›</a></div>
    <div class="mini-list">${upcoming.map((i) => { const st = status(i); return `<a href="#/docs?item=${i.id}"><span><b>${esc(i.title)}</b><small>${fmtMD(i.due)} · ${esc(i.to || '')}</small></span><span class="badge ${st.cls}">${st.label}</span></a>`; }).join('')}</div>
  </section>` : ''}
  `;

  main.querySelector('#done-today')?.addEventListener('click', () => {
    update((s) => {
      s.done[task.id] = new Date().toISOString();
    });
    trackDone(task.id, 'home_today');
    toast(`'${task.title}' 완료! 다음 할 일을 올렸어요`);
    refresh();
  });
  main.querySelector('#guide-close')?.addEventListener('click', () => {
    update((s) => (s.guideSeen = true));
    refresh();
  });
  main.querySelectorAll('.shortcuts a').forEach((a) => a.addEventListener('click', () => track('shortcut', { to: a.textContent.trim() })));
}
