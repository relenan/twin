// Social 데이터. config.js 에 Supabase 정보가 있으면 Supabase, 없으면 이 기기 데모 모드(localStorage).
// 두 모드는 같은 함수 이름을 써서, 화면 코드는 어느 쪽인지 몰라도 돼요.
import { SUPABASE_URL, SUPABASE_ANON_KEY } from './config.js';
import { schoolKey, uid } from './util.js';

// 새 형식 키(sb_publishable_…)를 지원하는 버전
const SUPABASE_JS = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.49.4/+esm';
const configured = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);

export const BOARDS = {
  school: { name: '우리 파견교', desc: '같은 학교 파견생·선배', icon: '🎓' },
  country: { name: '나라 교환 게시판', desc: '같은 나라로 가는 사람들', icon: '🏛️' },
  question: { name: '질문 게시판', desc: '선배에게 바로 묻기', icon: '💬' },
  review: { name: '후기 게시판 +100P', desc: '쓰면 포인트, 읽으면 정보', icon: '🎁' },
};
export const STATUS = { preparing: '준비 중', abroad: '파견 중', returned: '다녀온 선배' };

const listeners = new Set();
const emit = () => listeners.forEach((l) => l());

// ─────────────────────────── Supabase ───────────────────────────
function supabaseBackend() {
  let client;
  let me = null;
  let blocked = new Set();
  // posts·profiles 사이에 관계가 여러 개(작성자, 댓글, 신고)라서 외래키 이름으로 작성자 관계를 지정해요.
  const POST_COLS = 'id, board, country, host_school, host_school_key, title, body, item_tag, created_at, author_id, author:profiles!posts_author_id_fkey(id, nickname, status, host_school), post_comments(count)';
  const COMMENT_COLS = 'id, body, created_at, author_id, author:profiles!post_comments_author_id_fkey(id, nickname, status, host_school)';
  const PROFILE_COLS = 'id, nickname, status, country, host_school, host_school_key, points';

  async function sb() {
    if (!client) {
      const { createClient } = await import(SUPABASE_JS);
      client = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
    }
    return client;
  }
  const check = ({ data, error }) => {
    if (error) throw new Error(friendly(error.message));
    return data;
  };
  async function loadMe(session) {
    if (!session) {
      me = null;
      blocked = new Set();
      return;
    }
    const c = await sb();
    const { data } = await c.from('profiles').select(PROFILE_COLS).eq('id', session.user.id).maybeSingle();
    me = data ? { ...data, email: session.user.email } : null;
    const { data: b } = await c.from('user_blocks').select('blocked_id');
    blocked = new Set((b || []).map((r) => r.blocked_id));
  }

  return {
    mode: 'supabase',
    async init() {
      const c = await sb();
      const { data } = await c.auth.getSession();
      await loadMe(data.session);
      c.auth.onAuthStateChange((_evt, session) => {
        setTimeout(async () => {
          await loadMe(session);
          emit();
        }, 0);
      });
    },
    me: () => me,
    async signUp({ email, password, nickname, status, plan }) {
      const c = await sb();
      const data = check(
        await c.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo: location.origin + location.pathname,
            data: { nickname, status, country: plan?.country || 'IT', host_school: plan?.host_school || '', host_school_key: schoolKey(plan?.host_school), departure_on: plan?.departure_on || '' },
          },
        }),
      );
      if (data.session) await loadMe(data.session);
      emit();
      return { needsConfirm: !data.session };
    },
    async signIn(email, password) {
      const c = await sb();
      const data = check(await c.auth.signInWithPassword({ email, password }));
      await loadMe(data.session);
      emit();
    },
    async signOut() {
      const c = await sb();
      await c.auth.signOut();
      me = null;
      emit();
    },
    async updateProfile(fields) {
      if (!me) return;
      const c = await sb();
      check(await c.from('profiles').update(fields).eq('id', me.id));
      me = { ...me, ...fields };
      emit();
    },
    async refreshMe() {
      const c = await sb();
      const { data } = await c.auth.getSession();
      await loadMe(data.session);
      emit();
    },
    async listPosts({ board, schoolKey: key, country }) {
      const c = await sb();
      let q = c.from('posts').select(POST_COLS).eq('board', board).order('created_at', { ascending: false }).limit(50);
      if (board === 'school') q = q.eq('host_school_key', key || '__none__');
      else q = q.eq('country', country || 'IT');
      const rows = check(await q);
      return rows.filter((p) => !blocked.has(p.author_id)).map((p) => ({ ...p, comment_count: p.post_comments?.[0]?.count ?? 0 }));
    },
    async getPost(id) {
      const c = await sb();
      const post = check(await c.from('posts').select(POST_COLS).eq('id', id).single());
      const comments = check(await c.from('post_comments').select(COMMENT_COLS).eq('post_id', id).order('created_at'));
      return { post, comments: comments.filter((x) => !blocked.has(x.author_id)) };
    },
    async createPost(p) {
      const c = await sb();
      check(await c.from('posts').insert(p));
      if (p.board === 'review') await this.refreshMe();
    },
    async addComment(postId, body) {
      const c = await sb();
      check(await c.from('post_comments').insert({ post_id: postId, body }));
    },
    async deletePost(id) {
      const c = await sb();
      check(await c.from('posts').delete().eq('id', id));
      await this.refreshMe();
    },
    async deleteComment(id) {
      const c = await sb();
      check(await c.from('post_comments').delete().eq('id', id));
    },
    async report(postId, reason) {
      const c = await sb();
      const { error } = await c.from('post_reports').insert({ post_id: postId, reason });
      if (error && !/duplicate|unique/i.test(error.message)) throw new Error(friendly(error.message));
    },
    async block(authorId) {
      const c = await sb();
      check(await c.from('user_blocks').insert({ blocked_id: authorId }));
      blocked.add(authorId);
    },
    async logEvent(anonId, name, props) {
      const c = await sb();
      const { data } = await c.auth.getSession();
      await c.from('events').insert({ anon_id: anonId, user_id: data.session?.user.id ?? null, name, props });
    },
  };
}

