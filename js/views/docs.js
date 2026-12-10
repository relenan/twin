// Docs: 체크리스트(폴더 · 서류 목록 · 오른쪽 패널)와 보관함(이 기기에만 저장).
import { FOLDERS, ALL_ITEMS } from '../data/countries.js';
import { update, vault } from '../store.js';
import { progress, status, folderOf } from '../plan.js';
import { esc, fmtMD, fmtDot, fmtSize, diffDays, today, toast, modal, confirmBox, uid, toISO } from '../util.js';
import { getVault, refreshVault } from '../shared.js';
import { trackDone, track } from '../track.js';

let objectUrls = [];
const freeUrls = () => {
  objectUrls.forEach((u) => URL.revokeObjectURL(u));
  objectUrls = [];
};
const urlFor = (blob) => {
  const u = URL.createObjectURL(blob);
  objectUrls.push(u);
  return u;
};

export async function renderDocs(main, ctx) {
  freeUrls();
  const tab = ctx.params.get('tab') === 'vault' ? 'vault' : 'list';
  const files = getVault();
  main.innerHTML = `
    <div class="tabs" role="tablist">
      <a role="tab" href="#/docs" class="${tab === 'list' ? 'active' : ''}">체크리스트</a>
      <a role="tab" href="#/docs?tab=vault" class="${tab === 'vault' ? 'active' : ''}">보관함 ${files.length}</a>
    </div>
    <div id="docs-body"></div>`;
  const body = main.querySelector('#docs-body');
  if (tab === 'vault') renderVault(body, ctx, files);
  else renderList(body, ctx, files);
}

// ─────────────────────────── 체크리스트 ───────────────────────────
function renderList(root, { state, plan, params, go }, files) {
  const folder = params.get('folder') || 'all';
  const selId = params.get('item');
  const items = plan.items.filter((i) => folder === 'all' || i.folder === folder);
  const sel = plan.items.find((i) => i.id === selId);
  const all = progress(plan.items);
  const q = (extra) => {
    const p = new URLSearchParams();
    if (folder !== 'all') p.set('folder', folder);
    Object.entries(extra).forEach(([k, v]) => (v == null ? p.delete(k) : p.set(k, v)));
    const s = p.toString();
    return `#/docs${s ? '?' + s : ''}`;
  };

  const chips = [`<a class="chip ${folder === 'all' ? 'active' : ''}" href="#/docs"><span class="folder-ico" style="--c:#8E929B"></span>전체 <b>${all.total}</b></a>`]
    .concat(
      FOLDERS.map((f) => {
        const p = progress(plan.items, f.key);
        return `<a class="chip ${folder === f.key ? 'active' : ''}" href="#/docs?folder=${f.key}"><span class="folder-ico" style="--c:${f.color}"></span>${f.name} <b>${p.done}/${p.total}</b></a>`;
      }),
    )
    .join('');

  const rows = items
    .map((i) => {
      const st = status(i);
      const f = folderOf(i.folder);
      const linked = files.filter((x) => x.itemId === i.id).length;
      return `<div class="doc-row ${i.done ? 'is-done' : ''} ${sel?.id === i.id ? 'sel' : ''}">
        <label class="check"><input type="checkbox" data-done="${i.id}" ${i.done ? 'checked' : ''} aria-label="${esc(i.title)} 완료"><span></span></label>
        <a class="doc-main" href="${q({ item: i.id })}">
          <span class="doc-ico" style="--c:${f?.color}"></span>
          <span><b>${esc(i.title)}</b>${i.desc ? `<small class="doc-desc">${esc(i.desc)}</small>` : ''}<small>${esc(f?.name || '')}${linked ? ` · 📎${linked}` : ''}${i.custom ? ' · 직접 추가' : ''}</small></span>
        </a>
        <span class="doc-date"><b>${fmtMD(i.due)}</b><small>${esc(i.dueMine ? '내 날짜' : i.hint || '권장일')}</small></span>
        <span class="doc-to">${esc(i.to || '')}</span>
        <span class="badge ${st.cls}">${st.label}</span>
      </div>`;
    })
    .join('');

  root.innerHTML = `
  <div class="chips">${chips}</div>
  <div class="docs-layout ${sel ? 'has-sel' : ''}">
    <section class="card doc-table">
      <div class="doc-row head"><span></span><span>이름</span><span>마감</span><span>제출처</span><span>상태</span></div>
      ${rows || '<p class="muted pad">이 폴더에는 서류가 없어요.</p>'}
      <div class="doc-foot">
        <button class="btn ghost small" id="add-item">+ 서류 추가</button>
        ${state.hidden.length ? `<button class="link small" id="unhide">숨긴 서류 ${state.hidden.length}개 되돌리기</button>` : ''}
        <span class="muted small">날짜는 출국일 기준 권장일이에요. 학교·대사관 공지에 맞춰 바꿔 쓰세요.</span>
      </div>
    </section>
    <aside class="card doc-panel" id="doc-panel">${sel ? panelHTML(sel, files) : emptyPanel(plan)}</aside>
  </div>`;

  // 체크
  root.querySelectorAll('[data-done]').forEach((cb) =>
    cb.addEventListener('change', () => {
      setDone(cb.dataset.done, cb.checked, 'docs_list');
      go(location.hash);
    }),
  );
  root.querySelector('#add-item').addEventListener('click', () => addItemModal(go, folder));
  root.querySelector('#unhide')?.addEventListener('click', () => {
    update((s) => (s.hidden = []));
    toast('숨긴 서류를 되돌렸어요');
    go(location.hash);
  });
  if (sel) bindPanel(root, sel, { go, q });
  if (sel && window.matchMedia('(max-width: 1000px)').matches) root.querySelector('#doc-panel').scrollIntoView({ block: 'nearest' });
}

