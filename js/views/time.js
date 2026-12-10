// Time: 1년 → 한 달 → 하루로 좁혀 보기.
import { update } from '../store.js';
import { folderOf } from '../plan.js';
import { esc, today, monthStart, addMonths, daysInMonth, parse, pad, fmtMD, fmtWeekday, addDays, toast } from '../util.js';
import { timelineHTML } from './timeline.js';
import { itemLine } from '../shared.js';
import { trackDone } from '../track.js';

export function renderTime(main, { plan, params, go }) {
  const sel = params.get('date') || today();
  const month = params.get('month') || monthStart(sel);
  const byDate = new Map();
  plan.items.forEach((i) => {
    if (!byDate.has(i.due)) byDate.set(i.due, []);
    byDate.get(i.due).push(i);
  });
  const events = { [plan.dep]: '출국', [plan.arr]: '도착', [plan.semStart]: '학기 시작', [plan.ret]: '귀국' };

  const first = parse(month);
  const lead = first.getDay();
  const n = daysInMonth(month);
  const cells = [];
  for (let k = 0; k < lead; k += 1) cells.push('<span class="cal-cell empty"></span>');
  for (let day = 1; day <= n; day += 1) {
    const d = `${month.slice(0, 8)}${pad(day)}`;
    const its = byDate.get(d) || [];
    const ev = events[d];
    const dots = its.slice(0, 4).map((i) => `<i style="background:${i.done ? '#C9CCD3' : folderOf(i.folder)?.color || '#999'}"></i>`).join('');
    cells.push(`<button type="button" class="cal-cell ${d === sel ? 'sel' : ''} ${d === today() ? 'today' : ''} ${ev ? 'event' : ''}" data-date="${d}" aria-label="${fmtMD(d)} ${its.length ? `할 일 ${its.length}개` : ''}${ev ? ' ' + ev : ''}">
      <span class="num">${day}</span>${ev ? `<em>${ev}</em>` : ''}<span class="cal-dots">${dots}</span></button>`);
  }

  const dayItems = byDate.get(sel) || [];
  const week = plan.items.filter((i) => i.due > sel && i.due <= addDays(sel, 7));
  const label = `${first.getFullYear()}년 ${first.getMonth() + 1}월`;

  main.innerHTML = `
  <section class="card">
    <div class="card-head"><h3>1년 계획</h3><span class="muted small">월을 누르면 아래 달력이 그 달로 바뀌어요</span></div>
    ${timelineHTML(plan, { clickable: true, activeMonth: month })}
  </section>
  <div class="time-grid">
    <section class="card cal">
      <div class="cal-head">
        <button class="icon-btn" data-nav-month="-1" aria-label="이전 달">‹</button>
        <h3>${label}</h3>
        <button class="icon-btn" data-nav-month="1" aria-label="다음 달">›</button>
      </div>
      <div class="cal-week">${['일', '월', '화', '수', '목', '금', '토'].map((w) => `<span>${w}</span>`).join('')}</div>
      <div class="cal-grid">${cells.join('')}</div>
      <p class="muted small">점이 있는 날이 마감일이에요. <button class="link small" id="to-today">오늘로</button></p>
    </section>
    <section class="card day">
      <p class="muted small">${fmtWeekday(sel)}</p>
      <h3>${fmtMD(sel)}${events[sel] ? ` <span class="badge level">${events[sel]}</span>` : ''}</h3>
      ${dayItems.length ? dayItems.map((i) => itemLine(i)).join('') : '<p class="muted pad-y">이날 마감인 서류는 없어요.</p>'}
      <h4 class="sub-head">이후 7일</h4>
      ${week.length ? week.map((i) => itemLine(i)).join('') : '<p class="muted pad-y">다음 7일 동안 마감이 없어요.</p>'}
    </section>
  </div>`;

  const set = (date, m) => go(`#/time?date=${date}&month=${m || monthStart(date)}`);
  main.querySelectorAll('[data-month]').forEach((b) =>
    b.addEventListener('click', () => {
      const m = b.dataset.month;
      const firstDue = plan.items.find((i) => i.due.startsWith(m.slice(0, 7)));
      set(firstDue?.due || m, m);
    }),
  );
  main.querySelectorAll('[data-date]').forEach((b) => b.addEventListener('click', () => set(b.dataset.date, month)));
  main.querySelectorAll('[data-nav-month]').forEach((b) =>
    b.addEventListener('click', () => {
      const m = addMonths(month, Number(b.dataset.navMonth));
      set(sel.startsWith(m.slice(0, 7)) ? sel : m, m);
    }),
  );
  main.querySelector('#to-today').addEventListener('click', () => set(today()));
  bindDoneChecks(main, 'time', () => go(location.hash));
}

export function bindDoneChecks(root, from, after) {
  root.querySelectorAll('[data-done]').forEach((cb) =>
    cb.addEventListener('change', () => {
      const id = cb.dataset.done;
      update((s) => {
        if (cb.checked) s.done[id] = new Date().toISOString();
        else delete s.done[id];
      });
      if (cb.checked) {
        trackDone(id, from);
        toast('완료로 표시했어요');
      }
      after?.();
    }),
  );
}
