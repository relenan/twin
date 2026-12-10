// 검증 지표 기록. 이 기기(사용자 테스트 화면)와, 연결돼 있으면 Supabase events 표에 남겨요.
// 개인정보(이름·이메일·서류 내용)는 넣지 않아요.
import { getState, update } from './store.js';
import { today, diffDays } from './util.js';
import { social } from './social.js';

export function track(name, props = {}) {
  const at = new Date().toISOString();
  update((s) => {
    s.lab.events.push({ name, props, at });
    if (s.lab.events.length > 300) s.lab.events.splice(0, s.lab.events.length - 300);
  });
  social.logEvent(getState().lab.anonId, name, props).catch(() => {});
}

// 앱을 열 때마다: 처음 연 날과 다른 날 다시 오면 return_visit(다음 날 재방문 지표).
export function trackVisit() {
  const s = getState();
  if (!s.profile) return;
  const t = today();
  if (s.lab.visitDays.includes(t)) return;
  const first = s.lab.visitDays[0];
  update((st) => st.lab.visitDays.push(t));
  if (first && diffDays(first, t) >= 1) track('return_visit', { day: diffDays(first, t) });
}

// 첫 할 일 완료까지 걸린 시간(초).
export function trackDone(itemId, from) {
  const s = getState();
  const firstDone = !s.lab.events.some((e) => e.name === 'first_task_done');
  track('task_done', { item: itemId, from });
  if (firstDone && s.createdAt) {
    track('first_task_done', { item: itemId, from, seconds: Math.round((Date.now() - new Date(s.createdAt).getTime()) / 1000) });
  }
}
