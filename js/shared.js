// 여러 화면이 같이 쓰는 것: 보관함 목록 캐시, 학교 이름 줄이기, 공용 조각.
import { vault } from './store.js';
import { esc, fmtMD } from './util.js';
import { status, folderOf } from './plan.js';

let cache = [];
const listeners = new Set();
export const getVault = () => cache;
export const onVault = (fn) => listeners.add(fn);
export async function refreshVault() {
  try {
    cache = await vault.list();
  } catch {
    cache = [];
  }
  listeners.forEach((f) => f(cache));
  return cache;
}

export const shortSchool = (s) => (s || '').replace(/\s*\(.*\)\s*$/, '');

// 서류 한 줄(Time 의 날짜 목록, Home 등에서 같이 써요)
export function itemLine(i, { check = true } = {}) {
  const st = status(i);
  const f = folderOf(i.folder);
  return `<div class="item-line ${i.done ? 'is-done' : ''}">
    ${check ? `<label class="check"><input type="checkbox" data-done="${i.id}" ${i.done ? 'checked' : ''} aria-label="${esc(i.title)} 완료"><span></span></label>` : ''}
    <a class="item-line-main" href="#/docs?item=${i.id}">
      <b>${esc(i.title)}</b>
      <small><i class="swatch" style="background:${f?.color || '#999'}"></i>${esc(f?.name || '내 서류')} · ${fmtMD(i.due)}${i.dueMine ? ' · 내 날짜' : ''}</small>
    </a>
    <span class="badge ${st.cls}">${st.label}</span>
  </div>`;
}
