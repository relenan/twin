// Social: 같은 학교 선배에게 묻기, 후기 쓰면 +100P.
import { social, BOARDS, STATUS } from '../social.js';
import { ALL_ITEMS, countryOf } from '../data/countries.js';
import { update } from '../store.js';
import { esc, ago, schoolKey, toast, modal, confirmBox } from '../util.js';
import { shortSchool } from '../shared.js';
import { track } from '../track.js';

export async function renderSocial(main, { state, plan, params, go }) {
  await social.init();
  const school = state.profile.host_school;
  const key = schoolKey(school);
  if (social.mode === 'local') social.seed(school);
  const board = BOARDS[params.get('board')] ? params.get('board') : 'school';
  const me = social.me();
  const tag = params.get('tag');
  const itemTitle = (id) => plan.items.find((i) => i.id === id)?.title || ALL_ITEMS.get(id)?.title;
  const country = countryOf(state.profile.country);
  const boardName = (k) => (k === 'country' ? `<span>${esc(country.name)} 교환 게시판</span>` : BOARDS[k].name);

  main.innerHTML = `
  ${social.mode === 'local' ? '<p class="demo-note">지금은 <b>이 기기 데모 모드</b>예요. Supabase를 연결하기 전이라 글은 이 브라우저에만 저장되고, <b>예시</b> 표시 글은 화면 확인용이에요.</p>' : ''}
  <div class="boards">
    ${Object.entries(BOARDS).map(([k, b]) => `<a class="board-card ${k === board ? 'active' : ''}" href="#/social?board=${k}">
      <span class="board-ico">${b.icon}</span>
      <b>${k === 'school' ? esc(shortSchool(school) || '우리 파견교') : boardName(k)}</b>
      <small class="muted">${b.desc}</small></a>`).join('')}
  </div>
  <div class="social-layout">
    <section>
      <div class="card-head"><h3>${board === 'school' ? esc(shortSchool(school) || '우리 파견교') + ' 게시판' : boardName(board).replace(' +100P', '')}</h3><span class="muted small" id="post-count"></span></div>
      <div class="post-list" id="post-list"><p class="muted pad">불러오는 중…</p></div>
    </section>
    <aside class="card composer" id="composer">${composerHTML(me, board, tag, plan, itemTitle, country)}</aside>
  </div>`;

  // 목록
  const listEl = main.querySelector('#post-list');
  try {
    const posts = await social.listPosts({ board, schoolKey: key, country: country.code });
    main.querySelector('#post-count').textContent = posts.length ? `${posts.length}개` : '';
    listEl.innerHTML = posts.length
      ? posts.map((p) => postCard(p, itemTitle)).join('')
      : `<div class="empty card">${board === 'school' && !key ? '파견 학교를 넣으면 같은 학교 게시판이 열려요. <a href="#/settings">설정에서 넣기 ›</a>' : board === 'school' ? '아직 같은 학교 글이 없어요. 첫 글을 남기면 같은 학교 파견생과 선배가 볼 수 있어요.' : '아직 글이 없어요. 첫 글을 남겨 주세요.'}</div>`;
    listEl.querySelectorAll('[data-post]').forEach((el) => el.addEventListener('click', () => openPost(el.dataset.post, { me, itemTitle, go })));
  } catch (e) {
    listEl.innerHTML = `<div class="empty card">글을 불러오지 못했어요.<br><small>${esc(e.message)}</small></div>`;
  }

  bindComposer(main, { me, board, state, go });
  if (params.get('write') === '1') main.querySelector('#composer input, #composer textarea')?.focus();
  if (params.get('post')) openPost(params.get('post'), { me, itemTitle, go });
}

function postCard(p, itemTitle) {
  const a = p.author || {};
  return `<button class="post card" data-post="${p.id}">
    <span class="avatar sm ${a.status === 'returned' ? 'senior' : ''}">${esc((a.nickname || '?').slice(0, 1))}</span>
    <span class="post-main">
      <b>${esc(p.title)}</b>
      <span class="post-body">${esc(p.body)}</span>
      <small class="muted">${esc(a.nickname || '알 수 없음')}${a.status === 'returned' ? ' <span class="tag senior">선배</span>' : ''} · ${ago(p.created_at)} · 답변 ${p.comment_count ?? 0}
        ${p.item_tag && itemTitle(p.item_tag) ? ` · <span class="tag linked">${esc(itemTitle(p.item_tag))}</span>` : ''}
        ${p.sample ? ' · <span class="tag">예시</span>' : ''}</small>
    </span>
  </button>`;
}