function setDone(id, done, from) {
  update((s) => {
    if (done) s.done[id] = new Date().toISOString();
    else delete s.done[id];
  });
  if (done) {
    trackDone(id, from);
    toast('완료로 표시했어요');
  }
}

function emptyPanel(plan) {
  const next = plan.items.find((i) => !i.done);
  return `<div class="panel-empty">
    <p class="muted small">선택된 서류 없음</p>
    <h3>서류 이름을 누르면 자세한 설명이 열려요</h3>
    <p class="muted">무슨 서류인지, 어디에 내는지, 언제까지인지 한 곳에서 볼 수 있어요. 다 했으면 왼쪽 네모를 눌러 체크하세요.</p>
    <a class="btn ghost" href="#/catchup">이미 한 서류 한 번에 체크하기</a>
    ${next ? `<a class="btn primary" href="#/docs?item=${next.id}">다음 할 일: ${esc(next.title)}</a>` : ''}
  </div>`;
}

function panelHTML(i, files) {
  const st = status(i);
  const f = folderOf(i.folder);
  const linked = files.filter((x) => x.itemId === i.id);
  return `
    <div class="panel-top">
      <button class="icon-btn panel-close" data-close-panel aria-label="패널 닫기">✕</button>
      <p class="muted small">${esc(f?.name || '')} · ${esc(i.to || '')}</p>
      <h3>${esc(i.title)}</h3>
      ${i.desc ? `<p class="panel-desc"><b>이게 뭐예요?</b> ${esc(i.desc)}</p>` : ''}
      <p class="panel-due"><b>${fmtMD(i.due)}</b> <span class="badge ${st.cls}">${st.label}</span> <span class="muted small">${i.dueMine ? '내 날짜' : '권장일(출국일 기준)'}</span></p>
      ${i.hint ? `<p class="muted small">${esc(i.hint)}</p>` : ''}
    </div>
    <button class="btn ${i.done ? 'ghost' : 'primary'} block" data-toggle-done>${i.done ? '완료 취소' : '다 했어요 ✓'}</button>
    <ul class="panel-actions">
      <li><a href="#/docs?tab=vault&link=${i.id}">📎 파일 보관하기 <small class="muted">${linked.length ? `${linked.length}개 연결됨` : '이 기기에만'}</small></a></li>
      ${i.summaryData ? `<li><button data-summary>📄 블로그 요약 보기</button></li>` : ''}
      <li><a href="#/social?board=question&write=1&tag=${i.id}">💬 선배에게 묻기</a></li>
      <li><a href="#/time?date=${i.due}">📅 달력에서 보기</a></li>
      ${i.official ? `<li><a href="${esc(i.official.url)}" target="_blank" rel="noopener">🔗 공식 안내 · ${esc(i.official.name)}</a></li>` : ''}
    </ul>
    ${linked.length ? `<div class="panel-files">${linked.map((x) => `<a href="#/docs?tab=vault&open=${x.id}"><span>${esc(x.name)}</span>${x.expires ? `<span class="badge ${diffDays(today(), x.expires) < 60 ? 'over' : 'later'}">만료 ${fmtDot(x.expires)}</span>` : ''}</a>`).join('')}</div>` : ''}
    ${i.tip ? `<p class="tip"><b>TIP</b> ${esc(i.tip)}</p>` : ''}
    <label class="panel-field">내 날짜로 바꾸기
      <span class="row gap"><input type="date" value="${i.due}" data-due />${i.dueMine && !i.custom ? '<button class="link small" data-reset-due>권장일로</button>' : ''}</span>
    </label>
    <label class="panel-field">메모
      <textarea rows="3" placeholder="예: 은행 창구에서 비자용이라고 말하기" data-note>${esc(i.note)}</textarea>
    </label>
    <div class="row between">
      ${i.custom ? '<button class="link small danger" data-delete-item>이 서류 삭제</button>' : '<button class="link small muted" data-hide-item>이 서류는 필요 없어요</button>'}
    </div>`;
}

