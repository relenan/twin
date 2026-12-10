// 이 기기에만 저장하는 데이터.
// - 계획(프로필·체크 상태·내 날짜·메모·직접 추가한 서류): localStorage
// - 보관함 파일(여권 사본 등): IndexedDB. 서버로 보내지 않아요.
import { uid } from './util.js';

// 계정마다 따로 저장해요: 로그인 전(손님)은 'twin.v1', 로그인하면 'twin.v1:<계정 id>'.
// 같은 기기를 여러 사람이 써도 다른 사람의 서류·보관함이 보이지 않아요.
const GUEST_KEY = 'twin.v1';
const GUEST_DB = 'twin-vault';
let KEY = GUEST_KEY;
let DB_NAME = GUEST_DB;
let account = null;

const blank = () => ({
  profile: null, // { country, host_school, departure_on, arrival_on, return_on, home_school, nickname }
  done: {}, // itemId -> 완료한 시각(ISO)
  due: {}, // itemId -> 사용자가 바꾼 날짜
  notes: {}, // itemId -> 메모
  custom: [], // 직접 추가한 서류
  hidden: [], // 숨긴 기본 서류 id
  money: { budget: null, expenses: [] }, // 가계부: budget { amount, currency }, expenses [{ id, date, title, cat, amount, currency, addedAt }]
  createdAt: null,
  lab: { anonId: uid(), events: [], trials: [], visitDays: [] },
});

let state = load();
const listeners = new Set();

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return blank();
    const parsed = JSON.parse(raw);
    const base = blank();
    return { ...base, ...parsed, lab: { ...base.lab, ...(parsed.lab || {}) } };
  } catch {
    return blank();
  }
}

function persist() {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch (e) {
    console.warn('저장 실패', e);
  }
}

export const getState = () => state;
export function update(fn) {
  fn(state);
  persist();
  listeners.forEach((l) => l(state));
}
export const subscribe = (fn) => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};
export function resetAll() {
  const anonId = state.lab.anonId;
  state = blank();
  state.lab.anonId = anonId;
  persist();
  listeners.forEach((l) => l(state));
}
export function exportJSON() {
  return JSON.stringify({ app: 'twin', version: 1, exportedAt: new Date().toISOString(), state }, null, 2);
}
export function importJSON(text) {
  const data = JSON.parse(text);
  if (data.app !== 'twin' || !data.state?.profile) throw new Error('twin 백업 파일이 아니에요');
  state = { ...blank(), ...data.state };
  persist();
  listeners.forEach((l) => l(state));
}

// ───────── 계정 바꾸기 ─────────
export const currentAccount = () => account;
// 회원 탈퇴할 때: 이 기기에 남은 그 계정의 계획과 보관함 파일을 지워요.
export async function deleteAccountData(userId) {
  if (!userId) return;
  localStorage.removeItem(`${GUEST_KEY}:${userId}`);
  if (account === userId) closeDb();
  await new Promise((res) => {
    const r = indexedDB.deleteDatabase(`${GUEST_DB}:${userId}`);
    r.onsuccess = r.onerror = r.onblocked = () => res();
  });
}
// 로그인하면 그 계정의 저장 공간으로 옮겨요. 이 기기에서 처음 로그인한 계정이면,
// 로그인 전에 만든 계획(나라·학교·출국일)과 보관함 파일을 그 계정으로 옮기고 손님 공간은 비워요.
export async function useAccount(userId) {
  const id = userId || null;
  if (id === account) return false;
  account = id;
  KEY = id ? `${GUEST_KEY}:${id}` : GUEST_KEY;
  DB_NAME = id ? `${GUEST_DB}:${id}` : GUEST_DB;
  closeDb();
  if (id) {
    const guestRaw = localStorage.getItem(GUEST_KEY);
    const guest = guestRaw ? safeParse(guestRaw) : null;
    if (!localStorage.getItem(KEY) && guest?.profile) {
      localStorage.setItem(KEY, guestRaw);
      await moveGuestFiles().catch((e) => console.warn('보관함 옮기기 실패', e));
    }
    if (guestRaw) {
      // 손님 공간 비우기(무작위 사용 기록 번호만 남겨요)
      localStorage.setItem(GUEST_KEY, JSON.stringify({ lab: { ...blank().lab, anonId: guest?.lab?.anonId || uid() } }));
    }
  }
  state = load();
  listeners.forEach((l) => l(state));
  return true;
}
const safeParse = (t) => {
  try {
    return JSON.parse(t);
  } catch {
    return null;
  }
};
async function moveGuestFiles() {
  const guestDb = await openDb(GUEST_DB);
  const files = await new Promise((res, rej) => {
    const r = guestDb.transaction('files').objectStore('files').getAll();
    r.onsuccess = () => res(r.result || []);
    r.onerror = () => rej(r.error);
  });
  if (files.length) {
    const d = await db();
    const existing = await new Promise((res) => {
      const r = d.transaction('files').objectStore('files').count();
      r.onsuccess = () => res(r.result);
      r.onerror = () => res(0);
    });
    if (!existing) await tx('readwrite', (s) => files.forEach((f) => s.put(f)));
    await new Promise((res, rej) => {
      const t = guestDb.transaction('files', 'readwrite');
      t.objectStore('files').clear();
      t.oncomplete = res;
      t.onerror = () => rej(t.error);
    });
  }
  guestDb.close();
}

// ───────── 보관함 (IndexedDB) ─────────
let dbPromise;
function openDb(name) {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(name, 1);
    req.onupgradeneeded = () => req.result.createObjectStore('files', { keyPath: 'id' });
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}
function closeDb() {
  dbPromise?.then((d) => d.close()).catch(() => {});
  dbPromise = null;
}
function db() {
  if (!dbPromise) {
    dbPromise = new Promise((resolve, reject) => {
      const req = indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = () => req.result.createObjectStore('files', { keyPath: 'id' });
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }
  return dbPromise;
}
async function tx(mode, fn) {
  const d = await db();
  return new Promise((resolve, reject) => {
    const t = d.transaction('files', mode);
    const store = t.objectStore('files');
    const out = fn(store);
    t.oncomplete = () => resolve(out?.result ?? out);
    t.onerror = () => reject(t.error);
  });
}

export const vault = {
  async list() {
    const all = await tx('readonly', (s) => s.getAll());
    return (all || []).sort((a, b) => b.addedAt.localeCompare(a.addedAt));
  },
  async add(file) {
    const rec = { id: uid(), name: file.name, type: file.type, size: file.size, addedAt: new Date().toISOString(), blob: file, itemId: null, expires: null };
    await tx('readwrite', (s) => s.put(rec));
    return rec;
  },
  async save(rec) {
    await tx('readwrite', (s) => s.put(rec));
  },
  async remove(id) {
    await tx('readwrite', (s) => s.delete(id));
  },
  async clear() {
    await tx('readwrite', (s) => s.clear());
  },
};
