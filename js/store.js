// 이 기기에만 저장하는 데이터.
// - 계획(프로필·체크 상태·내 날짜·메모·직접 추가한 서류): localStorage
// - 보관함 파일(여권 사본 등): IndexedDB. 서버로 보내지 않아요.
import { uid } from './util.js';

const KEY = 'twin.v1';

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

// ───────── 보관함 (IndexedDB) ─────────
const DB_NAME = 'twin-vault';
let dbPromise;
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
