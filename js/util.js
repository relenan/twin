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

// 개인정보 처리 안내 (실제 저장 방식 그대로)
export function privacyModal() {
  modal(`
    <div class="summary">
      <h3>개인정보 처리 안내</h3>
      <ul class="privacy-list">
        <li><b>서류 체크·메모·일정·가계부</b> 지금 쓰는 브라우저에 내 계정으로만 저장돼요. 로그아웃하면 다른 사람이 볼 수 없어요.</li>
        <li><b>보관함 파일 (여권 사본 등)</b> 이 기기 브라우저 안에 계정별로 저장되고, 서버로 보내지 않아요.</li>
        <li><b>가입 정보</b> 아이디·비밀번호(암호화)·이름·휴대폰 번호·소속 학교·학번·나라·파견 학교·출국일을 저장해요. 이름·휴대폰·학교·학번·출국일은 본인만 볼 수 있고, 다른 사람에게는 아이디(닉네임)·상태·나라·파견 학교·포인트만 보여요.</li>
        <li><b>이용 기록</b> 계획 만들기·가입·첫 할 일 완료 같은 사용 기록을 무작위 번호로 남겨 서비스를 고치는 데 써요. 서류 내용과 파일은 남기지 않아요.</li>
        <li><b>지우기</b> 설정 → '처음부터 다시'는 이 기기의 계획과 보관함 파일을, '회원 탈퇴'는 계정과 가입 정보·쓴 글까지 모두 지워요.</li>
      </ul>
      <button class="btn dark block" data-close>닫기</button>
    </div>`);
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
