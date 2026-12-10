// 가계부: 파견 나라 돈으로 이번 달 지출을 적고, 예산 대비 얼마 썼는지 · 어디에 썼는지 보여줘요.
// 지출은 서류 체크처럼 이 기기 브라우저에만 저장돼요(state.money).
import { update } from '../store.js';
import { countryOf } from '../data/countries.js';
import { esc, today, addDays, monthStart, addMonths, daysInMonth, parse, uid, modal, toast, confirmBox } from '../util.js';
import { track } from '../track.js';
import { SAMPLE_BUDGET, SAMPLE_THIS_MONTH, SAMPLE_LAST_MONTH, SAMPLE_TWO_MONTHS_AGO } from '../data/money-sample.js';

// 나라 → 돈 단위
const CURRENCY = { IT: 'EUR', ES: 'EUR', FR: 'EUR', DE: 'EUR', NL: 'EUR', US: 'USD', CN: 'CNY', SG: 'SGD', JP: 'JPY', AU: 'AUD', TW: 'TWD', HK: 'HKD', GB: 'GBP', CA: 'CAD' };
const CUR_NAME = { EUR: '유로', USD: '달러', CNY: '위안', SGD: '싱가포르 달러', JPY: '엔', AUD: '호주 달러', TWD: '대만 달러', HKD: '홍콩 달러', GBP: '파운드', CAD: '캐나다 달러' };
// 예시 지출을 나라 돈에 맞춰 키우는 대략적인 비율(유로 기준)
const SCALE = { EUR: 1, USD: 1.1, CNY: 8, SGD: 1.5, JPY: 160, AUD: 1.7, TWD: 35, HKD: 8.5, GBP: 0.85, CAD: 1.5 };

