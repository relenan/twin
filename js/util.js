// 날짜·문자열·화면 공통 도구. 날짜는 모두 'YYYY-MM-DD' 문자열로 다뤄요(시간대 문제를 피하려고 정오 기준).

export const pad = (n) => String(n).padStart(2, '0');
export const toISO = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const parse = (s) => {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, m - 1, d, 12);
};
export const today = () => toISO(new Date());
export const addDays = (s, n) => {
  const d = parse(s);
  d.setDate(d.getDate() + n);
  return toISO(d);
};
export const diffDays = (from, to) => Math.round((parse(to) - parse(from)) / 86400000);
export const isWeekday = (s) => {
  const w = parse(s).getDay();
  return w !== 0 && w !== 6;
};
// 도착일 다음 날부터 근무일(토·일 제외)을 세요. 이탈리아 공휴일은 반영하지 않아요.
export const addBusinessDays = (s, n) => {
  let cur = s;
  let count = 0;
  while (count < n) {
    cur = addDays(cur, 1);
    if (isWeekday(cur)) count += 1;
  }
  return cur;
};
export const businessDaysBetween = (from, to) => {
  let cur = from;
  let count = 0;
  while (cur < to) {
    cur = addDays(cur, 1);
    if (isWeekday(cur)) count += 1;
  }
  return count;
};
export const monthStart = (s) => s.slice(0, 8) + '01';
export const addMonths = (s, n) => {
  const d = parse(monthStart(s));
  d.setMonth(d.getMonth() + n);
  return toISO(d);
};
export const daysInMonth = (s) => {
  const d = parse(monthStart(s));
  return new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
};

const WEEK = ['일', '월', '화', '수', '목', '금', '토'];
export const fmtMD = (s) => {
  const d = parse(s);
  return `${d.getMonth() + 1}월 ${d.getDate()}일`;
};
export const fmtFull = (s) => {
  const d = parse(s);
  return `${d.getFullYear()}년 ${d.getMonth() + 1}월 ${d.getDate()}일`;
};
export const fmtWeekday = (s) => WEEK[parse(s).getDay()] + '요일';
export const fmtDot = (s) => s.replaceAll('-', '.');
export const dLabel = (n) => (n === 0 ? 'D-day' : n > 0 ? `D-${n}` : `D+${-n}`);
export const ago = (iso) => {
  const sec = (Date.now() - new Date(iso).getTime()) / 1000;
  if (sec < 60) return '방금';
  if (sec < 3600) return `${Math.floor(sec / 60)}분 전`;
  if (sec < 86400) return `${Math.floor(sec / 3600)}시간 전`;
  if (sec < 86400 * 7) return `${Math.floor(sec / 86400)}일 전`;
  return fmtDot(toISO(new Date(iso)));
};
export const fmtSize = (b) => (b < 1024 ? `${b}B` : b < 1048576 ? `${Math.round(b / 1024)}KB` : `${(b / 1048576).toFixed(1)}MB`);

const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ESC[c]);
export const schoolKey = (s) => (s || '').toLowerCase().replace(/\([^)]*\)/g, '').replace(/[\s·.,-]/g, '');
export const uid = () => (crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2));

export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

let toastTimer;
export function toast(msg) {
  let el = $('#toast');
  if (!el) {
    el = document.createElement('div');
    el.id = 'toast';
    el.setAttribute('role', 'status');
    document.body.append(el);
  }
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2400);
}

// 모달: html 을 넣고, 닫히면 onClose 를 불러요. 돌려준 함수로 닫을 수 있어요.
export function modal(html, { onClose, wide = false } = {}) {
  const wrap = document.createElement('div');
  wrap.className = 'modal-wrap';
  wrap.innerHTML = `<div class="modal${wide ? ' wide' : ''}" role="dialog" aria-modal="true">${html}</div>`;
  document.body.append(wrap);
  const close = () => {
    wrap.remove();
    document.removeEventListener('keydown', onKey);
    onClose?.();
  };
  const onKey = (e) => e.key === 'Escape' && close();
  document.addEventListener('keydown', onKey);
  wrap.addEventListener('click', (e) => {
    if (e.target === wrap || e.target.closest('[data-close]')) close();
  });
  setTimeout(() => wrap.querySelector('input, textarea, select, button')?.focus(), 30);
  return { el: wrap.firstElementChild, close };
}

export function confirmBox(message, okLabel = '확인') {
  return new Promise((resolve) => {
    let ok = false;
    const m = modal(
      `<p class="confirm-msg">${esc(message)}</p>
       <div class="row end gap"><button class="btn ghost" data-close>취소</button><button class="btn primary" data-ok>${esc(okLabel)}</button></div>`,
      { onClose: () => resolve(ok) },
    );
    m.el.querySelector('[data-ok]').addEventListener('click', () => {
      ok = true;
      m.close();
    });
  });
}