function bindPanel(root, i, { go, q }) {
  const p = root.querySelector('#doc-panel');
  p.querySelector('[data-close-panel]').addEventListener('click', () => go(q({ item: null })));
  p.querySelector('[data-toggle-done]').addEventListener('click', () => {
    setDone(i.id, !i.done, 'docs_panel');
    go(location.hash);
  });
  p.querySelector('[data-summary]')?.addEventListener('click', () => {
    track('summary_open', { item: i.id });
    summaryModal(i);
  });
  p.querySelector('[data-due]').addEventListener('change', (e) => {
    const v = e.target.value;
    if (!v) return;
    update((s) => {
      if (i.custom) {
        const c = s.custom.find((x) => x.id === i.id);
        if (c) c.due = v;
      } else if (v === i.recommended) delete s.due[i.id];
      else s.due[i.id] = v;
    });
    toast('날짜를 바꿨어요');
    go(location.hash);
  });
  p.querySelector('[data-reset-due]')?.addEventListener('click', () => {
    update((s) => delete s.due[i.id]);
    go(location.hash);
  });
  p.querySelector('[data-note]').addEventListener('change', (e) => {
    update((s) => {
      if (e.target.value.trim()) s.notes[i.id] = e.target.value;
      else delete s.notes[i.id];
    });
    toast('메모를 저장했어요');
  });
  p.querySelector('[data-hide-item]')?.addEventListener('click', async () => {
    if (!(await confirmBox(`'${i.title}'을(를) 목록에서 숨길까요? 나중에 되돌릴 수 있어요.`, '숨기기'))) return;
    update((s) => s.hidden.push(i.id));
    go(q({ item: null }));
  });
  p.querySelector('[data-delete-item]')?.addEventListener('click', async () => {
    if (!(await confirmBox(`'${i.title}'을(를) 삭제할까요?`, '삭제'))) return;
    update((s) => {
      s.custom = s.custom.filter((x) => x.id !== i.id);
      delete s.done[i.id];
      delete s.notes[i.id];
    });
    go(q({ item: null }));
  });
}

function summaryModal(i) {
  const s = i.summaryData;
  modal(`
    <div class="summary">
      <div class="row gap center-y"><span class="sum-ico">📄</span><h3>${esc(s.title)}</h3></div>
      <p class="sum-warn">${esc(s.warning)}</p>
      <ol class="sum-steps">${s.steps.map((x) => `<li>${esc(x)}</li>`).join('')}</ol>
      <div class="sum-sources">
        ${s.sources.map((src) => `<p><span class="tag ${src.type}">${src.type === 'official' ? '공식' : '후기'}</span>${src.url ? `<a href="${esc(src.url)}" target="_blank" rel="noopener">${esc(src.name)}</a>` : esc(src.name)}</p>`).join('')}
        <p class="muted small">${s.verified ? `확인일 ${fmtDot(s.verified)}` : '확인 필요 · 요약은 공식 안내로 다시 확인해 주세요'}</p>
      </div>
      <button class="btn dark block" data-close>닫기</button>
    </div>`);
}

