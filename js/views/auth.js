// 로그인 · 회원가입: 나라를 고른 다음, 앱에 들어가기 전에 거쳐요.
// 여권 사본처럼 개인정보가 담긴 서류를 다루니까, 계정마다 데이터를 나눠 저장해요.
import { getState } from '../store.js';
import { social, LOGIN_ID_RE } from '../social.js';
import { countryOf } from '../data/countries.js';
import { shortSchool } from '../shared.js';
import { esc, fmtDot, toast, modal } from '../util.js';
import { track } from '../track.js';

const PHONE_RE = /^01[0-9]-\d{3,4}-\d{4}$/;
const STUDENT_RE = /^[0-9A-Za-z-]{4,20}$/;

export function renderAuth(root, { params, onAuthed }) {
  const mode = params.get('mode') === 'login' ? 'login' : 'signup';
  const p = getState().profile;
  const country = p ? countryOf(p.country) : null;

  const planChip = p
    ? `<div class="auth-plan"><span><b>${esc(country.name)}</b>${p.host_school ? ` · ${esc(shortSchool(p.host_school))}` : ''} · 출국 ${fmtDot(p.departure_on)}</span><a href="#/start?edit">바꾸기</a></div>`
    : '';
  const steps = `<p class="auth-steps"><span>1. 나라 고르기</span> › <b>2. ${mode === 'login' ? '로그인' : '회원가입'}</b> › <span>3. 시작</span></p>`;

  root.innerHTML = `
  <div class="auth">
    <header class="auth-top"><a class="logo" href="#/start${p ? '?edit' : ''}">twin</a></header>
    <main class="auth-main">
      ${
        mode === 'login'
          ? `<h1>로그인</h1>
             <p class="auth-lead">아이디와 비밀번호로 로그인해요. 내 서류와 보관함은 계정마다 따로 저장돼요.</p>
             ${p ? steps : ''}
             ${planChip}
             <form class="auth-form" id="login-form" novalidate>
               <div class="af"><label for="li-id">아이디</label><input id="li-id" name="login_id" autocomplete="username" autocapitalize="none" spellcheck="false" required /></div>
               <div class="af"><label for="li-pw">비밀번호</label><input id="li-pw" name="password" type="password" autocomplete="current-password" required /></div>
               <button class="btn primary auth-submit">로그인</button>
             </form>
             <p class="auth-switch">아직 계정이 없나요? <a href="#/auth?mode=signup">회원가입</a></p>`
          : `<h1>회원가입</h1>
             <p class="auth-lead">여권 사본처럼 개인정보가 담긴 서류를 다루니까, 내 계정으로만 볼 수 있게 가입해 주세요.</p>
             ${steps}
             ${planChip}
             <form class="auth-form" id="signup-form" novalidate>
               <div class="af">
                 <label for="su-id">아이디 <i>*</i></label>
                 <div class="af-row"><input id="su-id" name="login_id" autocomplete="username" autocapitalize="none" spellcheck="false" maxlength="20" required /><button type="button" class="btn ghost" id="id-check">중복 확인</button></div>
                 <small class="af-hint" id="id-hint">영문 소문자로 시작하는 4~20자 (영문 소문자, 숫자, _)</small>
               </div>
               <div class="af">
                 <label for="su-pw">비밀번호 <i>*</i></label>
                 <input id="su-pw" name="password" type="password" autocomplete="new-password" maxlength="72" required />
                 <small class="af-rules" id="pw-rules"><span data-r="len">8자 이상</span><span data-r="alpha">영문</span><span data-r="num">숫자</span></small>
               </div>
               <div class="af">
                 <label for="su-pw2">비밀번호 확인 <i>*</i></label>
                 <input id="su-pw2" name="password2" type="password" autocomplete="new-password" maxlength="72" required />
                 <small class="af-hint" id="pw2-hint"></small>
               </div>
               <div class="af">
                 <label for="su-name">이름 <i>*</i></label>
                 <input id="su-name" name="real_name" autocomplete="name" maxlength="30" placeholder="홍길동" required />
                 <small class="af-hint">본인만 볼 수 있어요. 커뮤니티에는 아이디가 닉네임으로 보여요.</small>
               </div>
               <div class="af">
                 <label for="su-phone">휴대폰 번호 <i>*</i></label>
                 <input id="su-phone" name="phone" type="tel" inputmode="numeric" autocomplete="tel" maxlength="13" placeholder="010-0000-0000" required />
                 <small class="af-hint">본인만 볼 수 있어요. 출국 전 중요한 알림에 쓰여요.</small>
               </div>
               <div class="af">
                 <label for="su-school">소속 학교 <i>*</i></label>
                 <input id="su-school" name="home_school" maxlength="60" placeholder="예: 한국대학교" value="${esc(p?.home_school || '')}" required />
               </div>
               <div class="af">
                 <label for="su-sid">학번 <i>*</i></label>
                 <input id="su-sid" name="student_id" inputmode="numeric" maxlength="20" placeholder="예: 202312345" required />
                 <small class="af-hint">같은 학교 학생인지 확인하는 데 쓰여요. 본인만 볼 수 있어요.</small>
               </div>
               <div class="af-agree">
                 <label class="af-check all"><input type="checkbox" id="agree-all" /><span></span><b>전체 동의</b></label>
                 <label class="af-check"><input type="checkbox" name="agree_terms" data-agree /><span></span>(필수) 이용약관 동의<button type="button" class="af-view" data-doc="terms">보기</button></label>
                 <label class="af-check"><input type="checkbox" name="agree_privacy" data-agree /><span></span>(필수) 개인정보 수집 · 이용 동의<button type="button" class="af-view" data-doc="privacy">보기</button></label>
               </div>
               <button class="btn primary auth-submit">✓ 가입 완료</button>
             </form>
             <p class="auth-switch">이미 계정이 있나요? <a href="#/auth?mode=login">로그인</a></p>`
      }
      ${social.mode === 'local' ? '<p class="demo-note">지금은 서버에 연결되지 않아 계정이 이 브라우저에만 만들어져요.</p>' : ''}
    </main>
  </div>`;

  root.querySelectorAll('[data-doc]').forEach((b) =>
    b.addEventListener('click', (e) => {
      e.preventDefault();
      showDoc(b.dataset.doc);
    }),
  );

  if (mode === 'login') bindLogin(root, onAuthed);
  else bindSignup(root, onAuthed);
}