function composerHTML(me, board, tag, plan, itemTitle, country) {
  if (!me) {
    if (social.mode === 'local') {
      return `<div class="row gap center-y"><span class="sum-ico">💬</span><div><b>글쓰기</b><small class="muted block">닉네임만 정하면 바로 써 볼 수 있어요</small></div></div>
      <form class="form" id="join-form">
        <label>닉네임<input name="nickname" required maxlength="20" placeholder="예: 나폴리가는나연" /></label>
        <label>지금 나는<select name="status">${Object.entries(STATUS).map(([k, v]) => `<option value="${k}">${v}</option>`).join('')}</select></label>
        <button class="btn primary block">이 기기에서 시작</button>
      </form>`;
    }
    return `<div class="row gap center-y"><span class="sum-ico">💬</span><div><b>로그인하고 선배에게 묻기</b><small class="muted block">글을 읽는 건 누구나, 쓰려면 가입이 필요해요</small></div></div>
      <div class="seg" role="tablist"><button class="active" data-auth="signup">회원가입</button><button data-auth="login">로그인</button></div>
      <form class="form" id="auth-form" data-mode="signup">
        <label>이메일<input name="email" type="email" required autocomplete="email" /></label>
        <label>비밀번호<input name="password" type="password" required minlength="6" autocomplete="new-password" /></label>
        <label class="signup-only">닉네임<input name="nickname" maxlength="20" placeholder="예: 나폴리가는나연" /></label>
        <label class="signup-only">지금 나는<select name="status">${Object.entries(STATUS).map(([k, v]) => `<option value="${k}">${v}</option>`).join('')}</select></label>
        <p class="muted small signup-only">가입하면 나라·파견 학교·출국일이 함께 저장돼 같은 학교 선배를 찾는 데 쓰여요. 서류 파일은 저장하지 않아요.</p>
        <button class="btn primary block" id="auth-submit">가입하기</button>
      </form>`;
  }
  const opts = plan.items.map((i) => `<option value="${i.id}" ${tag === i.id ? 'selected' : ''}>${esc(i.title)}</option>`).join('');
  const note = {
    school: '같은 학교 파견생과 다녀온 선배가 볼 수 있어요.',
    country: `${esc(country.name)}(으)로 가는 모든 사람이 볼 수 있어요.`,
    question: '파일럿 기간에는 운영자가 같은 학교 선배를 직접 연결해 드려요.',
    review: '후기를 쓰면 100P가 쌓여요. 에타 강의평가처럼, 써야 쌓여요.',
  }[board];
  return `<div class="row gap center-y"><span class="sum-ico">${BOARDS[board].icon}</span><div><b>글쓰기</b><small class="muted block">${note}</small></div></div>
    <form class="form" id="post-form">
      <input name="title" required maxlength="80" placeholder="${board === 'review' ? '예: 도착 첫 주에 한 일' : '예: 잔액증명서는 카카오뱅크 영문으로 냈나요?'}" value="${tag && itemTitle(tag) && board === 'question' ? esc(itemTitle(tag)) + ' 질문이요' : ''}" aria-label="제목" />
      <textarea name="body" required maxlength="4000" rows="5" placeholder="${board === 'review' ? '언제, 어디서, 무엇을 했는지 순서대로 적어 주세요.' : '궁금한 점을 적어 주세요.'}" aria-label="내용"></textarea>
      <label class="small">관련 서류 (선택)<select name="item_tag"><option value="">없음</option>${opts}</select></label>
      <button class="btn primary block">올리기</button>
    </form>
    <div class="me-line"><span>내 포인트 <b>${me.points || 0}P</b> · ${esc(me.nickname)} <span class="tag">${STATUS[me.status] || ''}</span></span><button class="link small" id="logout">${social.mode === 'local' ? '닉네임 바꾸기' : '로그아웃'}</button></div>`;
}

function bindComposer(root, { me, board, state, go }) {
  const c = root.querySelector('#composer');
  const plan = state.profile;
  c.querySelector('#join-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const f = new FormData(e.target);
    await social.signUp({ nickname: f.get('nickname').trim(), status: f.get('status'), plan });
    track('social_join', { mode: 'local' });
    go(location.hash);
  });

  const auth = c.querySelector('#auth-form');
  if (auth) {
    c.querySelectorAll('[data-auth]').forEach((b) =>
      b.addEventListener('click', () => {
        c.querySelectorAll('[data-auth]').forEach((x) => x.classList.toggle('active', x === b));
        auth.dataset.mode = b.dataset.auth;
        c.querySelector('#auth-submit').textContent = b.dataset.auth === 'signup' ? '가입하기' : '로그인';
        auth.password.autocomplete = b.dataset.auth === 'signup' ? 'new-password' : 'current-password';
      }),
    );
    auth.addEventListener('submit', async (e) => {
      e.preventDefault();
      const f = new FormData(auth);
      const btn = c.querySelector('#auth-submit');
      btn.disabled = true;
      try {
        if (auth.dataset.mode === 'signup') {
          const nickname = f.get('nickname').trim();
          if (!nickname) throw new Error('닉네임을 적어 주세요.');
          const r = await social.signUp({ email: f.get('email').trim(), password: f.get('password'), nickname, status: f.get('status'), plan });
          track('signup', { has_school: Boolean(plan.host_school), has_departure: Boolean(plan.departure_on) });
          update((s) => (s.profile.nickname = nickname));
          if (r.needsConfirm) toast('메일함의 인증 링크를 누른 뒤 로그인해 주세요');
          else toast('가입했어요. 환영해요!');
        } else {
          await social.signIn(f.get('email').trim(), f.get('password'));
          toast('로그인했어요');
        }
        go(location.hash);
      } catch (err) {
        toast(err.message);
      } finally {
        btn.disabled = false;
      }
    });
  }

  c.querySelector('#post-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const f = new FormData(e.target);
    const btn = e.target.querySelector('button');
    btn.disabled = true;
    try {
      await social.createPost({
        board,
        country: state.profile.country || 'IT',
        host_school: state.profile.host_school || null,
        host_school_key: schoolKey(state.profile.host_school) || null,
        title: f.get('title').trim(),
        body: f.get('body').trim(),
        item_tag: f.get('item_tag') || null,
      });
      track('post_create', { board });
      toast(board === 'review' ? '후기를 올렸어요 · +100P' : '글을 올렸어요');
      go(`#/social?board=${board}`);
    } catch (err) {
      toast(err.message);
      btn.disabled = false;
    }
  });
  c.querySelector('#logout')?.addEventListener('click', async () => {
    await social.signOut();
    go(location.hash);
  });
}