function addItemModal(go, folder) {
  const m = modal(`
    <form class="form" id="add-form">
      <h3>서류 추가</h3>
      <p class="muted small">학교·대사관 안내에만 있는 서류를 직접 넣어요.</p>
      <label>이름<input name="title" required maxlength="60" placeholder="예: 가족관계증명서(영문)" /></label>
      <label>폴더<select name="folder">${FOLDERS.map((f) => `<option value="${f.key}" ${folder === f.key ? 'selected' : ''}>${f.name}</option>`).join('')}</select></label>
      <label>제출처<input name="to" maxlength="30" placeholder="예: 대사관" /></label>
      <label>마감일<input name="due" type="date" required value="${toISO(new Date(Date.now() + 14 * 86400000))}" /></label>
      <div class="row end gap"><button type="button" class="btn ghost" data-close>취소</button><button class="btn primary">추가</button></div>
    </form>`);
  m.el.querySelector('#add-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const f = new FormData(e.target);
    const id = 'my-' + uid().slice(0, 8);
    update((s) => s.custom.push({ id, custom: true, folder: f.get('folder'), title: f.get('title').trim(), to: f.get('to').trim(), due: f.get('due') }));
    m.close();
    toast('서류를 추가했어요');
    go(`#/docs?item=${id}`);
  });
}

// ─────────────────────────── 보관함 ───────────────────────────
function renderVault(root, { plan, params, go }, files) {
  const link = params.get('link');
  const linkItem = plan.items.find((i) => i.id === link);
  const totalSize = files.reduce((n, f) => n + f.size, 0);
  const title = (id) => plan.items.find((i) => i.id === id)?.title || ALL_ITEMS.get(id)?.title;

  root.innerHTML = `
  <label class="drop" id="drop">
    <span class="drop-ico">📁</span>
    <span class="drop-text"><b>컴퓨터·휴대폰에 흩어진 서류를 한곳에</b>
      <small>여권 사본, 입학허가서, 잔액증명서 등 사진·PDF를 끌어다 놓거나 고르세요. 휴대폰에서는 사진첩에서 바로 고를 수 있어요.${linkItem ? `<br><b class="accent">올린 파일은 '${esc(linkItem.title)}'에 연결돼요.</b>` : ''}</small></span>
    <span class="btn dark small">파일 선택</span>
    <input type="file" id="file-input" accept="image/*,application/pdf" multiple hidden />
  </label>
  <p class="safe-note">🔒 <b>이 기기에만 안전하게 보관돼요.</b> 파일을 서버로 보내지 않고 이 브라우저 안에만 저장해요. 브라우저 기록을 지우면 함께 지워지니, 원본은 따로 보관하세요. 공용 컴퓨터에서는 사용 후 삭제해 주세요.</p>
  <div class="card-head"><h3>내 보관함 <small class="muted">${files.length}개 · ${fmtSize(totalSize)}</small></h3></div>
  <div class="vault-grid">
    ${files.length ? files.map((f) => {
      const isImg = f.type.startsWith('image/');
      const exp = f.expires ? diffDays(today(), f.expires) : null;
      return `<button class="vault-card" data-open="${f.id}">
        <span class="thumb">${isImg ? `<img src="${urlFor(f.blob)}" alt="" />` : `<span class="pdf">PDF</span>`}</span>
        <b>${esc(f.name)}</b>
        <small class="muted">${fmtSize(f.size)} · ${fmtDot(f.addedAt.slice(0, 10))}</small>
        <span class="row gap wrap">
          <span class="tag ${f.itemId ? 'linked' : ''}">${esc(title(f.itemId) || '서류 연결 안 됨')}</span>
          ${exp != null ? `<span class="tag ${exp < 0 ? 'over' : exp <= 60 ? 'soon' : 'exp'}">${exp < 0 ? '만료됨' : `만료 D-${exp}`}</span>` : ''}
        </span>
      </button>`;
    }).join('') : '<p class="muted pad">아직 보관한 파일이 없어요. 여권 사본부터 올려 보세요.</p>'}
  </div>`;

  const input = root.querySelector('#file-input');
  const handle = async (list) => {
    const ok = [...list].filter((f) => f.type.startsWith('image/') || f.type === 'application/pdf');
    if (!ok.length) return toast('사진이나 PDF만 넣을 수 있어요');
    let firstRec;
    for (const file of ok) {
      const rec = await vault.add(file);
      if (link) {
        rec.itemId = link;
        await vault.save(rec);
      }
      firstRec ||= rec;
    }
    track('vault_add', { count: ok.length, linked: Boolean(link) });
    await refreshVault();
    toast(`${ok.length}개 파일을 보관함에 넣었어요`);
    history.replaceState(null, '', '#/docs?tab=vault');
    go('#/docs?tab=vault');
    fileModal(firstRec, plan, go);
  };
  input.addEventListener('change', () => handle(input.files));
  const drop = root.querySelector('#drop');
  ['dragenter', 'dragover'].forEach((ev) => drop.addEventListener(ev, (e) => (e.preventDefault(), drop.classList.add('over'))));
  ['dragleave', 'drop'].forEach((ev) => drop.addEventListener(ev, (e) => (e.preventDefault(), drop.classList.remove('over'))));
  drop.addEventListener('drop', (e) => handle(e.dataTransfer.files));
  root.querySelectorAll('[data-open]').forEach((b) => b.addEventListener('click', () => fileModal(files.find((f) => f.id === b.dataset.open), plan, go)));

  const openId = params.get('open');
  if (openId) {
    const f = files.find((x) => x.id === openId);
    if (f) fileModal(f, plan, go);
  }
}

