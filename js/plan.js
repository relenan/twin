// 출국일 하나로 1년 계획을 계산해요.
import { itemsFor, FOLDERS, SUMMARIES } from './data/countries.js';
import { addDays, addBusinessDays, businessDaysBetween, diffDays, today, addMonths, monthStart, fmtMD } from './util.js';

export const DEFAULT_STAY_DAYS = 150; // 귀국일 기본값: 출국 후 약 5개월(설정에서 바꿀 수 있어요)

export function dates(profile) {
  const dep = profile.departure_on;
  const arr = profile.arrival_on || addDays(dep, 1);
  const ret = profile.return_on || addDays(dep, DEFAULT_STAY_DAYS);
  const semStart = addDays(arr, 14);
  const semEnd = addDays(ret, -1);
  return { dep, arr, ret, semStart, semEnd };
}

export function buildPlan(state) {
  const d = dates(state.profile);
  const items = [...itemsFor(state.profile.country), ...state.custom]
    .filter((i) => !state.hidden.includes(i.id))
    .map((i) => {
      let rec;
      if (i.custom) rec = i.due;
      else if (i.anchor === 'arrival') rec = i.bdays ? addBusinessDays(d.arr, i.bdays) : addDays(d.arr, i.offset);
      else rec = addDays(d.dep, i.offset);
      const mine = state.due[i.id];
      return {
        ...i,
        recommended: rec,
        due: mine || rec,
        dueMine: Boolean(mine) || Boolean(i.custom),
        done: Boolean(state.done[i.id]),
        doneAt: state.done[i.id] || null,
        note: state.notes[i.id] || '',
        summaryData: i.summary ? SUMMARIES[i.summary] : null,
      };
    })
    .sort((a, b) => a.due.localeCompare(b.due) || a.title.localeCompare(b.title));
  return { ...d, items };
}

export const folderOf = (key) => FOLDERS.find((f) => f.key === key);

// 나라마다 가장 중요한 두 가지: 출국 전 예약(비자 등) / 도착 후 마감(체류허가 등)
export const bookingItem = (plan) => plan.items.find((i) => i.alert === 'booking') || null;
export const arrivalItem = (plan) => plan.items.find((i) => i.alert === 'arrival') || null;

export function progress(items, folder) {
  const list = folder ? items.filter((i) => i.folder === folder) : items;
  return { done: list.filter((i) => i.done).length, total: list.length };
}

// 오늘 할 일 하나: 아직 안 한 서류 중 마감이 가장 빠른 것(지난 것 먼저).
export const nextTask = (items) => items.find((i) => !i.done) || null;

export function status(item, t = today()) {
  if (item.done) return { label: '완료', cls: 'done' };
  const n = diffDays(t, item.due);
  if (n < 0) return { label: `${-n}일 지남`, cls: 'over' };
  if (n <= 7) return { label: n === 0 ? 'D-day' : `D-${n}`, cls: 'soon' };
  return { label: `D-${n}`, cls: 'later' };
}

// 1년 계획 막대(레인). start/end 는 날짜, dots 는 서류 마감 점.
export function lanes(plan) {
  const byFolder = (f) => plan.items.filter((i) => i.folder === f);
  const range = (list) => (list.length ? [list[0].due, list[list.length - 1].due] : null);
  const out = [];
  for (const f of FOLDERS) {
    const list = byFolder(f.key);
    const r = range(list);
    if (f.key === 'arrival') {
      out.push({ key: 'move', name: '출국·도착', color: '#1d1d1f', points: [{ date: plan.dep, label: '출국' }, ...(plan.arr !== plan.dep ? [{ date: plan.arr, label: '도착' }] : [])] });
    }
    out.push({ key: f.key, name: f.lane, color: f.color, start: r?.[0], end: r?.[1], dots: list.map((i) => ({ date: i.due, done: i.done, id: i.id, title: i.title })) });
  }
  out.push({ key: 'semester', name: '학기', color: '#F7B731', start: plan.semStart, end: plan.semEnd });
  out.push({ key: 'return', name: '귀국·후기', color: '#B9BCC4', start: plan.ret, end: addDays(plan.ret, 14), label: '귀국' });
  return out;
}