async function openPost(id, { me, itemTitle, go }) {
  let data;
  try {
    data = await social.getPost(isNaN(id) ? id : Number(id));
  } catch (e) {
    return toast(e.message);
  }
  const { post: p, comments } = data;
  const a = p.author || {};
  const mine = me && p.author_id === me.id;
  const m = modal(
    `<article class="post-detail">
      <div class="row between center-y">
        <span class="muted small">${esc(BOARDS[p.board]?.name || '')}${p.sample ? ' · 예시 글' : ''}</span>
        <details class="menu"><summary aria-label="더보기">⋯</summary><div>
          ${mine ? '<button data-act="delete">글 삭제</button>' : `${me ? '<button data-act="report">신고하기</button><button data-act="block">작성자 차단</button>' : '<span class="muted small pad">로그인하면 신고할 수 있어요</span>'}`}
        </div></details>
      </div>
      <h3>${esc(p.title)}</h3>
      <p class="muted small">${esc(a.nickname || '')}${a.status === 'returned' ? ' <span class="tag senior">선배</span>' : ''}${a.host_school ? ` · ${esc(shortSchool(a.host_school))}` : ''} · ${ago(p.created_at)}</p>
      <p class="post-text">${esc(p.body)}</p>
      ${p.item_tag && itemTitle(p.item_tag) ? `<a class="tag linked" href="#/docs?item=${p.item_tag}" data-close>📄 ${esc(itemTitle(p.item_tag))}</a>` : ''}
      <h4 class="sub-head">답변 ${comments.length}</h4>
      <div class="comments">${comments.map((c) => `<div class="comment"><span class="avatar sm ${c.author?.status === 'returned' ? 'senior' : ''}">${esc((c.author?.nickname || '?').slice(0, 1))}</span><div><small class="muted">${esc(c.author?.nickname || '')}${c.author?.status === 'returned' ? ' <span class="tag senior">선배</span>' : ''} · ${ago(c.created_at)}${me && c.author_id === me.id ? ` · <button class="link small danger" data-del-comment="${c.id}">삭제</button>` : ''}</small><p>${esc(c.body)}</p></div></div>`).join('') || '<p class="muted small">아직 답변이 없어요.</p>'}</div>
      ${me ? `<form class="row gap" id="comment-form"><input name="body" required maxlength="2000" placeholder="답변 남기기" aria-label="답변" /><button class="btn primary small">등록</button></form>` : '<p class="muted small">로그인하면 답변을 남길 수 있어요.</p>'}
    </article>`,
    { wide: true },
  );
  const reopen = () => {
    m.close();
    openPost(id, { me, itemTitle, go });
  };
  m.el.querySelector('#comment-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    try {
      await social.addComment(p.id, new FormData(e.target).get('body').trim());
      track('comment_create', { board: p.board });
      reopen();
    } catch (err) {
      toast(err.message);
    }
  });
  m.el.querySelectorAll('[data-del-comment]').forEach((b) =>
    b.addEventListener('click', async () => {
      await social.deleteComment(isNaN(b.dataset.delComment) ? b.dataset.delComment : Number(b.dataset.delComment));
      reopen();
    }),
  );
  m.el.querySelectorAll('[data-act]').forEach((b) =>
    b.addEventListener('click', async () => {
      const act = b.dataset.act;
      m.close();
      try {
        if (act === 'delete' && (await confirmBox('이 글을 삭제할까요?', '삭제'))) {
          await social.deletePost(p.id);
          toast('글을 삭제했어요');
        } else if (act === 'report' && (await confirmBox('이 글을 신고할까요? 신고가 쌓이면 글이 숨겨져요.', '신고'))) {
          await social.report(p.id, 'user_report');
          toast('신고했어요. 확인 후 조치할게요');
        } else if (act === 'block' && (await confirmBox(`${a.nickname || '작성자'}님의 글과 답변을 더 이상 보지 않을까요?`, '차단'))) {
          await social.block(p.author_id);
          toast('차단했어요');
        }
        go(location.hash.replace(/&?post=[^&]*/, ''));
      } catch (err) {
        toast(err.message);
      }
    }),
  );
}
