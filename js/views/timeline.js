// "나의 1년 한눈에" 막대 그래프. Home 과 Time 이 같이 써요.
import { lanes, timelineMonths } from '../plan.js';
import { diffDays, addMonths, parse, today, fmtMD, esc } from '../util.js';

export function timelineHTML(plan, { clickable = false, activeMonth = null } = {}) {
  const months = timelineMonths(plan);
  const start = months[0];
  const end = addMonths(months[months.length - 1], 1);
  const total = diffDays(start, end);
  const pct = (d) => Math.max(0, Math.min(100, (diffDays(start, d) / total) * 100));
  const t = today();
  const showToday = t >= start && t < end;

  const head = months
    .map((m) => {
      const d = parse(m);
      const label = `${d.getMonth() + 1}월`;
      const year = d.getMonth() === 0 || m === start ? `<small>${d.getFullYear()}</small>` : '';
      const tag = clickable ? 'button' : 'span';
      return `<${tag} class="tl-month ${activeMonth === m ? 'active' : ''}" ${clickable ? `data-month="${m}" type="button"` : ''}>${label}${year}</${tag}>`;
    })
    .join('');

  const rows = lanes(plan)
    .map((l) => {
      let inner = '';
      if (l.points) {
        inner = l.points.map((p) => `<span class="tl-point" style="left:${pct(p.date)}%" title="${esc(p.label)} ${fmtMD(p.date)}"><i></i><em>${esc(p.label)}</em></span>`).join('');
      } else if (l.start) {
        const left = pct(l.start);
        const width = Math.max(1.4, pct(l.end) - left);
        const text = l.label ? `${fmtMD(l.start)} ${l.label}` : l.start === l.end ? fmtMD(l.start) : `${fmtMD(l.start)} ~ ${fmtMD(l.end)}`;
        inner = `<span class="tl-bar" style="left:${left}%;width:${width}%;background:${l.color}" title="${esc(l.name)} ${text}"><em class="${width < 16 ? 'out' : ''}">${text}</em></span>`;
        if (l.dots?.length) {
          inner += `<span class="tl-dots">${l.dots.map((d) => `<a href="#/docs?item=${d.id}" class="tl-dot ${d.done ? 'done' : ''}" style="left:${pct(d.date)}%;--c:${l.color}" title="${esc(d.title)} · ${fmtMD(d.date)}"></a>`).join('')}</span>`;
        }
      }
      return `<div class="tl-row ${l.dots?.length ? 'has-dots' : ''}"><div class="tl-label"><i style="background:${l.color}"></i>${esc(l.name)}</div><div class="tl-track">${inner}</div></div>`;
    })
    .join('');

  const grid = months.map((m) => `<i style="left:${pct(m)}%"></i>`).join('');
  return `<div class="tl" role="img" aria-label="출국 전부터 귀국까지 1년 계획">
    <div class="tl-head"><div></div><div class="tl-months" style="grid-template-columns:repeat(${months.length},1fr)">${head}</div></div>
    <div class="tl-body">
      <div class="tl-grid">${grid}${showToday ? `<b class="tl-today" style="left:${pct(t)}%"><span>오늘</span></b>` : ''}</div>
      ${rows}
    </div>
  </div>`;
}
