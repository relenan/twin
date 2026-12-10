// 사용자 테스트 도구 (피드백 반영).
// "이탈리아 파견 예정자가 화면을 보며 필요한 서류와 다음 할 일을 찾도록 하고, 기존 안내를 이용할 때와 무엇이 달라지는지 관찰"
// - 같은 과제를 twin 과 기존 안내(학교 공지·블로그)로 각각 해 보게 하고 걸린 시간을 기록해요.
// - 기록은 이 기기에만 남고 CSV 로 내려받을 수 있어요. 응답자 수가 적으면 전체 수요로 넓혀 해석하지 마세요.
import { getState, update } from '../store.js';
import { esc, toast, confirmBox } from '../util.js';
import { track } from '../track.js';

const TASKS = [
  { key: 'next', label: '지금 해야 할 다음 할 일 찾기' },
  { key: 'visa', label: '비자에 필요한 서류 목록과 대사관 예약 방법 찾기' },
  { key: 'permesso', label: '도착 후 체류허가 마감일 찾기' },
];
const CONDITIONS = { twin: 'twin 사용', legacy: '기존 안내(학교 공지·블로그)' };
let running = null; // { task, condition, participant, start }

export function renderLab(main, { go }) {
  const s = getState();
  const ev = s.lab.events;
  const firstDone = ev.find((e) => e.name === 'first_task_done');
  const trials = s.lab.trials;
  const avg = (cond, task) => {
    const list = trials.filter((t) => t.condition === cond && t.task === task && t.found);
    return list.length ? Math.round(list.reduce((n, t) => n + t.seconds, 0) / list.length) : null;
  };

  main.innerHTML = `
  <div class="settings">
    <section class="card">
      <h3>관찰 과제 타이머</h3>
      <p class="muted small">참가자에게 과제를 주고, twin과 기존 안내로 각각 해 보게 한 뒤 걸린 시간을 비교해요. 순서는 참가자마다 바꿔 주세요.</p>
      <form class="form" id="trial-form">
        <div class="grid3">
          <label>참가자<input name="participant" placeholder="예: P1" required maxlength="12" /></label>
          <label>조건<select name="condition">${Object.entries(CONDITIONS).map(([k, v]) => `<option value="${k}">${v}</option>`).join('')}</select></label>
          <label>과제<select name="task">${TASKS.map((t) => `<option value="${t.key}">${t.label}</option>`).join('')}</select></label>
        </div>
        <div class="row gap">${running ? '<span class="muted">진행 중이에요. 화면 아래 타이머에서 끝내세요.</span>' : '<button class="btn primary">시작</button>'}</div>
      </form>
      <p class="muted small">시작하면 화면 아래에 타이머가 떠 있어요. 참가자가 twin 화면을 돌아다니는 동안에도 계속 재요.</p>
    </section>

    <section class="card">
      <h3>평균 걸린 시간 (찾은 경우만)</h3>
      <table class="table"><thead><tr><th>과제</th><th>twin</th><th>기존 안내</th><th>기록 수</th></tr></thead><tbody>
        ${TASKS.map((t) => `<tr><td>${t.label}</td><td>${fmtSec(avg('twin', t.key))}</td><td>${fmtSec(avg('legacy', t.key))}</td><td>${trials.filter((x) => x.task === t.key).length}</td></tr>`).join('')}
      </tbody></table>
      <p class="muted small">기록 ${trials.length}건 · 참가자 ${new Set(trials.map((t) => t.participant)).size}명. 몇 명의 결과를 전체 수요로 넓혀 해석하지 않도록 주의하세요.</p>
      <div class="row gap"><button class="btn ghost" id="csv">CSV 내려받기</button>${trials.length ? '<button class="btn ghost danger" id="clear-trials">기록 지우기</button>' : ''}</div>
      ${trials.length ? `<table class="table small"><thead><tr><th>참가자</th><th>조건</th><th>과제</th><th>결과</th><th>메모</th></tr></thead><tbody>
        ${trials.slice().reverse().slice(0, 30).map((t) => `<tr><td>${esc(t.participant)}</td><td>${CONDITIONS[t.condition]}</td><td>${esc(TASKS.find((x) => x.key === t.task)?.label || t.task)}</td><td>${t.found ? fmtSec(t.seconds) : '못 찾음'}</td><td>${esc(t.note || '')}</td></tr>`).join('')}
      </tbody></table>` : ''}
    </section>

    <section class="card">
      <h3>이 기기 사용 지표</h3>
      <ul class="kv">
        <li><span>계획 만든 시각</span><b>${s.createdAt ? new Date(s.createdAt).toLocaleString('ko-KR') : '-'}</b></li>
        <li><span>첫 할 일 완료까지</span><b>${firstDone ? fmtSec(firstDone.props.seconds) : '아직 없음'}</b></li>
        <li><span>방문한 날</span><b>${s.lab.visitDays.length}일</b></li>
        <li><span>완료한 서류</span><b>${Object.keys(s.done).length}개</b></li>
      </ul>
      <p class="muted small">Supabase 를 연결하면 모든 사용자의 지표(계획 생성·가입·첫 할 일 완료·다음 날 재방문)가 events 표에 쌓이고, SQL Editor 에서 <code>select * from kpi_summary;</code> 로 볼 수 있어요.</p>
      <details><summary class="small">최근 기록 ${ev.length}개</summary><ul class="log">${ev.slice(-40).reverse().map((e) => `<li><code>${esc(e.name)}</code> <small class="muted">${new Date(e.at).toLocaleString('ko-KR')}</small></li>`).join('')}</ul></details>
    </section>
  </div>`;

  const form = main.querySelector('#trial-form');
  if (running) {
    form.participant.value = running.participant;
    form.condition.value = running.condition;
    form.task.value = running.task;
  }
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (running) return;
    const f = new FormData(form);
    running = { participant: f.get('participant').trim(), condition: f.get('condition'), task: f.get('task'), start: Date.now() };
    showFloat(go);
    go(f.get('condition') === 'twin' ? '#/home' : location.hash);
  });
  main.querySelector('#csv').addEventListener('click', () => {
    const rows = [['participant', 'condition', 'task', 'found', 'seconds', 'note', 'at'], ...trials.map((t) => [t.participant, t.condition, t.task, t.found, t.seconds, (t.note || '').replace(/[\r\n,]/g, ' '), t.at])];
    const blob = new Blob(['﻿' + rows.map((r) => r.join(',')).join('\n')], { type: 'text/csv' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `twin-test-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
  });
  main.querySelector('#clear-trials')?.addEventListener('click', async () => {
    if (!(await confirmBox('관찰 기록을 모두 지울까요?', '지우기'))) return;
    update((st) => (st.lab.trials = []));
    go(location.hash);
  });
}

// 화면 아래 떠 있는 타이머. 다른 탭으로 옮겨 다녀도 계속 보여요.
function showFloat(go) {
  document.querySelector('#lab-float')?.remove();
  const el = document.createElement('div');
  el.id = 'lab-float';
  el.innerHTML = `<span class="muted small">${esc(running.participant)} · ${CONDITIONS[running.condition]} · ${esc(TASKS.find((t) => t.key === running.task)?.label || '')}</span>
    <span class="timer" id="timer">0초</span>
    <input id="trial-note" placeholder="관찰 메모" maxlength="120" aria-label="관찰 메모" />
    <button type="button" class="btn primary small" data-finish="1">찾았어요</button>
    <button type="button" class="btn ghost small" data-finish="0">못 찾음</button>`;
  document.body.append(el);
  el.querySelectorAll('[data-finish]').forEach((b) =>
    b.addEventListener('click', () => {
      const found = b.dataset.finish === '1';
      const seconds = Math.round((Date.now() - running.start) / 1000);
      const trial = { participant: running.participant, condition: running.condition, task: running.task, found, seconds, note: el.querySelector('#trial-note').value.trim(), at: new Date().toISOString() };
      update((s) => s.lab.trials.push(trial));
      track('lab_trial', { condition: trial.condition, task: trial.task, found, seconds });
      running = null;
      el.remove();
      toast(found ? `${fmtSec(seconds)} 기록했어요` : '못 찾음으로 기록했어요');
      go('#/lab');
    }),
  );
  const tick = () => {
    if (!running || !el.isConnected) return;
    el.querySelector('#timer').textContent = fmtSec(Math.round((Date.now() - running.start) / 1000));
    setTimeout(tick, 500);
  };
  tick();
}

function fmtSec(s) {
  if (s == null) return '-';
  return s < 60 ? `${s}초` : `${Math.floor(s / 60)}분 ${s % 60}초`;
}