// 1년 막대에 보일 달 범위: 오늘·첫 서류 중 이른 달부터 귀국 다음 달까지(최소 12달, 최대 15달).
export function timelineMonths(plan) {
  const first = [today(), plan.items[0]?.due || plan.dep].sort()[0];
  const start = monthStart(first);
  let count = 0;
  while (addMonths(start, count) <= plan.ret && count < 15) count += 1;
  count = Math.max(12, Math.min(15, count + 1));
  return Array.from({ length: count }, (_, i) => addMonths(start, i));
}

// 묻기 전에 먼저 알려주는 알림. (출국일 기준 D-90 / D-60 / D-14, 도착 후 8근무일, 귀국 후기)
export function alerts(plan, vaultFiles = [], t = today()) {
  const out = [];
  const toDep = diffDays(t, plan.dep);
  const undone = (f) => plan.items.filter((i) => i.folder === f && !i.done);
  const overdue = plan.items.filter((i) => !i.done && i.due < t);
  if (overdue.length) out.push({ level: 'red', title: `마감이 지난 서류 ${overdue.length}개`, body: overdue.slice(0, 3).map((i) => i.title).join(', '), go: `#/docs?item=${overdue[0].id}` });

  if (toDep <= 90 && toDep > 60) out.push({ level: 'orange', title: 'D-90 · 내 서류 목록을 확정해요', body: '학교·대사관 안내를 보고 필요 없는 서류는 숨기고, 빠진 서류는 추가하세요.', go: '#/docs' });
  const book = bookingItem(plan);
  if (book && !book.done && diffDays(t, book.due) <= 30 && toDep > 14) out.push({ level: 'orange', title: `${book.short || book.title} 챙길 때예요`, body: book.tip || `${fmtMD(book.due)}까지 해 두면 여유 있어요.`, go: `#/docs?item=${book.id}` });
  const visaLeft = undone('visa');
  if (toDep <= 14 && toDep >= 0 && visaLeft.length) out.push({ level: 'red', title: `D-14 · 남은 비자·입국 서류 ${visaLeft.length}개`, body: visaLeft.slice(0, 3).map((i) => i.title).join(', '), go: '#/docs?folder=visa' });

  const arr = arrivalItem(plan);
  if (arr && !arr.done && t >= plan.arr && t <= arr.due) {
    const left = arr.bdays ? `${businessDaysBetween(t, arr.due)}근무일` : `${diffDays(t, arr.due)}일`;
    out.push({ level: 'red', title: `${arr.short || arr.title}까지 ${left}`, body: `${fmtMD(arr.due)}까지 ${arr.to || ''}에서 해야 해요.`, go: `#/docs?item=${arr.id}` });
  }
  if (diffDays(t, plan.ret) <= 7) out.push({ level: 'blue', title: '후기를 남기고 후배에게 이어 주세요', body: '후기를 쓰면 100P가 쌓여요.', go: '#/social?board=review&write=1' });

  for (const f of vaultFiles) {
    if (!f.expires) continue;
    const n = diffDays(t, f.expires);
    if (n < 0) out.push({ level: 'red', title: `만료된 서류: ${f.name}`, body: '새로 발급받았는지 확인하세요.', go: '#/docs?tab=vault' });
    else if (n <= 60) out.push({ level: 'orange', title: `${f.name} 만료 D-${n}`, body: '만료 전에 갱신이 필요한지 확인하세요.', go: '#/docs?tab=vault' });
    const item = plan.items.find((i) => i.id === f.itemId);
    if (item?.id.endsWith('-passport') && f.expires < addDays(plan.ret, 90)) {
      out.push({ level: 'red', title: '여권 유효기간이 넉넉하지 않아요', body: '귀국일 이후 3개월보다 일찍 만료돼요. 대사관 기준을 확인하세요.', go: '#/docs?tab=vault' });
    }
  }
  return out;
}