const SVG = (d) => `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
export const CATS = [
  { key: 'food', name: '식비', color: '#ff6a4d', bg: '#fff1ed', ico: SVG('<path d="M7 3v8M5 3v4a2 2 0 0 0 4 0V3M7 11v10M17 3c-1.7 1.2-2.5 3.4-2.5 6v3h2.5v9"/>') },
  { key: 'move', name: '교통', color: '#2f9e6b', bg: '#e8f6ef', ico: SVG('<rect x="5" y="3" width="14" height="14" rx="3"/><path d="M5 11h14M9 17l-2 4M15 17l2 4"/><circle cx="9" cy="14" r=".6" fill="currentColor"/><circle cx="15" cy="14" r=".6" fill="currentColor"/>') },
  { key: 'life', name: '생활', color: '#8a5cc7', bg: '#f3edfb', ico: SVG('<path d="M5 8h14l-1 12H6L5 8z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>') },
  { key: 'etc', name: '기타', color: '#7c7f88', bg: '#f0f1f4', ico: SVG('<circle cx="6" cy="12" r="1.3" fill="currentColor"/><circle cx="12" cy="12" r="1.3" fill="currentColor"/><circle cx="18" cy="12" r="1.3" fill="currentColor"/>') },
];
const catOf = (k) => CATS.find((c) => c.key === k) || CATS[CATS.length - 1];

export const currencyFor = (countryCode) => CURRENCY[countryCode] || 'EUR';
const digits = (cur) => (cur === 'JPY' || cur === 'TWD' ? 0 : 2);
export function money(n, cur, { signed = false } = {}) {
  const f = new Intl.NumberFormat('en-US', { style: 'currency', currency: cur, currencyDisplay: 'narrowSymbol', minimumFractionDigits: digits(cur), maximumFractionDigits: digits(cur) });
  return (signed ? '−' : '') + f.format(Math.abs(n));
}
// 분류별 합계처럼 작은 숫자는 소수점 .00 을 빼서 짧게
const short = (n, cur) => (Number.isInteger(Math.round(n * 100) / 100) ? money(n, cur).replace(/\.00$/, '') : money(n, cur));
const md = (s) => `${parse(s).getMonth() + 1}.${String(parse(s).getDate()).padStart(2, '0')}`;
const ym = (s) => s.slice(0, 7);
const ymLabel = (m) => `${m.slice(0, 4)}년 ${Number(m.slice(5, 7))}월`;

// 예시(더미) 지출 채우기: js/data/money-sample.js 의 3개월치를 오늘 기준 날짜와 나라 돈으로 바꿔 넣어요.
function fillSample(cur) {
  const k = SCALE[cur] || 1;
  const p = digits(cur) ? 100 : 1;
  const r = (n) => Math.round(n * k * p) / p;
  const t = today();
  const start = monthStart(t);
  const inMonth = (first, d) => `${first.slice(0, 8)}${String(Math.min(d, daysInMonth(first))).padStart(2, '0')}`;
  const now = new Date().toISOString();
  const rows = [
    ...SAMPLE_THIS_MONTH.map(([ago, ...rest]) => [addDays(t, -ago) < start ? start : addDays(t, -ago), ...rest]),
    ...SAMPLE_LAST_MONTH.map(([d, ...rest]) => [inMonth(addMonths(t, -1), d), ...rest]),
    ...SAMPLE_TWO_MONTHS_AGO.map(([d, ...rest]) => [inMonth(addMonths(t, -2), d), ...rest]),
  ];
  update((s) => {
    s.money ||= { budget: null, expenses: [] };
    if (!s.money.budget) s.money.budget = { amount: r(SAMPLE_BUDGET), currency: cur, sample: true };
    s.money.expenses.push(...rows.map(([date, title, cat, amt]) => ({ id: uid(), date, title, cat, amount: r(amt), currency: cur, addedAt: now, sample: true })));
  });
}

export function renderMoney(main, { state, params, refresh, go }) {
  const country = countryOf(state.profile.country);
  const cur = currencyFor(country.code);
  // 가계부를 처음 열면 예시 데이터로 한 번 채워요. 지운 뒤에는 다시 채우지 않아요.
  if (!state.money?.sampleShown && !(state.money?.expenses || []).length) {
    fillSample(cur);
    update((s) => (s.money.sampleShown = true));
  }
  const m = state.money || { budget: null, expenses: [] };
  const sampleCount = m.expenses.filter((e) => e.sample).length;
  const mine = m.expenses.filter((e) => e.currency === cur);
  const other = m.expenses.length - mine.length;

  // 고를 수 있는 달: 이번 달 + 지출이 있는 달
  const thisMonth = ym(today());
  const months = [...new Set([thisMonth, ...mine.map((e) => ym(e.date))])].sort().reverse();
  const month = months.includes(params.get('m')) ? params.get('m') : thisMonth;
  const list = mine.filter((e) => ym(e.date) === month).sort((a, b) => b.date.localeCompare(a.date) || b.addedAt.localeCompare(a.addedAt));

  const total = list.reduce((s, e) => s + e.amount, 0);
  const budget = m.budget?.currency === cur ? m.budget.amount : null;
  const pct = budget ? Math.min(100, (total / budget) * 100) : 0;
  const left = budget != null ? budget - total : null;
  const byCat = CATS.map((c) => ({ ...c, sum: list.filter((e) => catOf(e.cat).key === c.key).reduce((s, e) => s + e.amount, 0) }));
  const showAll = params.get('all') === '1';
  const shown = showAll ? list : list.slice(0, 5);

  const row = (e) => {
    const c = catOf(e.cat);
    return `<button class="money-row" data-id="${e.id}">
      <span class="money-ico" style="color:${c.color};background:${c.bg}">${c.ico}</span>
      <span class="money-text"><b>${esc(e.title)}</b><small>${md(e.date)} · ${c.name}</small></span>
      <span class="money-amt">${money(e.amount, cur, { signed: true })}</span>
    </button>`;
  };
  const href = (o) => {
    const q = new URLSearchParams({ m: o.m ?? month, ...(o.all ? { all: '1' } : {}) });
    return `#/money?${q}`;
  };

  main.innerHTML = `
  <div class="money">
    <header class="money-head">
      <div><p class="money-eyebrow">${esc(country.name)} · ${cur}</p><h1>가계부</h1></div>
      <button class="btn primary money-add" id="money-add">＋ 지출 추가</button>
    </header>
    ${sampleCount ? `<div class="money-sample-bar"><span><b>예시 데이터예요</b> 화면이 어떻게 보이는지 보여주려고 넣은 지출 ${sampleCount}개예요. 내 지출을 적기 전에 지워 주세요.</span><button class="btn small ghost" id="money-clear-sample">예시 지우기</button></div>` : ''}

    <div class="money-grid">
      <section class="money-sum">
        <div class="money-sum-top">
          <label class="money-month">
            <select id="money-month" aria-label="달 고르기">${months.map((x) => `<option value="${x}" ${x === month ? 'selected' : ''}>${ymLabel(x)}</option>`).join('')}</select>
          </label>
          <span class="money-cur">${cur} · ${CUR_NAME[cur]}</span>
        </div>
        <p class="money-label">${month === thisMonth ? '이번 달' : ymLabel(month)} 지출</p>
        <p class="money-total">${money(total, cur)}</p>
        <div class="money-bar ${left != null && left < 0 ? 'over' : ''}"><i style="width:${pct}%"></i></div>
        <div class="money-sum-foot">
          <button class="money-budget" id="money-budget">${budget != null ? `예산 ${money(budget, cur)}` : '예산 정하기 ›'}</button>
          <b>${left == null ? '' : left >= 0 ? `${money(left, cur)} 남음` : `${money(-left, cur)} 넘었어요`}</b>
        </div>
        <span class="money-orb" aria-hidden="true"></span>
      </section>

      <section class="money-card money-cats">
        <h2>어디에 썼나요?</h2>
        <div class="money-split">${total ? byCat.filter((c) => c.sum).map((c) => `<i style="flex:${c.sum};background:${c.color}" title="${c.name}"></i>`).join('') : '<i class="none"></i>'}</div>
        <div class="money-legend">${byCat.map((c) => `<div><span><i style="background:${c.color}"></i>${c.name}</span><b>${short(c.sum, cur)}</b></div>`).join('')}</div>
      </section>
    </div>

    <div class="money-list-head">
      <h2>${showAll ? '전체 내역' : '최근 지출'}</h2>
      ${list.length > 5 ? `<a class="money-more" href="${href({ all: !showAll })}">${showAll ? '최근 5개만 ›' : `전체 내역 ${list.length}개 ›`}</a>` : ''}
    </div>
    <section class="money-card money-list">
      ${
        shown.length
          ? shown.map(row).join('')
          : `<div class="money-empty">
              <p><b>${month === thisMonth ? '이번 달' : ymLabel(month)}에 적은 지출이 없어요.</b><br><span class="muted">밥값·교통비처럼 쓴 돈을 적으면 어디에 많이 쓰는지 한눈에 보여요.</span></p>
              <div class="row gap money-empty-btns"><button class="btn primary" data-add>＋ 첫 지출 적기</button>${m.expenses.length ? '' : '<button class="btn ghost" id="money-sample">예시로 채워 보기</button>'}</div>
            </div>`
      }
    </section>
    <p class="muted small money-note">가계부는 이 기기 브라우저에만 저장돼요.${other ? ` 다른 나라 돈으로 적은 지출 ${other}개는 여기 합계에서 빠져 있어요.` : ''}</p>
  </div>`;

  // ───────── 동작 ─────────
  main.querySelector('#money-month').addEventListener('change', (e) => (location.hash = href({ m: e.target.value })));
  main.querySelector('#money-add').addEventListener('click', () => openExpense());
  main.querySelector('[data-add]')?.addEventListener('click', () => openExpense());
  main.querySelector('#money-budget').addEventListener('click', openBudget);
  main.querySelectorAll('.money-row').forEach((b) => b.addEventListener('click', () => openExpense(m.expenses.find((e) => e.id === b.dataset.id))));
  main.querySelector('#money-sample')?.addEventListener('click', () => {
    fillSample(cur);
    toast('예시 지출을 넣었어요');
    go(href({ m: thisMonth }));
  });
  main.querySelector('#money-clear-sample')?.addEventListener('click', async () => {
    if (!(await confirmBox(`예시 지출 ${sampleCount}개를 지울까요? 직접 적은 지출은 그대로 남아요.`, '예시 지우기'))) return;
    update((s) => {
      s.money.expenses = s.money.expenses.filter((e) => !e.sample);
      if (s.money.budget?.sample) s.money.budget = null;
    });
    toast('예시를 지웠어요. 이제 내 지출을 적어 보세요');
    go('#/money');
  });

  function openExpense(e) {
    const editing = !!e;
    const d = e || { date: today(), cat: 'food', title: '', amount: '' };
    const box = modal(`
      <form class="money-form">
        <h3>${editing ? '지출 고치기' : '지출 추가'}</h3>
        <label>얼마 썼나요? <span class="money-input"><em>${money(0, cur).replace(/[\d.,\s]/g, '')}</em><input name="amount" type="number" inputmode="decimal" min="0" step="${digits(cur) ? '0.01' : '1'}" value="${d.amount}" placeholder="0" required /></span></label>
        <label>어디에 썼나요? <input name="title" maxlength="30" value="${esc(d.title)}" placeholder="예: 학교 식당, 교통 정기권" required /></label>
        <div class="money-field"><span>분류</span><div class="money-cat-pick">${CATS.map((c) => `<label><input type="radio" name="cat" value="${c.key}" ${catOf(d.cat).key === c.key ? 'checked' : ''} /><span><i style="color:${c.color};background:${c.bg}">${c.ico}</i>${c.name}</span></label>`).join('')}</div></div>
        <label>날짜 <input name="date" type="date" value="${d.date}" max="${addMonths(today(), 12)}" required /></label>
        <div class="row gap end money-form-foot">
          ${editing ? '<button type="button" class="btn ghost money-del" data-del>지우기</button>' : ''}
          <button type="button" class="btn ghost" data-close>취소</button>
          <button class="btn primary">${editing ? '저장' : '추가'}</button>
        </div>
      </form>`);
    const form = box.el.querySelector('form');
    form.addEventListener('submit', (ev) => {
      ev.preventDefault();
      const f = new FormData(form);
      const amount = Math.round(Number(f.get('amount')) * 100) / 100;
      if (!(amount > 0)) return toast('금액을 0보다 크게 적어 주세요');
      const rec = { title: String(f.get('title')).trim(), cat: f.get('cat'), date: f.get('date'), amount };
      update((s) => {
        s.money ||= { budget: null, expenses: [] };
        if (editing) Object.assign(s.money.expenses.find((x) => x.id === e.id), rec, { sample: false });
        else s.money.expenses.push({ id: uid(), currency: cur, addedAt: new Date().toISOString(), ...rec });
      });
      if (!editing) track('expense_add', { cat: rec.cat });
      box.close();
      toast(editing ? '고쳤어요' : `${money(amount, cur)} 적었어요`);
      go(href({ m: ym(rec.date), all: showAll }));
    });
    box.el.querySelector('[data-del]')?.addEventListener('click', async () => {
      box.close();
      if (!(await confirmBox(`'${e.title}' ${money(e.amount, cur)} 지출을 지울까요?`, '지우기'))) return;
      update((s) => (s.money.expenses = s.money.expenses.filter((x) => x.id !== e.id)));
      toast('지웠어요');
      refresh();
    });
  }

  function openBudget() {
    const box = modal(`
      <form class="money-form">
        <h3>한 달 예산</h3>
        <p class="muted small">한 달에 쓰려는 돈을 정하면 얼마 남았는지 알려드려요. 비워 두면 예산 없이 지출만 보여요.</p>
        <label>예산 (${cur}) <span class="money-input"><em>${money(0, cur).replace(/[\d.,\s]/g, '')}</em><input name="budget" type="number" inputmode="decimal" min="0" step="${digits(cur) ? '0.01' : '1'}" value="${budget ?? ''}" placeholder="예: ${money(630 * SCALE[cur], cur).replace(/[^\d.,]/g, '')}" /></span></label>
        <div class="row gap end money-form-foot"><button type="button" class="btn ghost" data-close>취소</button><button class="btn primary">저장</button></div>
      </form>`);
    box.el.querySelector('form').addEventListener('submit', (ev) => {
      ev.preventDefault();
      const v = Number(new FormData(ev.target).get('budget'));
      update((s) => {
        s.money ||= { budget: null, expenses: [] };
        s.money.budget = v > 0 ? { amount: Math.round(v * 100) / 100, currency: cur } : null;
      });
      box.close();
      toast(v > 0 ? `예산을 ${money(v, cur)}로 정했어요` : '예산을 지웠어요');
      refresh();
    });
  }
}