function friendly(msg) {
  if (/Invalid login credentials/i.test(msg)) return '이메일 또는 비밀번호가 맞지 않아요.';
  if (/Email not confirmed/i.test(msg)) return '메일함에서 인증 링크를 먼저 눌러 주세요.';
  if (/already registered/i.test(msg)) return '이미 가입된 이메일이에요. 로그인해 주세요.';
  if (/Password should be/i.test(msg)) return '비밀번호는 6자 이상이어야 해요.';
  if (/rate limit/i.test(msg)) return '잠시 뒤에 다시 시도해 주세요.';
  return msg;
}

// ─────────────────────────── 이 기기 데모 모드 ───────────────────────────
function localBackend() {
  const KEY = 'twin.social.v1';
  let db = read();

  function read() {
    try {
      return JSON.parse(localStorage.getItem(KEY)) || { me: null, posts: [], comments: [], blocked: [], seeded: false };
    } catch {
      return { me: null, posts: [], comments: [], blocked: [], seeded: false };
    }
  }
  const write = () => localStorage.setItem(KEY, JSON.stringify(db));
  const author = (a) => ({ id: a.id, nickname: a.nickname, status: a.status, host_school: a.host_school });
  const OPS = { id: 'sample-ops', nickname: 'twin 운영자', status: 'returned', host_school: '' };
  const SENIOR = { id: 'sample-senior', nickname: '박선배', status: 'returned', host_school: '' };

  function seed(hostSchool) {
    if (db.seeded) return;
    const now = Date.now();
    const at = (h) => new Date(now - h * 3600e3).toISOString();
    const key = schoolKey(hostSchool);
    const S = { ...SENIOR, host_school: hostSchool };
    db.posts.push(
      { id: 's1', sample: true, board: 'question', country: 'IT', title: '소조르노 키트 어디서 받나요?', body: '도착하면 8근무일 안에 신청해야 한다는데, 키트를 어디서 받는지 모르겠어요.', item_tag: 'ar-permesso', created_at: at(5), author: OPS, author_id: OPS.id },
      { id: 's2', sample: true, board: 'question', country: 'IT', title: '잔액증명서 "즉시 출금 가능" 문구, 은행에 뭐라고 말하나요?', body: '비자용 영문 잔액증명서를 떼려는데 창구에서 어떻게 요청해야 할지 궁금해요.', item_tag: 'vi-bank', created_at: at(30), author: OPS, author_id: OPS.id },
      { id: 's3', sample: true, board: 'country', country: 'IT', title: 'Prenot@mi 예약 열리는 날 공유해요', body: '예약 오픈 공지를 보면 여기에 같이 올려 주세요. 두 달치가 한 번에 열려서 금방 마감돼요.', item_tag: 'vi-prenotami', created_at: at(50), author: OPS, author_id: OPS.id },
      { id: 's4', sample: true, board: 'review', country: 'IT', title: '도착 첫 주에 한 일 순서', body: '1) 파견교 국제처 방문 2) 세금번호 3) 우체국 체류허가 접수 4) 유심·계좌. 체류허가 영수증은 신분증처럼 들고 다녔어요.', item_tag: 'ar-permesso', created_at: at(80), author: S, author_id: S.id },
    );
    if (key) db.posts.push({ id: 's5', sample: true, board: 'school', country: 'IT', host_school: hostSchool, host_school_key: key, title: '이번 학기 같이 가는 사람 있나요?', body: '출국 전에 단톡방 만들어서 숙소·수강신청 정보 나눠요.', created_at: at(10), author: S, author_id: S.id });
    db.comments.push(
      { id: 'c1', post_id: 's1', body: 'Sportello Amico 표시가 있는 우체국에서 받을 수 있어요. 학교 국제처에서 같이 가 주는 경우도 있어요.', created_at: at(4), author: S, author_id: S.id },
      { id: 'c2', post_id: 's2', body: '"비자 신청용 영문 잔액증명서"라고 말하고, 대사관 기준 문구가 들어가는지 확인해 달라고 했어요.', created_at: at(20), author: S, author_id: S.id },
    );
    db.seeded = true;
    write();
  }

  return {
    mode: 'local',
    async init() {},
    seed,
    me: () => db.me,
    async signUp({ nickname, status, plan }) {
      db.me = { id: 'me-' + uid().slice(0, 8), nickname, status, country: plan?.country || 'IT', host_school: plan?.host_school || '', host_school_key: schoolKey(plan?.host_school), points: 0 };
      write();
      emit();
      return { needsConfirm: false };
    },
    async signIn() {
      throw new Error('데모 모드에서는 닉네임만 정하면 돼요.');
    },
    async signOut() {
      db.me = null;
      write();
      emit();
    },
    async updateProfile(fields) {
      if (!db.me) return;
      Object.assign(db.me, fields);
      write();
      emit();
    },
    async refreshMe() {},
    async listPosts({ board, schoolKey: key, country }) {
      return db.posts
        .filter((p) => p.board === board && (board === 'school' ? p.host_school_key === key : (p.country || 'IT') === (country || 'IT')) && !db.blocked.includes(p.author_id))
        .sort((a, b) => b.created_at.localeCompare(a.created_at))
        .map((p) => ({ ...p, comment_count: db.comments.filter((c) => c.post_id === p.id).length }));
    },
    async getPost(id) {
      const post = db.posts.find((p) => p.id === id);
      if (!post) throw new Error('글을 찾을 수 없어요.');
      return { post, comments: db.comments.filter((c) => c.post_id === id && !db.blocked.includes(c.author_id)) };
    },
    async createPost(p) {
      if (!db.me) throw new Error('먼저 닉네임을 정해 주세요.');
      db.posts.push({ ...p, id: 'p' + uid().slice(0, 8), created_at: new Date().toISOString(), author: author(db.me), author_id: db.me.id });
      if (p.board === 'review') db.me.points += 100;
      write();
      emit();
    },
    async addComment(postId, body) {
      if (!db.me) throw new Error('먼저 닉네임을 정해 주세요.');
      db.comments.push({ id: 'c' + uid().slice(0, 8), post_id: postId, body, created_at: new Date().toISOString(), author: author(db.me), author_id: db.me.id });
      write();
    },
    async deletePost(id) {
      const p = db.posts.find((x) => x.id === id);
      db.posts = db.posts.filter((x) => x.id !== id);
      db.comments = db.comments.filter((c) => c.post_id !== id);
      if (p?.board === 'review' && db.me) db.me.points = Math.max(0, db.me.points - 100);
      write();
      emit();
    },
    async deleteComment(id) {
      db.comments = db.comments.filter((c) => c.id !== id);
      write();
    },
    async report() {},
    async block(authorId) {
      if (!db.blocked.includes(authorId)) db.blocked.push(authorId);
      write();
    },
    async logEvent() {},
  };
}

const backend = configured ? supabaseBackend() : localBackend();
let ready;

export const social = {
  get mode() {
    return backend.mode;
  },
  init: () => (ready ||= backend.init().catch((e) => console.warn('Supabase 연결 실패', e))),
  onChange: (fn) => {
    listeners.add(fn);
    return () => listeners.delete(fn);
  },
  me: () => backend.me(),
  seed: (school) => backend.seed?.(school),
  signUp: (a) => backend.signUp(a),
  signIn: (e, p) => backend.signIn(e, p),
  signOut: () => backend.signOut(),
  updateProfile: (f) => backend.updateProfile(f),
  listPosts: (a) => backend.listPosts(a),
  getPost: (id) => backend.getPost(id),
  createPost: (p) => backend.createPost(p),
  addComment: (id, b) => backend.addComment(id, b),
  deletePost: (id) => backend.deletePost(id),
  deleteComment: (id) => backend.deleteComment(id),
  report: (id, r) => backend.report(id, r),
  block: (a) => backend.block(a),
  logEvent: (a, n, p) => (configured ? backend.logEvent(a, n, p) : Promise.resolve()),
};