function busy(btn, on, label) {
  btn.disabled = on;
  if (label) btn.textContent = label;
}

function bindLogin(root, onAuthed) {
  const form = root.querySelector('#login-form');
  const btn = form.querySelector('.auth-submit');
  form.login_id.addEventListener('input', () => (form.login_id.value = form.login_id.value.toLowerCase().replace(/\s/g, '')));
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = form.login_id.value.trim();
    const pw = form.password.value;
    if (!id || !pw) return toast('아이디와 비밀번호를 적어 주세요');
    busy(btn, true, '로그인 중…');
    try {
      await social.signIn(id, pw);
      track('login', {});
      toast('로그인했어요');
      await onAuthed('login');
    } catch (err) {
      toast(err.message);
      busy(btn, false, '로그인');
    }
  });
}

function bindSignup(root, onAuthed) {
  const form = root.querySelector('#signup-form');
  const btn = form.querySelector('.auth-submit');
  const idHint = root.querySelector('#id-hint');
  const pw2Hint = root.querySelector('#pw2-hint');
  let checkedId = null; // 중복 확인을 통과한 아이디

  const setHint = (el, text, cls = '') => {
    el.textContent = text;
    el.className = `af-hint ${cls}`;
  };

  // 아이디: 소문자로, 바꾸면 중복 확인을 다시
  form.login_id.addEventListener('input', () => {
    form.login_id.value = form.login_id.value.toLowerCase().replace(/[^a-z0-9_]/g, '');
    checkedId = null;
    setHint(idHint, '영문 소문자로 시작하는 4~20자 (영문 소문자, 숫자, _)');
  });
  const checkId = async () => {
    const id = form.login_id.value.trim();
    if (!LOGIN_ID_RE.test(id)) {
      setHint(idHint, '영문 소문자로 시작하는 4~20자로 적어 주세요 (영문 소문자, 숫자, _)', 'bad');
      return false;
    }
    try {
      const ok = await social.checkLoginId(id);
      setHint(idHint, ok ? '쓸 수 있는 아이디예요 ✓' : '이미 쓰는 아이디예요. 다른 아이디를 골라 주세요.', ok ? 'ok' : 'bad');
      checkedId = ok ? id : null;
      return ok;
    } catch (err) {
      setHint(idHint, err.message, 'bad');
      return false;
    }
  };
  root.querySelector('#id-check').addEventListener('click', checkId);

  // 비밀번호 규칙
  const rules = { len: (v) => v.length >= 8, alpha: (v) => /[A-Za-z]/.test(v), num: (v) => /\d/.test(v) };
  const pwOk = () => Object.values(rules).every((r) => r(form.password.value));
  const showPw = () => {
    root.querySelectorAll('#pw-rules [data-r]').forEach((s) => s.classList.toggle('ok', rules[s.dataset.r](form.password.value)));
    const v2 = form.password2.value;
    if (!v2) setHint(pw2Hint, '');
    else if (v2 === form.password.value) setHint(pw2Hint, '비밀번호가 같아요 ✓', 'ok');
    else setHint(pw2Hint, '비밀번호가 달라요', 'bad');
  };
  form.password.addEventListener('input', showPw);
  form.password2.addEventListener('input', showPw);

  // 휴대폰 번호: 숫자만 받아서 010-0000-0000 모양으로
  form.phone.addEventListener('input', () => {
    const d = form.phone.value.replace(/\D/g, '').slice(0, 11);
    form.phone.value = d.length < 4 ? d : d.length < 8 ? `${d.slice(0, 3)}-${d.slice(3)}` : d.length < 11 ? `${d.slice(0, 3)}-${d.slice(3, 6)}-${d.slice(6)}` : `${d.slice(0, 3)}-${d.slice(3, 7)}-${d.slice(7)}`;
  });

  // 약관 동의
  const all = root.querySelector('#agree-all');
  const each = [...root.querySelectorAll('[data-agree]')];
  all.addEventListener('change', () => each.forEach((c) => (c.checked = all.checked)));
  each.forEach((c) => c.addEventListener('change', () => (all.checked = each.every((x) => x.checked))));

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const v = (n) => form[n].value.trim();
    const fail = (msg, el) => {
      toast(msg);
      el?.focus();
    };
    if (!LOGIN_ID_RE.test(v('login_id'))) return fail('아이디를 영문 소문자로 시작하는 4~20자로 적어 주세요', form.login_id);
    if (!pwOk()) return fail('비밀번호는 8자 이상, 영문과 숫자를 섞어 주세요', form.password);
    if (form.password.value !== form.password2.value) return fail('비밀번호 확인이 달라요', form.password2);
    if (!v('real_name')) return fail('이름을 적어 주세요', form.real_name);
    if (!PHONE_RE.test(v('phone'))) return fail('휴대폰 번호를 010-0000-0000 모양으로 적어 주세요', form.phone);
    if (!v('home_school')) return fail('소속 학교를 적어 주세요', form.home_school);
    if (!STUDENT_RE.test(v('student_id'))) return fail('학번을 확인해 주세요 (숫자·영문 4~20자)', form.student_id);
    if (!each.every((c) => c.checked)) return fail('필수 약관에 동의해 주세요');

    busy(btn, true, '가입하는 중…');
    if (checkedId !== v('login_id') && !(await checkId())) {
      busy(btn, false, '✓ 가입 완료');
      return fail(idHint.textContent, form.login_id);
    }
    try {
      const plan = getState().profile;
      await social.signUp({ loginId: v('login_id'), password: form.password.value, realName: v('real_name'), phone: v('phone'), homeSchool: v('home_school'), studentId: v('student_id'), plan });
      track('signup', { has_school: Boolean(plan?.host_school), has_departure: Boolean(plan?.departure_on) });
      toast('가입했어요. 환영해요!');
      await onAuthed('signup');
    } catch (err) {
      toast(err.message);
      busy(btn, false, '✓ 가입 완료');
    }
  });
}