function fileModal(rec, plan, go) {
  if (!rec) return;
  const isImg = rec.type.startsWith('image/');
  const url = URL.createObjectURL(rec.blob);
  let changed = false;
  const m = modal(
    `<div class="file-modal">
      <div class="file-preview">${isImg ? `<img src="${url}" alt="${esc(rec.name)}" />` : '<span class="pdf big">PDF</span>'}</div>
      <b>${esc(rec.name)}</b>
      <p class="muted small">${fmtSize(rec.size)} · ${new Date(rec.addedAt).toLocaleString('ko-KR')}</p>
      <label>어떤 서류인가요?
        <select data-item><option value="">연결 안 함</option>${plan.items.map((i) => `<option value="${i.id}" ${rec.itemId === i.id ? 'selected' : ''}>${esc(folderOf(i.folder)?.name || '')} · ${esc(i.title)}</option>`).join('')}</select>
      </label>
      <label>만료일 (여권·보험 등, 선택)
        <input type="date" data-exp value="${rec.expires || ''}" />
      </label>
      <div class="row between">
        <button class="btn ghost small danger" data-del>삭제</button>
        <span class="row gap"><a class="btn ghost small" href="${url}" target="_blank" rel="noopener" download="${esc(rec.name)}">열기</a><button class="btn dark small" data-close>닫기</button></span>
      </div>
    </div>`,
    {
      onClose: async () => {
        URL.revokeObjectURL(url);
        if (changed) {
          await refreshVault();
          go(location.hash.includes('open=') ? '#/docs?tab=vault' : location.hash);
        }
      },
    },
  );
  m.el.querySelector('[data-item]').addEventListener('change', async (e) => {
    rec.itemId = e.target.value || null;
    await vault.save(rec);
    changed = true;
    toast('서류와 연결했어요');
  });
  m.el.querySelector('[data-exp]').addEventListener('change', async (e) => {
    rec.expires = e.target.value || null;
    await vault.save(rec);
    changed = true;
    toast('만료일을 저장했어요');
  });
  m.el.querySelector('[data-del]').addEventListener('click', async () => {
    m.close();
    if (!(await confirmBox(`'${rec.name}'을(를) 보관함에서 지울까요? 이 기기에서 완전히 지워져요.`, '삭제'))) return;
    await vault.remove(rec.id);
    await refreshVault();
    toast('파일을 지웠어요');
    go('#/docs?tab=vault');
  });
}
