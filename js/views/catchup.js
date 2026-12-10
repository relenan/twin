// 이미 한 서류 정리: 늦게 시작한 사람이 지난 서류를 하나씩 누르지 않고 한 번에 체크해요.
import { FOLDERS } from '../data/countries.js';
import { update } from '../store.js';
import { esc, fmtMD, today, toast } from '../util.js';
import { track } from '../track.js';

export function renderCatchup(main, { plan, go }) {
  const t = today();
  const passed = plan.items.filter((i) => i.due < t && !i.done).length;

  const groups = FOLDERS.map((f) => {
    const list = plan.items.filter((i) => i.folder === f.key);
    if (!list.length) return '';
    return `<section class="card catch-group">
      <div class="card-head"><h3><span class="folder-ico" style="--c:${f.color}"></span> ${f.name}</h3>
        <button class="link small" data-all="${f.key}">모두 선택</button></div>
      <div class="catch-list">${list
        .map(
          (i) => `<label class="catch-item ${i.due < t && !i.done ? 'past' : ''}">
            <input type="checkbox" value="${i.id}" data-folder="${i.folder}" ${i.done ? 'checked' : ''} />
            <span class="catch-box" aria-hidden="true"></span>
            <span class="catch-text"><b>${esc(i.title)}</b>${i.desc ? `<small>${esc(i.desc)}</small>` : ''}</span>
            <span class="catch-date">${fmtMD(i.due)}${i.due < t && !i.done ? '<em>지남</em>' : ''}</span>
          </label>`,
        )
        .join('')}</div>
    </section>`;
  }).join('');

  main.innerHTML = `
  <section class="card catch-head">
    <h2>이미 한 서류를 골라 주세요</h2>
    <p class="muted">이미 냈거나 받은 서류를 체크하면, 남은 것만 '오늘 할 일'로 보여드려요.${passed ? ` 권장일이 지난 서류가 <b>${passed}개</b> 있어요. 이미 했다면 체크하세요.` : ''}</p>
    <p class="muted small">잘 모르겠으면 그냥 넘어가도 괜찮아요. 나중에 서류 화면에서 하나씩 체크할 수 있어요.</p>
  </section>
  ${groups}
  <div class="catch-foot">
    <span class="muted small" id="catch-count"></span>
    <a class="btn ghost" href="#/home">건너뛰기</a>
    <button class="btn primary" id="catch-save">저장하고 시작하기</button>
  </div>`;

  const boxes = [...main.querySelectorAll('.catch-item input')];
  const count = () => (main.querySelector('#catch-count').textContent = `${boxes.filter((b) => b.checked).length}개 선택됨`);
  boxes.forEach((b) => b.addEventListener('change', count));
  count();
  main.querySelectorAll('[data-all]').forEach((btn) =>
    btn.addEventListener('click', () => {
      const mine = boxes.filter((b) => b.dataset.folder === btn.dataset.all);
      const on = !mine.every((b) => b.checked);
      mine.forEach((b) => (b.checked = on));
      btn.textContent = on ? '모두 해제' : '모두 선택';
      count();
    }),
  );
  main.querySelector('#catch-save').addEventListener('click', () => {
    const now = new Date().toISOString();
    let added = 0;
    update((s) => {
      for (const b of boxes) {
        if (b.checked && !s.done[b.value]) {
          s.done[b.value] = now;
          added += 1;
        } else if (!b.checked && s.done[b.value]) delete s.done[b.value];
      }
    });
    track('catchup_save', { checked: boxes.filter((b) => b.checked).length });
    toast(added ? `${added}개를 완료로 표시했어요` : '저장했어요');
    go('#/home');
  });
}