function showDoc(kind) {
  const docs = {
    terms: `<h3>twin 이용약관</h3>
      <ol class="doc-list">
        <li><b>서비스</b> twin 은 교환학생이 나라별 서류·일정을 정리하고, 같은 학교·나라 학생과 정보를 나누도록 돕는 서비스예요.</li>
        <li><b>안내의 성격</b> 서류 목록과 날짜는 참고용이에요. 비자·체류 규정은 바뀔 수 있으니 최종 확인은 학교·대사관 공식 안내로 해 주세요.</li>
        <li><b>계정</b> 아이디와 비밀번호는 본인만 써 주세요. 다른 사람의 정보로 가입하면 이용이 제한될 수 있어요.</li>
        <li><b>커뮤니티</b> 욕설·광고·개인정보 노출 글은 신고가 쌓이면 숨겨지고, 반복되면 이용이 제한될 수 있어요.</li>
        <li><b>내 서류</b> 서류 체크·메모·보관함 파일은 내 기기 브라우저에 계정별로 저장돼요. 기기를 바꾸거나 브라우저 데이터를 지우면 사라질 수 있으니 백업을 권해요.</li>
      </ol>`,
    privacy: `<h3>개인정보 수집 · 이용 동의</h3>
      <table class="doc-table">
        <tr><th>수집 항목</th><td>아이디, 비밀번호(암호화 저장), 이름, 휴대폰 번호, 소속 학교, 학번, 나라·파견 학교·출국일</td></tr>
        <tr><th>이용 목적</th><td>회원 확인과 로그인, 같은 학교 학생 확인, 커뮤니티 운영(부정 이용 방지), 출국 일정 안내</td></tr>
        <tr><th>보관 기간</th><td>회원 탈퇴 때까지. 탈퇴하면 바로 지워요.</td></tr>
        <tr><th>공개 범위</th><td>이름·휴대폰 번호·소속 학교·학번·출국일은 본인만 볼 수 있어요. 다른 사람에게는 아이디(닉네임)·상태·나라·파견 학교·포인트만 보여요.</td></tr>
      </table>
      <p class="muted small">동의하지 않을 수 있어요. 다만 동의하지 않으면 가입할 수 없어요. 여권 사본 같은 보관함 파일은 서버로 보내지 않아요.</p>`,
  };
  modal(`<div class="summary">${docs[kind]}<button class="btn dark block" data-close>닫기</button></div>`, { wide: true });
}
