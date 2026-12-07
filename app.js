// ================= SQL in Seven app =================
const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
};
const KEY = 'sqlinseven.v2';
const blank = () => ({ cur: COURSE[0].id, p: {}, drafts: {}, exam: { attempt: null, history: [], cert: null } });
let S = store.get(KEY, null) || blank();
if (!S.exam) S.exam = { attempt: null, history: [], cert: null };
const save = () => store.set(KEY, S);
const DAYS_N = 7;
const EXAM_ID = 'exam';
const concept = id => COURSE.find(c => c.id === id) || COURSE[0];
const quizOf = c => c.quiz.concat(QUIZ_PLUS[c.id] || []);
const P = id => (S.p[id] = S.p[id] || { log: [{ t: 'beat', i: 0 }], beat: 1, task: -1, qq: null, tries: {}, first: {}, solved: {}, done: false });
const isDone = id => !!S.p[id]?.done;
const unlocked = id => { const i = COURSE.findIndex(c => c.id === id); return i <= 0 || isDone(COURSE[i - 1].id); };
const allDone = () => COURSE.every(c => isDone(c.id));

const SCHEMA = [
  { group: 'Marketplace', tables: [
    { name: 'users', note: 'One row per user. city and acquisition_channel can be NULL.', cols: [['user_id', 'INTEGER', 1], ['name', 'TEXT'], ['city', 'TEXT'], ['signup_date', "TEXT 'YYYY-MM-DD'"], ['acquisition_channel', 'TEXT']] },
    { name: 'products', note: 'One row per product. category: sneakers, collectibles, art, streetwear.', cols: [['product_id', 'INTEGER', 1], ['name', 'TEXT'], ['category', 'TEXT'], ['brand', 'TEXT'], ['retail_price', 'REAL']] },
    { name: 'orders', note: 'One row per order. status: completed, cancelled, refunded. IDs increase over time.', cols: [['order_id', 'INTEGER', 1], ['buyer_id', '→ users.user_id'], ['order_date', "TEXT 'YYYY-MM-DD'"], ['status', 'TEXT']] },
    { name: 'order_items', note: 'One row per product within an order. Revenue = quantity × unit_price.', cols: [['order_id', '→ orders.order_id', 1], ['product_id', '→ products.product_id', 1], ['quantity', 'INTEGER'], ['unit_price', 'REAL']] },
    { name: 'events', note: 'Site activity. event_type: visit, view_product, add_to_cart, checkout, purchase.', cols: [['event_id', 'INTEGER', 1], ['user_id', '→ users.user_id'], ['event_type', 'TEXT'], ['event_time', "TEXT 'YYYY-MM-DD HH:MM:SS'"]] }
  ]},
  { group: 'Music app', tables: [
    { name: 'artists', note: 'genre: pop, indie, hip-hop, r&b, electronic, latin, k-pop.', cols: [['artist_id', 'INTEGER', 1], ['name', 'TEXT'], ['genre', 'TEXT'], ['country', 'TEXT']] },
    { name: 'tracks', note: 'One row per track.', cols: [['track_id', 'INTEGER', 1], ['artist_id', '→ artists.artist_id'], ['title', 'TEXT'], ['release_date', 'TEXT'], ['duration_sec', 'INTEGER']] },
    { name: 'listeners', note: 'plan: free or premium.', cols: [['listener_id', 'INTEGER', 1], ['username', 'TEXT'], ['plan', 'TEXT'], ['country', 'TEXT'], ['joined_date', 'TEXT']] },
    { name: 'plays', note: 'One row per play. Under 30 seconds counts as a skip.', cols: [['play_id', 'INTEGER', 1], ['listener_id', '→ listeners.listener_id'], ['track_id', '→ tracks.track_id'], ['played_at', "TEXT 'YYYY-MM-DD HH:MM:SS'"], ['seconds_played', 'INTEGER']] }
  ]}
];
const SCHEMA_TEXT = SCHEMA.flatMap(g => g.tables.map(t => `${t.name}(${t.cols.map(c => c[0] + (c[1].startsWith('→') ? ' ' + c[1] : '')).join(', ')}) -- ${t.note}`)).join('\n');

// ---------------- SQL engine ----------------
let SQLJS = null, db = null, snapshot = null, ready = false;
function buildMain() { const b = new SQLJS.Database(); buildData(b); snapshot = b.export(); b.close(); if (db) db.close(); db = new SQLJS.Database(snapshot); }
function runOn(database, sql) {
  const sets = [];
  try {
    for (const st of database.iterateStatements(sql)) {
      const cols = st.getColumnNames(); const rows = [];
      while (st.step()) rows.push(st.get());
      st.free();
      if (cols.length) sets.push({ columns: cols, values: rows });
    }
    return { sets, changes: database.getRowsModified() };
  } catch (e) { return { error: e.message, sets }; }
}
const fresh = () => new SQLJS.Database(snapshot);
const expCache = {};
function expectedFor(key, sol) { if (!expCache[key]) { const d = fresh(); expCache[key] = runOn(d, sol); d.close(); } return expCache[key]; }
const isNum = v => typeof v === 'number';
const norm = v => isNum(v) ? Math.round(v * 100) / 100 : v;
const rowKey = r => JSON.stringify(r.map(norm));
function compare(user, exp, ordered) {
  if (user.error) return { ok: false, kind: 'err', text: user.error };
  const u = user.sets[user.sets.length - 1], e = exp.sets[exp.sets.length - 1];
  if (!u) return { ok: false, kind: 'warn', text: 'Your SQL ran but returned no table. End with a SELECT.' };
  if (u.columns.length !== e.columns.length) return { ok: false, kind: 'warn', text: `I expected ${e.columns.length} column${e.columns.length === 1 ? '' : 's'} (${e.columns.join(', ')}), and you returned ${u.columns.length}.` };
  if (u.values.length !== e.values.length) return { ok: false, kind: 'warn', text: `I expected ${e.values.length} row${e.values.length === 1 ? '' : 's'}, and you returned ${u.values.length}. Check your filters, joins and grouping.` };
  const uk = u.values.map(rowKey), ek = e.values.map(rowKey);
  if (ordered && uk.every((k, i) => k === ek[i])) return { ok: true };
  const us = [...uk].sort(), es = [...ek].sort();
  const same = us.every((k, i) => k === es[i]);
  if (same && !ordered) return { ok: true };
  if (same) return { ok: false, kind: 'warn', text: 'The rows are right but the order is wrong. Re-read the sorting instructions.' };
  const miss = es.filter(k => !us.includes(k)).length;
  return { ok: false, kind: 'warn', text: `Right shape, but ${miss} of ${e.values.length} rows have different values. Check rounding, column order and your conditions.` };
}

// ---------------- editor ----------------
const KW = new Set('select from where and or not in is null as join left right inner outer full cross on group by order having limit offset distinct case when then else end with recursive union all except intersect insert into values update set delete create table index if exists primary key references unique check begin commit rollback over partition rows range between preceding following current row asc desc like explain query plan cast integer text real drop alter add view coalesce nullif count sum avg min max round row_number rank dense_rank lag lead strftime date julianday substr upper lower length replace trim instr'.split(' '));
function highlight(src) {
  const re = /(--[^\n]*)|('(?:[^']|'')*'?)|(\b\d+(?:\.\d+)?\b)|([A-Za-z_][A-Za-z_0-9]*)/g;
  let out = '', last = 0, m;
  while ((m = re.exec(src))) {
    out += esc(src.slice(last, m.index));
    if (m[1]) out += '<span class="c">' + esc(m[1]) + '</span>';
    else if (m[2]) out += '<span class="s">' + esc(m[2]) + '</span>';
    else if (m[3]) out += '<span class="n">' + m[3] + '</span>';
    else out += KW.has(m[4].toLowerCase()) ? '<span class="k">' + esc(m[4]) + '</span>' : esc(m[4]);
    last = re.lastIndex;
  }
  return out + esc(src.slice(last));
}
const ta = $('#sql'), hl = $('#hl');
const syncHL = () => { hl.innerHTML = highlight(ta.value) + '\n'; };
function setSQL(v) { ta.value = v; syncHL(); }
ta.addEventListener('input', () => {
  syncHL();
  if (S.cur === EXAM_ID) { const a = S.exam.attempt; if (a && !a.done && isSqlQ(a.cur)) { a.sql[a.cur] = ta.value; save(); renderExamNav(); } return; }
  const k = draftKey(); if (k) { S.drafts[k] = ta.value; save(); }
});
ta.addEventListener('keydown', e => {
  if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') { e.preventDefault(); (S.cur !== EXAM_ID && stage() === 'practice') ? check() : run(); }
  else if (e.key === 'Tab' && !e.shiftKey) { e.preventDefault(); const s = ta.selectionStart; ta.value = ta.value.slice(0, s) + '  ' + ta.value.slice(ta.selectionEnd); ta.selectionStart = ta.selectionEnd = s + 2; ta.dispatchEvent(new Event('input')); }
});

// ---------------- results ----------------
const fmt = v => v === null ? 'NULL' : (isNum(v) && !Number.isInteger(v)) ? String(Math.round(v * 10000) / 10000) : String(v);
let lastRun = null;
function showResults(r, lastOnly, opts = {}) {
  const box = $('#results'); box.innerHTML = '';
  lastRun = r;
  if (r.error) { setFb('err', esc(r.error), opts.noHelp ? [] : [['Ask Sona about this error', () => askSona(`I got this error: "${r.error}". What does it mean and how do I fix it?`, { error: r.error })]]); return; }
  if (!r.sets.length) { setFb('info', `Done. ${r.changes} row${r.changes === 1 ? '' : 's'} changed.`); return; }
  (lastOnly ? r.sets.slice(-1) : r.sets).forEach(t => {
    const cap = 200, rows = t.values.slice(0, cap);
    const d = document.createElement('div'); d.className = 'res';
    d.innerHTML = `<div class="res-meta"><span>${t.values.length} row${t.values.length === 1 ? '' : 's'}</span><span>${t.columns.length} column${t.columns.length === 1 ? '' : 's'}</span>${t.values.length > cap ? `<span>first ${cap} shown</span>` : ''}</div>
      <div class="res-scroll"><table class="grid"><thead><tr>${t.columns.map(c => `<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>${rows.map(row => `<tr>${row.map(v => `<td class="${v === null ? 'null' : isNum(v) ? 'num' : ''}">${esc(fmt(v))}</td>`).join('')}</tr>`).join('')}${rows.length ? '' : `<tr><td class="null" colspan="${t.columns.length}">No rows</td></tr>`}</tbody></table></div>`;
    box.appendChild(d);
  });
}
function setFb(kind, html, buttons = []) {
  const f = $('#fb'); f.innerHTML = '';
  if (!kind) return;
  const d = document.createElement('div'); d.className = 'fb ' + kind; d.innerHTML = `<span>${html}</span>`;
  buttons.forEach(([label, fn]) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'btn'; b.textContent = label; b.onclick = fn; d.appendChild(b); });
  f.appendChild(d);
}
function run() {
  if (!ready) return setFb('info', 'The SQL engine is still loading.');
  $('#runBtn').classList.remove('nudge');
  setFb(null);
  if (S.cur === EXAM_ID) { const d = fresh(); showResults(runOn(d, ta.value), false, { noHelp: true }); d.close(); return; }
  showResults(runOn(db, ta.value));
}

// ---------------- chapter stage logic ----------------
function stage(cid = S.cur) {
  const c = concept(cid), p = P(cid);
  if (p.done) return 'done';
  if (p.beat < c.beats.length || p.task < 0) return 'learn';
  if (!p.qq) return 'practice';
  return 'quiz';
}
function draftKey() { if (S.cur === EXAM_ID) return null; const p = P(S.cur); return stage() === 'practice' ? S.cur + ':' + p.task : null; }
function logPush(e) { P(S.cur).log.push(e); save(); }

function continueLearn() {
  const c = concept(S.cur), p = P(S.cur);
  if (p.beat < c.beats.length) {
    const b = c.beats[p.beat]; logPush({ t: 'beat', i: p.beat }); p.beat++; save();
    if (b.sql) loadExample(b.sql);
  } else startTask(0);
  render(true);
}
function loadExample(sql) { setSQL(sql); setFb('info', 'Sona loaded an example. Press Run.'); $('#results').innerHTML = ''; $('#runBtn').classList.add('nudge'); scrollBenchTop(); }
function startTask(i) { const p = P(S.cur); p.task = i; logPush({ t: 'task', i }); save(); loadTaskEditor(); }
function loadTaskEditor() {
  const p = P(S.cur), k = S.cur + ':' + p.task;
  setSQL(S.drafts[k] || `-- Task ${p.task + 1}: write your query here\n`);
  setFb(null); $('#results').innerHTML = ''; scrollBenchTop();
  setTimeout(() => ta.focus({ preventScroll: true }), 50);
}
function nextAfterTask() {
  const c = concept(S.cur), p = P(S.cur);
  if (p.task + 1 < c.tasks.length) startTask(p.task + 1);
  else startQuiz();
  render(true);
}
function startQuiz() {
  const c = concept(S.cur), p = P(S.cur);
  p.qq = quizOf(c).map((_, i) => i); p.tries = {}; p.first = {};
  logPush({ t: 'quizstart', n: p.qq.length });
  logPush({ t: 'quiz', i: p.qq[0], k: 0 });
  setFb(null);
}
function check() {
  if (!ready) return;
  const c = concept(S.cur), p = P(S.cur), i = p.task;
  const d = fresh(); const res = runOn(d, ta.value); d.close();
  const r = compare(res, expectedFor(S.cur + ':' + i, c.tasks[i].sol), c.tasks[i].ordered);
  showResults(res, true);
  if (r.ok) {
    setFb('ok', 'Correct. Every row matches.');
    if (!p.solved[i]) { p.solved[i] = true; logPush({ t: 'ok', i, sql: ta.value.trim().slice(0, 1200) }); }
  } else {
    if (r.kind !== 'err') setFb('warn', esc(r.text), [['Ask Sona why', () => askSona(`My answer to the task isn't right yet. The checker said: "${r.text}". Can you point me at what's wrong without giving the whole answer?`, { checker: r.text })]]);
    logPush({ t: 'miss', i, text: r.text });
  }
  render(true);
}
function skipTask() { const p = P(S.cur); logPush({ t: 'skip', i: p.task }); nextAfterTask(); }

// quiz: every question must be answered correctly; wrong ones come back at the end of the queue
function seeded(n, seed) { const a = [...Array(n).keys()]; let s = seed * 9301 + 49297; for (let i = n - 1; i > 0; i--) { s = (s * 9301 + 49297) % 233280; const j = Math.floor(s / 233280 * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function permFor(qi, k, n) { return k === 0 ? [...Array(n).keys()] : seeded(n, qi * 31 + k * 7 + 3); }
function answerQuiz(logIdx, oi) {
  const c = concept(S.cur), p = P(S.cur), e = p.log[logIdx];
  if (!e || e.t !== 'quiz' || e.o !== undefined || p.qq[0] !== e.i) return;
  const q = quizOf(c)[e.i];
  e.o = oi; const ok = oi === q.a;
  p.tries[e.i] = (p.tries[e.i] || 0) + 1;
  if (ok) { if (p.tries[e.i] === 1) p.first[e.i] = true; p.qq.shift(); }
  else p.qq.push(p.qq.shift());
  logPush({ t: 'qa', i: e.i, ok });
  render(true);
}
function nextQuiz() {
  const p = P(S.cur);
  if (p.qq.length) logPush({ t: 'quiz', i: p.qq[0], k: p.tries[p.qq[0]] || 0 });
  else { p.done = true; logPush({ t: 'done' }); }
  save(); render(true);
}

function goConcept(id, keepEditor) {
  if (id === EXAM_ID) return goExam();
  if (!unlocked(id)) return;
  S.cur = id; P(id); save();
  document.body.classList.remove('exam-mode');
  $('#editor').hidden = false; $('#askForm').hidden = false;
  const st = stage();
  if (!keepEditor) {
    if (st === 'practice') loadTaskEditor();
    else { const c = concept(id), p = P(id); const last = [...c.beats.slice(0, p.beat)].reverse().find(b => b.sql); setSQL(last ? last.sql : '-- Sona will load examples here as you go.\nSELECT * FROM products LIMIT 5;'); setFb(null); $('#results').innerHTML = ''; }
  }
  closeDrawer(); render(true);
}
function nextConcept() { const i = COURSE.findIndex(c => c.id === S.cur); if (i + 1 < COURSE.length) goConcept(COURSE[i + 1].id); else goExam(); }

// ---------------- markdown-lite for Sona's answers ----------------
function md(src) {
  const parts = String(src).split(/```(?:sql|sqlite)?\n?([\s\S]*?)(?:```|$)/g);
  let html = '';
  parts.forEach((part, i) => {
    if (i % 2) { const code = part.replace(/\n$/, ''); html += `<div class="codewrap"><pre class="code">${highlight(code)}</pre><button type="button" class="linkbtn" data-load="${esc(code)}">Load in editor</button></div>`; return; }
    part.split(/\n{2,}/).map(b => b.trim()).filter(Boolean).forEach(b => {
      const inl = s => esc(s).replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>');
      const lines = b.split('\n');
      if (lines.every(l => /^\s*([-*]|\d+\.)\s+/.test(l))) html += '<ul>' + lines.map(l => `<li>${inl(l.replace(/^\s*([-*]|\d+\.)\s+/, ''))}</li>`).join('') + '</ul>';
      else html += `<p>${lines.map(inl).join('<br>')}</p>`;
    });
  });
  return html;
}

// ---------------- render (chapters) ----------------
const stream = $('#stream');
const sona = (html, cls = '') => `<div class="msg kai ${cls}">${html}</div>`;
const PRAISE = ['That matches exactly.', 'Nicely done.', 'Correct, and cleanly written.', 'Yes. That is the pattern.', 'Spot on.'];
function render(scroll) {
  if (S.cur === EXAM_ID) return renderExam(scroll);
  const c = concept(S.cur), p = P(S.cur), st = stage(), qs = quizOf(c);
  const dayList = COURSE.filter(x => x.day === c.day), idx = dayList.indexOf(c);
  $('#cTitle').textContent = c.title;
  $('#cMeta').textContent = `DAY ${c.day} OF 7 · CHAPTER ${COURSE.indexOf(c) + 1} OF ${COURSE.length} · ~${c.min + 10} MIN`;
  const order = ['learn', 'practice', 'quiz', 'done'], si = order.indexOf(st);
  $('#stages').innerHTML = ['Learn', 'Practice', 'Quiz'].map((s, i) => `<span class="${si === i ? 'on' : si > i ? 'done' : ''}">${si > i ? '✓ ' : ''}${s}</span>`).join('');

  let h = '';
  p.log.forEach((e, n) => {
    if (e.t === 'beat') h += sona(c.beats[e.i].say + (c.beats[e.i].sql ? `<div class="codewrap"><pre class="code">${highlight(c.beats[e.i].sql)}</pre><button type="button" class="linkbtn" data-load="${esc(c.beats[e.i].sql)}">Load in editor</button></div>` : ''));
    else if (e.t === 'task') h += sona(`<span class="tag">Your turn · ${e.i + 1} of ${c.tasks.length}</span>${c.tasks[e.i].prompt}`, 'turnmsg');
    else if (e.t === 'ok') h += `<div class="msg me">Checked my answer<pre>${esc(e.sql)}</pre></div>` + sona(`<span class="tag">Correct</span>${PRAISE[e.i % PRAISE.length]}`, 'good');
    else if (e.t === 'miss') h += `<div class="msg me">Checked my answer</div>` + sona(`<span class="tag">Not yet</span>${esc(e.text)}`, 'miss');
    else if (e.t === 'skip') h += `<div class="msg me">Skipped task ${e.i + 1}</div>` + sona(`No problem. You can open the solution on the right any time and come back to it later from the outline.`);
    else if (e.t === 'quizstart') h += sona(`<span class="tag">Chapter quiz · ${e.n} questions</span>You need every answer right to unlock the next chapter. If you miss one, I'll explain why and it comes back later with the options reshuffled.`);
    else if (e.t === 'quiz') {
      const q = qs[e.i], perm = permFor(e.i, e.k || 0, q.opts.length), a = e.o;
      const answered = a !== undefined;
      h += sona(`<span class="tag">${e.k ? '<span class="redo">Redo</span> · ' : ''}Question ${e.i + 1} of ${qs.length}</span>${q.q}<div class="opts">${perm.map(oi => `<button type="button" data-l="${n}" data-o="${oi}" ${answered ? 'disabled' : ''} class="${!answered ? '' : oi === q.a && a === q.a ? 'right' : oi === a ? 'wrong' : ''}">${q.opts[oi]}</button>`).join('')}</div>`);
    } else if (e.t === 'qa') { const q = qs[e.i]; h += sona(`<span class="tag">${e.ok ? 'Right' : 'Not quite. This one will come back.'}</span>${q.why}`, e.ok ? 'good' : 'miss'); }
    else if (e.t === 'done') {
      const solvedN = Object.keys(p.solved).length, firstN = Object.keys(p.first).length;
      const i = COURSE.indexOf(c), nx = COURSE[i + 1];
      h += sona(`<span class="tag">Chapter complete</span>${nx ? (nx.day !== c.day ? `That's the end of Day ${c.day}. Take a real break before Day ${nx.day}.` : `Next up: <b>${esc(nx.title)}</b>, now unlocked.`) : `That's every chapter. The final exam is unlocked.`}<div class="summary"><div><b>${solvedN}/${c.tasks.length}</b><span>practice solved</span></div><div><b>${firstN}/${qs.length}</b><span>quiz right first try</span></div></div>`, 'good');
    } else if (e.t === 'q') h += `<div class="msg me">${esc(e.text)}</div>`;
    else if (e.t === 'a') h += sona(md(e.text));
    else if (e.t === 'aerr') h += sona(esc(e.text), 'miss');
  });
  if (pending) h += `<div class="msg kai thinking" id="pendingMsg">${pending.text ? md(pending.text) : 'Thinking…'}</div>`;
  stream.innerHTML = h;
  if (scroll) stream.scrollTop = stream.scrollHeight;

  const a = $('#actions'); a.innerHTML = '';
  const add = (label, fn, cls = '') => { const b = document.createElement('button'); b.type = 'button'; b.className = 'btn ' + cls; b.textContent = label; b.onclick = fn; a.appendChild(b); return b; };
  if (st === 'learn') add(p.beat < c.beats.length ? 'Continue' : `Start practice (${c.tasks.length} tasks)`, continueLearn, 'primary');
  else if (st === 'practice') { if (p.solved[p.task]) add(p.task + 1 < c.tasks.length ? 'Next task' : `Start the quiz (${qs.length} questions)`, nextAfterTask, 'primary'); else add('Skip this task', skipTask, 'ghost'); }
  else if (st === 'quiz') {
    const last = [...p.log].reverse().find(x => x.t === 'quiz');
    if (last && last.o !== undefined) add(p.qq.length ? (last.o === quizOf(c)[last.i].a ? 'Next question' : 'Continue') : 'Finish chapter', nextQuiz, 'primary');
    const left = p.qq.length; const t = document.createElement('span'); t.className = 'ex-legend'; t.textContent = `${left} question${left === 1 ? '' : 's'} left to get right`; a.appendChild(t);
  } else {
    const nx = COURSE[COURSE.indexOf(c) + 1];
    add(nx ? (nx.day !== c.day ? `Start Day ${nx.day}` : `Next: ${nx.title}`) : 'Go to the final exam', nextConcept, 'primary');
    add('Redo this chapter', () => { delete S.p[S.cur]; P(S.cur); save(); goConcept(S.cur); }, 'ghost');
  }

  renderTask();
  $('#checkBtn').hidden = st !== 'practice';
  $('#reviewBtn').hidden = !(st === 'practice' && sampleFn);
  $('#kbd').textContent = st === 'practice' ? 'Ctrl/⌘ + Enter checks' : 'Ctrl/⌘ + Enter runs';
  renderHeader();
}
function renderTask() {
  const c = concept(S.cur), p = P(S.cur), st = stage(), box = $('#task');
  box.className = 'task';
  if (st === 'practice') {
    const t = c.tasks[p.task], ok = p.solved[p.task];
    box.classList.add(ok ? 'solved' : 'practice');
    box.innerHTML = `<div class="task-h"><span class="lbl">${ok ? '✓ Solved' : 'Your turn'}</span><span class="count">Task ${p.task + 1} of ${c.tasks.length}</span></div><p>${t.prompt}</p>
      <div class="task-tools"><button class="btn ghost" type="button" id="hintBtn">Show hint</button><button class="btn ghost" type="button" id="solBtn">Show solution</button></div><div id="extra"></div>`;
    $('#hintBtn').onclick = () => { $('#extra').innerHTML = `<div class="hintbox"><b>Hint</b>${esc(t.hint)}</div>`; };
    $('#solBtn').onclick = () => { $('#extra').innerHTML = `<div class="hintbox solbox"><b>Solution</b>Read it, hide it, then type it yourself from memory.<pre>${highlight(formatSol(t.sol))}</pre></div>`; };
  } else if (st === 'quiz') {
    box.innerHTML = `<div class="task-h"><span class="lbl">Chapter quiz</span><span class="count">${esc(c.title)}</span></div><p>Answer Sona's questions on the left. Every one has to be right to unlock the next chapter. The editor still works if you want to test an idea first.</p>`;
  } else if (st === 'done') {
    box.innerHTML = `<div class="task-h"><span class="lbl">Chapter complete</span></div><p>Free practice: try your own queries here, or ask Sona about anything in <b>${esc(c.title.toLowerCase())}</b>.</p>`;
  } else {
    box.innerHTML = `<div class="task-h"><span class="lbl">Learning</span><span class="count">Step ${p.beat} of ${c.beats.length}</span></div><p>Sona's examples load here. Run them, then change something and run again to see what happens.</p>`;
  }
}
function formatSol(s) { return s.includes('\n') ? s : s.replace(/ (FROM|WHERE|GROUP BY|HAVING|ORDER BY|LIMIT|LEFT JOIN|JOIN|UNION ALL|UNION) /g, '\n$1 ').replace(/\), (\w+) AS \(/g, '),\n$1 AS (').replace(/; /g, ';\n'); }

function renderHeader() {
  const curDay = S.cur === EXAM_ID ? 0 : concept(S.cur).day;
  let h = '';
  for (let d = 1; d <= DAYS_N; d++) {
    const list = COURSE.filter(x => x.day === d), ok = unlocked(list[0].id), done = list.every(x => isDone(x.id));
    h += `<button type="button" data-day="${d}" aria-pressed="${curDay === d}" class="${ok ? '' : 'locked'} ${done ? 'done' : ''}" ${ok ? '' : 'title="Finish the previous day to unlock"'}>Day ${d}<small>${done ? '✓' : ok ? list.filter(x => isDone(x.id)).length + '/' + list.length : '🔒'}</small></button>`;
  }
  h += `<button type="button" data-day="exam" class="exam ${allDone() ? '' : 'locked'}" aria-pressed="${S.cur === EXAM_ID}">Final exam<small>${S.exam.cert ? '✓' : allDone() ? '' : '🔒'}</small></button>`;
  $('#days').innerHTML = h;
  const n = COURSE.filter(x => isDone(x.id)).length;
  $('#progBar').style.width = (100 * n / COURSE.length) + '%';
  $('#progTxt').textContent = `${n} of ${COURSE.length} chapters`;
}
$('#days').addEventListener('click', e => {
  const b = e.target.closest('button[data-day]'); if (!b) return;
  if (b.dataset.day === 'exam') return goExam();
  const list = COURSE.filter(c => c.day === Number(b.dataset.day));
  if (!unlocked(list[0].id)) { flashNote('Finish the earlier chapters first. Each chapter unlocks when the previous chapter\'s quiz is fully correct.'); return; }
  const target = list.find(c => !isDone(c.id) && unlocked(c.id)) || list[0];
  goConcept(target.id);
});
function flashNote(t) { setFb('info', esc(t)); }
function scrollBenchTop() { if (window.matchMedia('(max-width:900px)').matches) return; $('.bench').scrollTo({ top: 0, behavior: 'smooth' }); }

stream.addEventListener('click', e => {
  const o = e.target.closest('button[data-l]'); if (o) return answerQuiz(Number(o.dataset.l), Number(o.dataset.o));
  const x = e.target.closest('button[data-x]'); if (x) return examGoto(Number(x.dataset.x));
  const l = e.target.closest('button[data-load]'); if (l) { setSQL(l.dataset.load); setFb('info', 'Loaded into the editor. Press Run.'); $('#runBtn').classList.add('nudge'); if (window.matchMedia('(max-width:900px)').matches) $('#editor').scrollIntoView({ behavior: 'smooth', block: 'start' }); }
});

// ================= FINAL EXAM =================
const NQ = EXAM.mcq.length + EXAM.sql.length;
const isSqlQ = i => i >= EXAM.mcq.length;
let timerId = null;
function goExam() {
  if (!allDone()) { flashNote(`The final exam unlocks after all ${COURSE.length} chapters are complete. You've finished ${COURSE.filter(c => isDone(c.id)).length}.`); return; }
  S.cur = EXAM_ID; save(); closeDrawer();
  document.body.classList.add('exam-mode');
  renderExam(true);
}
function startAttempt() {
  const n = S.exam.history.length + 1;
  S.exam.attempt = { n, start: Date.now(), order: seeded(EXAM.mcq.length, 97 + n), ans: {}, sql: {}, cur: 0, done: false };
  save(); examGoto(0);
}
function examGoto(i) {
  const a = S.exam.attempt; if (!a) return;
  a.cur = Math.max(0, Math.min(NQ - 1, i)); save();
  if (isSqlQ(a.cur)) { setSQL(a.sql[a.cur] ?? `-- Exam question ${a.cur + 1}: write your query here\n`); setFb(null); $('#results').innerHTML = ''; }
  renderExam(false);
}
function timeLeft(a) { return Math.max(0, a.start + EXAM.minutes * 60000 - Date.now()); }
function fmtTime(ms) { const s = Math.ceil(ms / 1000); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; }
function tick() {
  const a = S.exam.attempt, el = $('#timer');
  if (!a || a.done || S.cur !== EXAM_ID) { clearInterval(timerId); timerId = null; return; }
  const left = timeLeft(a);
  if (el) { el.textContent = fmtTime(left); el.classList.toggle('low', left < 5 * 60000); }
  if (left <= 0) submitExam(true);
}
function grade(a) {
  let correct = 0; const detail = [];
  EXAM.mcq.forEach((q, j) => { const qi = a.order[j]; const ok = a.ans[j] === EXAM.mcq[qi].a; if (ok) correct++; detail.push(ok); });
  EXAM.sql.forEach((t, j) => {
    const i = EXAM.mcq.length + j, src = a.sql[i] || '';
    let ok = false;
    if (src.trim() && ready) { const d = fresh(); const r = runOn(d, src); d.close(); ok = compare(r, expectedFor('exam:' + j, t.sol), t.ordered).ok; }
    if (ok) correct++; detail.push(ok);
  });
  return { correct, total: NQ, pct: Math.round(100 * correct / NQ), detail };
}
function submitExam(auto) {
  const a = S.exam.attempt; if (!a || a.done) return;
  if (!ready) { flashNote('The SQL engine is still loading. Try again in a moment.'); return; }
  a.done = true; a.end = Date.now(); a.auto = !!auto; a.result = grade(a);
  const passed = a.result.pct >= EXAM.pass * 100;
  S.exam.history.push({ n: a.n, pct: a.result.pct, date: a.end, passed });
  if (passed && (!S.exam.cert || a.result.pct > S.exam.cert.score)) {
    S.exam.cert = { name: S.exam.cert?.name || '', score: a.result.pct, date: a.end, id: certId(a.end, a.result.pct) };
  }
  save(); renderExam(true);
}
let confirmingSubmit = false;
function renderExamNav() {
  const a = S.exam.attempt, nav = $('#exNav'); if (!nav || !a) return;
  nav.innerHTML = [...Array(NQ).keys()].map(i => {
    const answered = isSqlQ(i) ? !!(a.sql[i] && !/^\s*(--[^\n]*\n?\s*)*$/.test(a.sql[i])) : a.ans[i] !== undefined;
    const cls = a.done ? (a.result.detail[i] ? 'right' : 'wrong') : (answered ? 'answered' : '');
    return `<button type="button" data-x="${i}" class="${cls} ${a.cur === i ? 'cur' : ''}" aria-label="Question ${i + 1}">${i + 1}</button>`;
  }).join('');
}
function renderExam(scroll) {
  const a = S.exam.attempt;
  document.body.classList.add('exam-mode');
  $('#cTitle').textContent = 'Final exam';
  $('#cMeta').textContent = `${NQ} QUESTIONS · ${EXAM.minutes} MINUTES · PASS AT ${EXAM.pass * 100}%`;
  $('#stages').innerHTML = `<span class="${a && !a.done ? 'on' : ''}">Part A · ${EXAM.mcq.length} multiple choice</span><span class="${a && !a.done ? 'on' : ''}">Part B · ${EXAM.sql.length} SQL</span>`;
  $('#askForm').hidden = true; $('#askNote').hidden = true;
  const acts = $('#actions'); acts.innerHTML = '';
  const add = (label, fn, cls = '') => { const b = document.createElement('button'); b.type = 'button'; b.className = 'btn ' + cls; b.textContent = label; b.onclick = fn; acts.appendChild(b); return b; };
  const box = $('#task'); box.className = 'task';
  $('#checkBtn').hidden = true; $('#reviewBtn').hidden = true;
  $('#kbd').textContent = 'Ctrl/⌘ + Enter runs';

  if (!a) {
    stream.innerHTML = sona(`<span class="tag">Final exam</span>You've finished all ${COURSE.length} chapters. Well done.<br><br>The exam has <b>${EXAM.mcq.length} multiple-choice questions</b> and <b>${EXAM.sql.length} SQL questions</b> you answer by writing a query. You have <b>${EXAM.minutes} minutes</b>, and the timer keeps running if you leave the page. Score <b>${EXAM.pass * 100}% or more</b> (${Math.ceil(NQ * EXAM.pass)} of ${NQ}) to earn your certificate.<br><br>This is a real exam: I won't help during it, and you won't see which answers are right until you submit. You can run your SQL to see its output, and the Tables button still works.`);
    add('Start the exam', startAttempt, 'primary');
    box.innerHTML = `<div class="task-h"><span class="lbl">Before you start</span></div><p>Find ${EXAM.minutes} uninterrupted minutes. Questions can be answered in any order, and you can change answers until you submit.</p>`;
    $('#editor').hidden = true; setFb(null); $('#results').innerHTML = ''; clearCertArea();
    renderHeader(); return;
  }
  if (!a.done) {
    stream.innerHTML = `<div class="msg kai"><span class="tag">Time left</span><div class="timer" id="timer">${fmtTime(timeLeft(a))}</div><div class="ex-nav" id="exNav"></div><p class="ex-legend">Filled squares are answered. Select a number to jump to it.</p></div>`;
    renderExamNav();
    if (!timerId) timerId = setInterval(tick, 1000);
    const answeredN = [...Array(NQ).keys()].filter(i => isSqlQ(i) ? !!(a.sql[i] && !/^\s*(--[^\n]*\n?\s*)*$/.test(a.sql[i])) : a.ans[i] !== undefined).length;
    if (!confirmingSubmit) add('Submit exam', () => { confirmingSubmit = true; renderExam(false); }, 'primary');
    else {
      const t = document.createElement('span'); t.className = 'ex-legend'; t.textContent = `Submit with ${answeredN} of ${NQ} answered? You can't change answers after this.`; acts.appendChild(t);
      add('Yes, submit', () => { confirmingSubmit = false; submitExam(false); }, 'primary');
      add('Keep working', () => { confirmingSubmit = false; renderExam(false); }, 'ghost');
    }
    // question
    const i = a.cur;
    if (!isSqlQ(i)) {
      const q = EXAM.mcq[a.order[i]], perm = seeded(q.opts.length, a.n * 13 + i);
      box.innerHTML = `<div class="task-h"><span class="lbl">Part A · Question ${i + 1} of ${NQ}</span><span class="count">${answeredN} answered</span></div><p>${q.q}</p>
        <div class="mcq">${perm.map((oi, k) => `<button type="button" data-ans="${oi}" aria-pressed="${a.ans[i] === oi}"><span class="key">${'ABCD'[k]}</span><span>${q.opts[oi]}</span></button>`).join('')}</div>
        <div class="ex-pager"><button class="btn" type="button" id="prevQ" ${i === 0 ? 'disabled' : ''}>← Previous</button><button class="btn primary" type="button" id="nextQ">${i === NQ - 1 ? 'Review answers' : 'Next →'}</button></div>`;
      box.querySelectorAll('[data-ans]').forEach(b => b.onclick = () => { a.ans[i] = Number(b.dataset.ans); save(); renderExam(false); });
      $('#editor').hidden = true; setFb(null); $('#results').innerHTML = '';
    } else {
      const t = EXAM.sql[i - EXAM.mcq.length];
      box.innerHTML = `<div class="task-h"><span class="lbl">Part B · Question ${i + 1} of ${NQ}</span><span class="count">${answeredN} answered</span></div><p>${t.prompt}</p>
        <div class="ex-pager"><button class="btn" type="button" id="prevQ">← Previous</button><button class="btn primary" type="button" id="nextQ">${i === NQ - 1 ? 'Done' : 'Next →'}</button></div>`;
      $('#editor').hidden = false;
    }
    $('#prevQ').onclick = () => examGoto(i - 1);
    $('#nextQ').onclick = () => { if (i === NQ - 1) { confirmingSubmit = true; renderExam(false); } else examGoto(i + 1); };
    clearCertArea(); renderHeader(); return;
  }
  // submitted
  clearInterval(timerId); timerId = null;
  const r = a.result, passed = r.pct >= EXAM.pass * 100;
  stream.innerHTML = sona(`<span class="tag">${passed ? 'Passed' : 'Not passed yet'}</span>${passed ? `You scored <b>${r.pct}%</b>. Congratulations, you've earned your certificate. Enter your name on the right to create it.` : `You scored <b>${r.pct}%</b>. You need ${EXAM.pass * 100}% to pass. Review the questions you missed on the right, revisit those chapters, and take the exam again when you're ready.`}${a.auto ? '<br><br>Time ran out, so the exam was submitted automatically.' : ''}`, passed ? 'good' : 'miss') + `<div class="msg kai"><span class="tag">Your answers</span><div class="ex-nav" id="exNav"></div></div>`;
  renderExamNav();
  add(passed ? 'Retake for a higher score' : 'Retake the exam', () => { S.exam.attempt = null; save(); renderExam(true); }, passed ? 'ghost' : 'primary');
  add('Back to chapters', () => goConcept(COURSE[COURSE.length - 1].id), 'ghost');
  box.className = 'task';
  box.innerHTML = `<div class="score-card ${passed ? 'pass' : 'fail'}"><div class="big">${r.pct}%</div><h2>${passed ? 'Passed' : 'Not passed'}</h2><p>${r.correct} of ${r.total} correct · pass mark ${EXAM.pass * 100}%</p><p>Attempt ${a.n} · ${new Date(a.end).toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' })}</p></div>
    <div class="review"><h2 style="font:700 18px var(--display);margin:8px 0 0">Review</h2>${reviewHTML(a)}</div>`;
  $('#editor').hidden = true; setFb(null); $('#results').innerHTML = '';
  renderCertArea();
  renderHeader();
}
function reviewHTML(a) {
  let h = '';
  EXAM.mcq.forEach((_, j) => {
    const q = EXAM.mcq[a.order[j]], ok = a.result.detail[j], mine = a.ans[j];
    h += `<details class="${ok ? 'ok' : 'no'}"><summary><span class="mk">${ok ? '✓' : '✗'} Q${j + 1}</span><span>${q.q}</span></summary><p>Your answer: ${mine === undefined ? '<i>none</i>' : q.opts[mine]}<br>Correct answer: <b>${q.opts[q.a]}</b></p></details>`;
  });
  EXAM.sql.forEach((t, j) => {
    const i = EXAM.mcq.length + j, ok = a.result.detail[i];
    h += `<details class="${ok ? 'ok' : 'no'}"><summary><span class="mk">${ok ? '✓' : '✗'} Q${i + 1}</span><span>${t.prompt}</span></summary><p style="margin:8px 0 0">Your query:</p><pre>${esc((a.sql[i] || '(blank)').trim())}</pre><p style="margin:8px 0 0">One correct answer:</p><pre>${highlight(formatSol(t.sol))}</pre></details>`;
  });
  return h;
}

// ================= CERTIFICATE =================
function certId(ts, score) {
  let h = 2166136261; const s = ts + ':' + score + ':' + Math.random();
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  const x = (h >>> 0).toString(36).toUpperCase().padStart(7, '0');
  return 'S7-' + new Date(ts).getFullYear() + '-' + x.slice(0, 4) + '-' + x.slice(4, 7) + String(score % 10);
}
function clearCertArea() { const c = $('#certArea'); if (c) c.remove(); }
function renderCertArea() {
  clearCertArea();
  const cert = S.exam.cert; if (!cert) return;
  const wrap = document.createElement('section'); wrap.className = 'cert-wrap'; wrap.id = 'certArea';
  wrap.innerHTML = `<h2>Your certificate</h2>
    <form class="cert-form" id="certForm"><label for="certName">Full name, as it should appear<input id="certName" maxlength="60" autocomplete="name" value="${esc(cert.name)}" placeholder="e.g. Jordan Lee"></label><button class="btn primary" type="submit">${cert.name ? 'Update certificate' : 'Create certificate'}</button></form>
    <div id="certOut"></div>`;
  $('.bench-in').insertBefore(wrap, $('#task'));
  $('#certForm').addEventListener('submit', e => { e.preventDefault(); const v = $('#certName').value.trim().replace(/\s+/g, ' '); if (!v) { $('#certName').focus(); return; } cert.name = v; save(); renderCertArea(); });
  if (cert.name) drawCertInto($('#certOut'), cert);
}
async function drawCertInto(out, cert) {
  out.innerHTML = '<p class="cert-note">Preparing your certificate…</p>';
  const canvas = document.createElement('canvas');
  await drawCertificate(canvas, cert);
  const url = canvas.toDataURL('image/png');
  out.innerHTML = `<img class="cert-img" alt="Certificate of Completion for ${esc(cert.name)}" src="${url}"><div class="cert-form" style="margin-top:10px"><button class="btn primary" type="button" id="dlCert">Download (PNG)</button><button class="btn" type="button" id="printCert" ${inClaude ? 'hidden' : ''}>Print or save as PDF</button></div><p class="cert-note">Certificate ID ${esc(cert.id)}. This certificate records completion of SQL in Seven, a free self-paced course. It is issued by the course itself and is not an accredited qualification.</p>`;
  const fname = `SQL-in-Seven-Certificate-${cert.name.replace(/[^A-Za-z0-9]+/g, '-')}.png`;
  $('#dlCert').onclick = async () => {
    const blob = await new Promise(r => canvas.toBlob(r, 'image/png'));
    if (downloadsApi) { try { await downloadsApi.save({ filename: fname, data: blob }); } catch (e) { if (e && e.code !== 'declined') flashNote('The download could not start here. Right-click the certificate image to save it.'); } return; }
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = fname; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  };
  $('#printCert').onclick = () => window.print();
}

// Draws a landscape A4-proportioned certificate (2400 × 1697)
async function drawCertificate(canvas, cert) {
  const W = 2400, H = 1697; canvas.width = W; canvas.height = H;
  try { await Promise.all(['600 120px "Cormorant Garamond"', 'italic 600 150px "Cormorant Garamond"', '72px "Allura"', '700 30px "Manrope"', '400 30px "Manrope"'].map(f => document.fonts.load(f))); } catch (e) {}
  const g = canvas.getContext('2d');
  const TEAL = '#0F4C49', TEAL2 = '#1C6B66', GOLD = '#B08A3E', GOLD2 = '#D7B76A', INK = '#1B2A29', MUTED = '#5F6E6B', PAPER = '#FFFEFA';
  const serif = '"Cormorant Garamond", Georgia, "Times New Roman", serif', sans = 'Manrope, "Helvetica Neue", Arial, sans-serif', script = 'Allura, "Brush Script MT", cursive';
  g.fillStyle = PAPER; g.fillRect(0, 0, W, H);
  // guilloche rosette watermark
  g.save(); g.translate(W / 2, H / 2 - 40); g.strokeStyle = 'rgba(15,76,73,0.055)'; g.lineWidth = 1.4;
  for (let k = 0; k < 36; k++) { g.beginPath(); for (let t = 0; t <= Math.PI * 2 + 0.01; t += 0.02) { const r = 430 + 90 * Math.sin(7 * t + k * 0.35); const x = r * Math.cos(t), y = r * 0.62 * Math.sin(t); t === 0 ? g.moveTo(x, y) : g.lineTo(x, y); } g.stroke(); }
  g.restore();
  // borders
  g.fillStyle = TEAL; g.fillRect(0, 0, W, 34); g.fillRect(0, H - 34, W, 34); g.fillRect(0, 0, 34, H); g.fillRect(W - 34, 0, 34, H);
  // patterned band
  g.save(); g.beginPath(); g.rect(34, 34, W - 68, H - 68); g.rect(84, 84, W - 168, H - 168); g.clip('evenodd');
  g.fillStyle = '#F3EEDF'; g.fillRect(0, 0, W, H);
  g.strokeStyle = 'rgba(176,138,62,0.55)'; g.lineWidth = 1.3;
  for (let o = 0; o < 4; o++) { g.beginPath(); for (let x = 34; x <= W - 34; x += 4) { const y = 59 + 12 * Math.sin(x / 22 + o * Math.PI / 2); x === 34 ? g.moveTo(x, y) : g.lineTo(x, y); } g.stroke(); g.beginPath(); for (let x = 34; x <= W - 34; x += 4) { const y = H - 59 + 12 * Math.sin(x / 22 + o * Math.PI / 2); x === 34 ? g.moveTo(x, y) : g.lineTo(x, y); } g.stroke(); g.beginPath(); for (let y = 34; y <= H - 34; y += 4) { const x = 59 + 12 * Math.sin(y / 22 + o * Math.PI / 2); y === 34 ? g.moveTo(x, y) : g.lineTo(x, y); } g.stroke(); g.beginPath(); for (let y = 34; y <= H - 34; y += 4) { const x = W - 59 + 12 * Math.sin(y / 22 + o * Math.PI / 2); y === 34 ? g.moveTo(x, y) : g.lineTo(x, y); } g.stroke(); }
  g.restore();
  g.strokeStyle = GOLD; g.lineWidth = 3; g.strokeRect(84, 84, W - 168, H - 168);
  g.lineWidth = 1.2; g.strokeRect(100, 100, W - 200, H - 200);
  // corner ornaments
  const corner = (x, y, sx, sy) => { g.save(); g.translate(x, y); g.scale(sx, sy); g.strokeStyle = GOLD; g.lineWidth = 2; for (let r = 30; r <= 70; r += 20) { g.beginPath(); g.arc(0, 0, r, 0, Math.PI / 2); g.stroke(); } g.fillStyle = GOLD; g.beginPath(); g.moveTo(0, 14); g.lineTo(14, 0); g.lineTo(28, 14); g.lineTo(14, 28); g.closePath(); g.fill(); g.restore(); };
  corner(100, 100, 1, 1); corner(W - 100, 100, -1, 1); corner(100, H - 100, 1, -1); corner(W - 100, H - 100, -1, -1);

  const center = (txt, y, font, color, spacing = 0) => { g.font = font; g.fillStyle = color; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; if ('letterSpacing' in g) g.letterSpacing = spacing + 'px'; g.fillText(txt, W / 2 + spacing / 2, y); if ('letterSpacing' in g) g.letterSpacing = '0px'; };
  const fitFont = (txt, weight, max, maxW, fam) => { let s = max; g.font = `${weight} ${s}px ${fam}`; while (g.measureText(txt).width > maxW && s > 40) { s -= 4; g.font = `${weight} ${s}px ${fam}`; } return `${weight} ${s}px ${fam}`; };

  // heading
  center('SQL  IN  SEVEN', 262, `700 34px ${sans}`, TEAL, 10);
  g.strokeStyle = GOLD; g.lineWidth = 2; [[-1], [1]].forEach(([d]) => { g.beginPath(); g.moveTo(W / 2 + d * 230, 250); g.lineTo(W / 2 + d * 420, 250); g.stroke(); g.fillStyle = GOLD; g.beginPath(); const x = W / 2 + d * 220; g.moveTo(x, 242); g.lineTo(x + 8, 250); g.lineTo(x, 258); g.lineTo(x - 8, 250); g.closePath(); g.fill(); });
  center('Certificate of Completion', 410, `600 128px ${serif}`, INK);
  center('THIS IS TO CERTIFY THAT', 528, `600 27px ${sans}`, MUTED, 7);
  // name
  g.font = fitFont(cert.name, 'italic 600', 156, 1700, serif); g.fillStyle = TEAL; g.textAlign = 'center'; g.fillText(cert.name, W / 2, 700);
  const grad = g.createLinearGradient(W / 2 - 700, 0, W / 2 + 700, 0); grad.addColorStop(0, 'rgba(176,138,62,0)'); grad.addColorStop(0.15, GOLD); grad.addColorStop(0.85, GOLD); grad.addColorStop(1, 'rgba(176,138,62,0)');
  g.strokeStyle = grad; g.lineWidth = 2.5; g.beginPath(); g.moveTo(W / 2 - 700, 750); g.lineTo(W / 2 + 700, 750); g.stroke();
  center('has successfully completed SQL in Seven, a seven-day, hands-on course of 20 chapters,', 838, `400 35px ${sans}`, '#3A4846');
  center(`92 practical exercises and 200 assessed quiz questions, and passed the final examination`, 892, `400 35px ${sans}`, '#3A4846');
  g.font = `400 35px ${sans}`; const pre = 'with a score of ', sc = cert.score + '%', post = '.';
  const wPre = g.measureText(pre).width; g.font = `700 35px ${sans}`; const wSc = g.measureText(sc).width; g.font = `400 35px ${sans}`; const wPost = g.measureText(post).width;
  let x0 = W / 2 - (wPre + wSc + wPost) / 2; g.textAlign = 'left'; g.fillStyle = '#3A4846'; g.fillText(pre, x0, 946); g.font = `700 35px ${sans}`; g.fillStyle = TEAL; g.fillText(sc, x0 + wPre, 946); g.font = `400 35px ${sans}`; g.fillStyle = '#3A4846'; g.fillText(post, x0 + wPre + wSc, 946);
  center('SELECT  ·  FILTERING  ·  AGGREGATION  ·  JOINS  ·  SUBQUERIES & CTEs  ·  WINDOW FUNCTIONS  ·  PRODUCT METRICS', 1058, `700 23px ${sans}`, TEAL2, 3);

  // seal
  const sx = W / 2, sy = 1330;
  g.save(); g.translate(sx, sy);
  g.fillStyle = TEAL; for (const d of [-1, 1]) { g.beginPath(); g.moveTo(d * 40, 90); g.lineTo(d * 100, 215); g.lineTo(d * 66, 196); g.lineTo(d * 44, 228); g.lineTo(d * 5, 110); g.closePath(); g.fill(); }
  g.beginPath(); for (let k = 0; k < 72; k++) { const a = k / 72 * Math.PI * 2, r = k % 2 ? 150 : 162; g.lineTo(r * Math.cos(a), r * Math.sin(a)); } g.closePath(); g.fillStyle = GOLD; g.fill();
  g.beginPath(); g.arc(0, 0, 142, 0, Math.PI * 2); g.fillStyle = TEAL; g.fill();
  g.beginPath(); g.arc(0, 0, 132, 0, Math.PI * 2); g.strokeStyle = GOLD2; g.lineWidth = 2; g.stroke();
  g.beginPath(); g.arc(0, 0, 92, 0, Math.PI * 2); g.stroke();
  const ring = 'SQL IN SEVEN  ✦  COURSE COMPLETE  ✦  '; g.font = `700 20px ${sans}`; g.fillStyle = GOLD2; g.textAlign = 'center';
  const chars = [...ring]; chars.forEach((ch, k) => { const a = -Math.PI / 2 + k / chars.length * Math.PI * 2; g.save(); g.rotate(a + Math.PI / 2); g.fillText(ch, 0, -104); g.restore(); });
  g.fillStyle = '#FFFFFF'; g.font = `700 64px ${serif}`; g.fillText('SQL', 0, 14); g.font = `700 22px ${sans}`; g.fillStyle = GOLD2; g.fillText(String(new Date(cert.date).getFullYear()), 0, 52);
  g.restore();

  // date + signature
  const dateStr = new Date(cert.date).toLocaleDateString('en-US', { day: 'numeric', month: 'long', year: 'numeric' });
  const block = (cx, top, label, drawTop) => { drawTop(cx); g.strokeStyle = INK; g.lineWidth = 1.5; g.beginPath(); g.moveTo(cx - 260, 1380); g.lineTo(cx + 260, 1380); g.stroke(); g.font = `700 21px ${sans}`; g.fillStyle = MUTED; g.textAlign = 'center'; if ('letterSpacing' in g) g.letterSpacing = '4px'; g.fillText(label, cx + 2, 1422); if ('letterSpacing' in g) g.letterSpacing = '0px'; };
  block(640, 0, 'DATE OF COMPLETION', cx => { g.font = `600 52px ${serif}`; g.fillStyle = INK; g.textAlign = 'center'; g.fillText(dateStr, cx, 1360); });
  block(W - 640, 0, 'ISSUED BY', cx => { g.font = fitFont('SQL in Seven', '', 92, 500, script); g.fillStyle = '#20324F'; g.textAlign = 'center'; g.fillText('SQL in Seven', cx, 1364); });
  // footer
  g.font = `600 19px ${sans}`; g.fillStyle = MUTED; g.textAlign = 'center'; if ('letterSpacing' in g) g.letterSpacing = '3px'; g.fillText(`CERTIFICATE ID  ${cert.id}`, 640, 1470); if ('letterSpacing' in g) g.letterSpacing = '0px';
}

// ================= Ask Sona =================
let sampleFn = null, downloadsApi = null, pending = null, ctl = null, inClaude = false;
function strip(html) { const d = document.createElement('div'); d.innerHTML = html; return d.textContent; }
function contextBlock() {
  const c = concept(S.cur), p = P(S.cur), st = stage();
  const taught = c.beats.slice(0, p.beat).map(b => '- ' + strip(b.say)).join('\n');
  const task = st === 'practice' ? strip(c.tasks[p.task].prompt) : '(none right now)';
  let last = '(not run yet)';
  if (lastRun) last = lastRun.error ? 'Error: ' + lastRun.error : lastRun.sets.length ? lastRun.sets.slice(-1).map(t => `${t.values.length} rows; columns ${t.columns.join(', ')}; first rows ${JSON.stringify(t.values.slice(0, 3))}`).join('') : `${lastRun.changes} rows changed`;
  return `COURSE CONTEXT
Engine: SQLite 3.45 running in the browser (sql.js). Dates are TEXT 'YYYY-MM-DD'; timestamps 'YYYY-MM-DD HH:MM:SS'.
Tables:
${SCHEMA_TEXT}

Current chapter: Day ${c.day} - ${c.title} (stage: ${st})
What Sona has taught so far in this chapter:
${taught}
Current practice task: ${task}
The learner's editor right now:
\`\`\`sql
${ta.value.slice(0, 3000)}
\`\`\`
Last run: ${last}`;
}
const RULES = `You are Sona, a warm, encouraging and concise SQL guide inside "SQL in Seven", an interactive seven-day SQL course. The learner is new to SQL and learns best by doing. Days 1-2 cover basics (SELECT, WHERE, NULL, ORDER BY, aggregates, GROUP BY, HAVING, CASE); Day 3 joins; Day 4 dates, subqueries and CTEs; Day 5 window functions; Day 6 product metrics, changing data and indexes; Day 7 interview practice and a final exam.

How to answer:
- Answer the question directly in plain language. Keep it under about 150 words unless asked for more depth.
- Use SQLite syntax and the course's own tables in any example. Put SQL in \`\`\`sql fenced blocks and keep examples short.
- If the learner is working on a practice task, guide with a nudge or point at the specific mistake in their query. Do not write the full solution unless they explicitly ask for the answer.
- Never reveal answers to chapter quiz questions directly; explain the concept instead.
- When it helps, mention in one line how the same idea is written in Postgres, Snowflake or BigQuery.
- No headings. Short paragraphs or a short list. Friendly, not gushing.
- If a question is unrelated to SQL or data, answer briefly and steer back to the course.`;
function chatTurns() { const turns = []; for (const e of P(S.cur).log) { if (e.t === 'q') turns.push({ role: 'user', content: e.text }); else if (e.t === 'a') turns.push({ role: 'assistant', content: e.text }); } return turns.slice(-10); }

// Offline answers from Sona's notes (used outside Claude, or if live answers are unavailable)
const ERR_TIPS = [
  [/no such column: (\S+)/i, m => `SQLite can't find a column called \`${m[1]}\`. Check the spelling, and check which table it lives in with the **Tables** button. If you gave a table an alias, prefix the column with that alias, like \`u.name\`.`],
  [/no such table: (\S+)/i, m => `There's no table called \`${m[1]}\`. Open **Tables** to see the exact names. They're lowercase and plural, like \`orders\` and \`order_items\`.`],
  [/ambiguous column name: (\S+)/i, m => `\`${m[1]}\` exists in more than one of the tables you joined, so SQLite doesn't know which one you mean. Prefix it with a table alias, like \`o.${m[1].split('.').pop()}\`.`],
  [/misuse of aggregate/i, () => `You used an aggregate (COUNT, SUM, AVG…) somewhere it can't go, usually in WHERE. Conditions on aggregates belong in **HAVING**, after GROUP BY.`],
  [/misuse of window function/i, () => `Window functions can't go in WHERE, GROUP BY or HAVING, because they're calculated after those run. Put the window function in a CTE, then filter on it in the outer query.`],
  [/syntax error/i, () => `That's a syntax error. Look just before the word SQLite mentions. The usual causes are a missing comma between columns, a missing closing parenthesis or quote, a stray comma before FROM, or clauses in the wrong order (the order is SELECT, FROM, JOIN, WHERE, GROUP BY, HAVING, ORDER BY, LIMIT).`],
  [/incomplete input/i, () => `The query ends too early. Usually a parenthesis or quote was opened and never closed, or a clause like WHERE has nothing after it.`],
  [/UNIQUE constraint failed/i, () => `You tried to insert a row that repeats a value that must be unique (a primary key or UNIQUE column). Change the value, or check whether the row already exists.`],
  [/NOT NULL constraint failed/i, () => `A column that can't be empty got no value. Include it in your INSERT.`],
  [/already exists/i, () => `That table or index already exists. Use \`CREATE TABLE IF NOT EXISTS\`, pick another name, or press **Reset data** to start fresh.`],
  [/SELECTs to the left and right of UNION do not have the same number of result columns/i, () => `Both sides of a UNION must return the same number of columns, in the same order.`],
];
function notesAnswer(question, ctx = {}) {
  if (ctx.error) { for (const [re, fn] of ERR_TIPS) { const m = ctx.error.match(re); if (m) return fn(m); } return `SQLite says: "${ctx.error}". Read it from the end: it usually names the word or column it got stuck on. Fix that spot, then run again.`; }
  if (ctx.checker) {
    const t = ctx.checker;
    if (/column/.test(t)) return `Compare your SELECT list with the task. It names the exact columns and their order. Count them, and check that each one is a separate column, not two values joined together.`;
    if (/order is wrong/.test(t)) return `Your rows are right, so only ORDER BY needs work. Check the direction (DESC for largest or newest first) and add the tie-breaker the task mentions.`;
    if (/row/.test(t)) return `Too many or too few rows usually means a filter or a join. Check each WHERE condition against the task, whether you need DISTINCT, whether a LEFT JOIN should be an inner join (or the other way round), and what your GROUP BY groups on.`;
    return `The shape is right but some values differ. Check ROUND and the number of decimals, use 100.0 instead of 100 for percentages, and make sure your filters (like status = 'completed') match the task.`;
  }
  const hits = searchNotes(question); if (hits.length) return hits[0].n.a;
  const q = question.toLowerCase(); let best = null, bestScore = 0;
  for (const n of NOTES) { let sc = 0; n.k.split(' ').forEach(k => { if (k.length < 2) return; const re = new RegExp('\\b' + k.replace(/[^a-z0-9_]/g, '') + (k.length > 3 ? '' : '\\b')); if (re.test(q)) sc += k.length > 4 ? 2 : 1; }); if (sc > bestScore) { bestScore = sc; best = n; } }
  if (best) return best.a;
  return `I don't have notes on that yet. Try asking about a SQL idea by name, like LEFT JOIN, GROUP BY vs HAVING, NULL, CTEs, window functions or retention. Or open **Tables** to explore the data.`;
}
async function askSona(question, ctx = {}) {
  question = question.trim(); if (!question || pending) return;
  if (S.cur === EXAM_ID) return;
  if (!sampleFn) { logPush({ t: 'q', text: question }); logPush({ t: 'a', text: notesAnswer(question, ctx) }); render(true); return; }
  const prior = chatTurns();
  logPush({ t: 'q', text: ctx.display || question });
  const input = [{ role: 'user', content: RULES + '\n\n' + contextBlock() + '\n\nThe conversation so far follows. Reply to the latest message.' }, ...prior, { role: 'user', content: ctx.prompt || question }];
  pending = { text: '' }; ctl = new AbortController();
  $('#askBtn').textContent = 'Stop'; render(true);
  try {
    const { text, truncated } = await sampleFn(input, { cache: false, signal: ctl.signal, onText: ({ text }) => { pending.text = text; const el = $('#pendingMsg'); if (el) { el.classList.remove('thinking'); el.innerHTML = md(text); stream.scrollTop = stream.scrollHeight; } } });
    pending = null; logPush({ t: 'a', text: text + (truncated ? '\n\n(Cut short. Ask me to continue.)' : '') });
  } catch (e) {
    const partial = e && e.text; pending = null;
    if (e && e.code === 'cancelled') { if (partial) logPush({ t: 'a', text: partial + '\n\n(Stopped.)' }); }
    else if (e && ['not_granted', 'sampling_disabled', 'not_declared', 'capability_disabled', 'capability_removed'].includes(e.code)) { sampleFn = null; logPush({ t: 'a', text: notesAnswer(question, ctx) }); }
    else if (e && e.code === 'rate_limited') logPush({ t: 'aerr', text: 'Too many questions in a short time. Wait a minute, then ask again.' });
    else { if (partial) logPush({ t: 'a', text: partial + '\n\n(Interrupted.)' }); else logPush({ t: 'a', text: notesAnswer(question, ctx) }); }
  }
  $('#askBtn').textContent = 'Ask'; render(true);
}
function reviewQuery() {
  const c = concept(S.cur), p = P(S.cur), t = c.tasks[p.task];
  let verdict = 'not checked yet';
  if (ready) { const d = fresh(); const res = runOn(d, ta.value); d.close(); const r = compare(res, expectedFor(S.cur + ':' + p.task, t.sol), t.ordered); verdict = r.ok ? 'CORRECT (result matches the expected answer exactly)' : 'NOT YET CORRECT: ' + r.text; }
  askSona('Review my query', { display: 'Review my query', prompt: `Please review my query for the current task like a friendly interviewer would. The automatic checker says: ${verdict}. Tell me (1) whether the logic is right and, if not, where it goes wrong without rewriting the whole thing, (2) one thing about readability or style, (3) any edge case worth thinking about (NULLs, ties, duplicates from joins). Under 130 words.` });
}
$('#askForm').addEventListener('submit', e => { e.preventDefault(); if (pending) { ctl?.abort(); return; } const v = $('#askBox').value; $('#askBox').value = ''; autoGrow(); askSona(v); });
const autoGrow = () => { const b = $('#askBox'); b.style.height = 'auto'; b.style.height = Math.min(b.scrollHeight, 120) + 'px'; };
$('#askBox').addEventListener('input', autoGrow);
$('#askBox').addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); $('#askForm').requestSubmit(); } });

// ---------------- drawers ----------------
function openDrawer(title, html) { $('#drawerTitle').textContent = title; $('#drawerBody').innerHTML = html; $('#drawer').hidden = false; $('#scrim').hidden = false; $('#drawerClose').focus(); }
function closeDrawer() { $('#drawer').hidden = true; $('#scrim').hidden = true; }
$('#drawerClose').onclick = closeDrawer; $('#scrim').onclick = closeDrawer;
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('#drawer').hidden) closeDrawer(); });
function outlineHTML() {
  let h = '';
  for (let d = 1; d <= DAYS_N; d++) {
    const list = COURSE.filter(c => c.day === d), mins = list.reduce((a, c) => a + c.min + 10, 0);
    h += `<div class="dsec">Day ${d} · about ${Math.round(mins / 15) / 4} hours</div>` + list.map(c => {
      const p = S.p[c.id], ok = unlocked(c.id), st = p?.done ? 'done' : p && (p.beat > 1 || p.task >= 0) ? 'part' : '';
      const sv = p ? Object.keys(p.solved).length : 0;
      return `<button type="button" class="oitem" data-go="${c.id}" aria-current="${c.id === S.cur}" ${ok ? '' : 'disabled'}><span class="st ${st}">${st === 'done' ? '✓' : ok ? '' : '<span class="lock">🔒</span>'}</span><span><b>${esc(c.title)}</b><small>${c.tasks.length} tasks · ${quizOf(c).length}-question quiz${sv ? ` · ${sv} solved` : ''}</small></span><span class="mins">${c.min + 10}m</span></button>`;
    }).join('');
  }
  h += `<div class="dsec">Day 7 · final exam</div><button type="button" class="oitem" data-go="${EXAM_ID}" ${allDone() ? '' : 'disabled'}><span class="st ${S.exam.cert ? 'done' : ''}">${S.exam.cert ? '✓' : allDone() ? '' : '<span class="lock">🔒</span>'}</span><span><b>Final exam</b><small>${NQ} questions · ${EXAM.minutes} minutes · pass at ${EXAM.pass * 100}%${S.exam.cert ? ` · passed with ${S.exam.cert.score}%` : ''}</small></span><span class="mins">${EXAM.minutes}m</span></button>`;
  h += `<div class="restart"><b>Start over</b><p>Clears all progress, answers, chat and exam results, and rebuilds the practice data.</p><div class="row" id="restartRow"><button class="btn" type="button" id="restartAsk">Start the course over</button></div></div>`;
  return h;
}
$('#outlineBtn').onclick = () => openDrawer('Outline', outlineHTML());
$('#drawerBody').addEventListener('click', e => {
  const g = e.target.closest('[data-go]'); if (g && !g.disabled) return goConcept(g.dataset.go);
  const pk = e.target.closest('[data-peek]'); if (pk) { closeDrawer(); setSQL(`SELECT * FROM ${pk.dataset.peek} LIMIT 20;`); run(); return; }
  if (e.target.id === 'restartAsk') { $('#restartRow').innerHTML = `<span>Erase everything?</span><button class="btn danger" type="button" id="restartYes">Yes, start over</button><button class="btn ghost" type="button" id="restartNo">Cancel</button>`; $('#restartYes').focus(); }
  if (e.target.id === 'restartNo') openDrawer('Outline', outlineHTML());
  if (e.target.id === 'restartYes') { S = blank(); save(); if (ready) buildMain(); for (const k in expCache) delete expCache[k]; clearCertArea(); goConcept(COURSE[0].id); }
});
$('#tablesBtn').onclick = () => {
  const counts = {};
  if (ready) SCHEMA.forEach(g => g.tables.forEach(t => { try { counts[t.name] = db.exec(`SELECT COUNT(*) FROM ${t.name}`)[0].values[0][0]; } catch (e) { counts[t.name] = '–'; } }));
  openDrawer('Tables', SCHEMA.map(g => `<div class="dsec">${g.group}</div>` + g.tables.map(t => `<div class="tbl"><div class="tbl-h"><b>${t.name}</b><span class="kbd">${counts[t.name] ?? '…'} rows</span>${S.cur === EXAM_ID ? '' : `<button type="button" data-peek="${t.name}">Preview</button>`}</div><ul class="cols">${t.cols.map(c => `<li><span class="${c[2] ? 'pk' : ''}">${c[0]}${c[2] ? ' (key)' : ''}</span><span class="t">${esc(c[1])}</span></li>`).join('')}</ul><p>${t.note}</p></div>`).join('')).join(''));
};
$('#runBtn').onclick = run; $('#checkBtn').onclick = check; $('#reviewBtn').onclick = reviewQuery;
$('#resetBtn').onclick = () => { if (!ready) return; buildMain(); setFb('info', 'Practice data rebuilt from scratch.'); $('#results').innerHTML = ''; };



// ================= ASK SQL CHATBOX =================
const ALL_NOTES = NOTES.concat(NOTES_PLUS);
const STARTERS = ['What is the difference between WHERE and HAVING?', 'How do I find duplicate rows?', 'LEFT JOIN vs INNER JOIN?', 'How do window functions work?', 'How do I calculate a median?', 'What is a CTE?'];
const STOP = new Set('a an the is are was what how do does i you to of in on for with and or vs versus between can my me it this that which why when should use using sql query queries difference explain table tables get make work does get'.split(' '));
const stem = w => w.replace(/(ies)$/, 'y').replace(/(ing|es|s)$/, '');
const DF = {}; ALL_NOTES.forEach(n => new Set(n.k.split(' ').map(stem)).forEach(k => { DF[k] = (DF[k] || 0) + 1; }));
function searchNotes(q) {
  const words = q.toLowerCase().replace(/[^a-z0-9_\s]/g, ' ').split(/\s+/).filter(w => w && !STOP.has(w)).map(stem);
  if (!words.length) return [];
  const idf = k => Math.log(1 + ALL_NOTES.length / (DF[k] || 1));
  return ALL_NOTES.map(n => {
    const keys = n.k.split(' ').map(stem); let sc = 0;
    words.forEach(w => { if (keys.includes(w)) sc += idf(w); else if (w.length > 3) { const k = keys.find(k => k.length > 3 && (k.startsWith(w) || w.startsWith(k))); if (k) sc += idf(k) * 0.4; } });
    return { n, sc };
  }).filter(x => x.sc > 0).sort((x, y) => y.sc - x.sc);
}
const firstLine = n => n.k.split(' ').slice(0, 3).join(' ');
const CHAT_RULES = `You are Sona, a friendly SQL expert inside "SQL in Seven", a free SQL course. Answer any question about SQL and databases: syntax, concepts, any dialect (SQLite, Postgres, MySQL, SQL Server, Oracle, Snowflake, BigQuery), performance, data modelling, interview questions and analytics patterns. Be accurate and concise: under about 180 words unless the person asks for more. Put SQL in \`\`\`sql fenced blocks; when the dialect matters, say which one you're using, defaulting to standard SQL that also runs in SQLite. The course's practice tables, if an example helps: ${SCHEMA_TEXT.replace(/\n/g, '; ')}. No headings. If a question isn't about SQL or data, answer in one line and offer to help with SQL.`;
let chatPending = null, chatCtl = null;
if (!S.chat) S.chat = [];
function renderChat() {
  const b = $('#chatBody'); let h = '';
  if (!S.chat.length) h += `<div class="cm bot"><p>Hi, I'm Sona. Ask me anything about SQL: syntax, concepts, errors, interview questions or how to write a query in a particular database.</p></div><div class="chips">${STARTERS.map(t => `<button type="button" data-chip="${esc(t)}">${esc(t)}</button>`).join('')}</div>`;
  S.chat.forEach(m => {
    if (m.r === 'u') h += `<div class="cm me">${esc(m.t)}</div>`;
    else { h += `<div class="cm bot">${md(m.t)}</div>`; if (m.rel && m.rel.length) h += `<div class="chips">${m.rel.map(t => `<button type="button" data-chip="${esc(t)}">Related: ${esc(t)}</button>`).join('')}</div>`; }
  });
  if (chatPending) h += `<div class="cm bot ${chatPending.text ? '' : 'thinking'}" id="chatPend">${chatPending.text ? md(chatPending.text) : 'Thinking…'}</div>`;
  b.innerHTML = h; b.scrollTop = b.scrollHeight;
  $('#chatSend').textContent = chatPending ? 'Stop' : 'Send';
}
function openChat(on) {
  $('#chat').hidden = !on; $('#chatFab').hidden = on;
  if (on) { renderChat(); setTimeout(() => $('#chatBox').focus(), 30); }
}
async function chatAsk(q) {
  q = q.trim(); if (!q || chatPending) return;
  if (S.cur === EXAM_ID && S.exam.attempt && !S.exam.attempt.done) { S.chat.push({ r: 'u', t: q }, { r: 'a', t: 'The chat is paused while your final exam is in progress. It comes back as soon as you submit.' }); save(); renderChat(); return; }
  const prior = S.chat.slice(-10).map(m => ({ role: m.r === 'u' ? 'user' : 'assistant', content: m.t }));
  S.chat.push({ r: 'u', t: q }); save();
  if (sampleFn) {
    chatPending = { text: '' }; chatCtl = new AbortController(); renderChat();
    try {
      const { text, truncated } = await sampleFn([{ role: 'user', content: CHAT_RULES }, ...prior, { role: 'user', content: q }], { cache: false, signal: chatCtl.signal, onText: ({ text }) => { chatPending.text = text; const el = $('#chatPend'); if (el) { el.classList.remove('thinking'); el.innerHTML = md(text); $('#chatBody').scrollTop = $('#chatBody').scrollHeight; } } });
      chatPending = null; S.chat.push({ r: 'a', t: text + (truncated ? '\n\n(Cut short. Ask me to continue.)' : '') });
    } catch (e) {
      const partial = e && e.text; chatPending = null;
      if (e && e.code === 'cancelled') { if (partial) S.chat.push({ r: 'a', t: partial + '\n\n(Stopped.)' }); else S.chat.pop(); }
      else if (e && e.code === 'rate_limited') S.chat.push({ r: 'a', t: 'Too many questions in a short time. Wait a minute, then ask again.' });
      else { if (['not_granted', 'sampling_disabled', 'not_declared', 'capability_disabled', 'capability_removed'].includes(e && e.code)) sampleFn = null; S.chat.push(offlineReply(q)); }
    }
  } else S.chat.push(offlineReply(q));
  if (S.chat.length > 60) S.chat = S.chat.slice(-60);
  save(); renderChat();
}
function offlineReply(q) {
  const hits = searchNotes(q);
  if (!hits.length) return { r: 'a', t: `I don't have a ready answer for that one. Try naming the SQL idea you're stuck on, like "GROUP BY", "LEFT JOIN", "NULL", "window functions", "median", "duplicates" or "date difference in BigQuery", and I'll explain it with an example.` };
  return { r: 'a', t: hits[0].n.a, rel: hits.slice(1, 3).filter(h => h.sc >= hits[0].sc * 0.6).map(h => firstLine(h.n)) };
}
$('#chatFab').onclick = () => openChat(true);
$('#chatClose').onclick = () => openChat(false);
$('#chatClear').onclick = () => { if (chatPending) chatCtl?.abort(); S.chat = []; save(); renderChat(); };
$('#chatBody').addEventListener('click', e => {
  const c = e.target.closest('[data-chip]'); if (c) { const t = c.dataset.chip; chatAsk(/\?$/.test(t) ? t : t); return; }
  const l = e.target.closest('button[data-load]');
  if (l) { if (S.cur === EXAM_ID) return; setSQL(l.dataset.load); setFb('info', 'Loaded into the editor. Press Run.'); $('#runBtn').classList.add('nudge'); showIntro(false); if (window.matchMedia('(max-width:600px)').matches) openChat(false); }
});
$('#chatForm').addEventListener('submit', e => { e.preventDefault(); if (chatPending) { chatCtl?.abort(); return; } const v = $('#chatBox').value; $('#chatBox').value = ''; $('#chatBox').style.height = 'auto'; chatAsk(v); });
$('#chatBox').addEventListener('input', () => { const b = $('#chatBox'); b.style.height = 'auto'; b.style.height = Math.min(b.scrollHeight, 110) + 'px'; });
$('#chatBox').addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); $('#chatForm').requestSubmit(); } });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('#chat').hidden && $('#drawer').hidden) openChat(false); });

// ================= INTRO PAGE =================
const WEEK_PLAN = [1, 2, 3, 4, 5, 6, 7].map(d => ({ d, list: COURSE.filter(c => c.day === d) }));
const DAY_THEME = { 1: 'Read and filter', 2: 'Summarise data', 3: 'Combine tables', 4: 'Dates, subqueries, CTEs', 5: 'Window functions', 6: 'Metrics and internals', 7: 'Interview and exam' };
function fillIntro() {
  $('#introWeek').innerHTML = WEEK_PLAN.map(w => `<div class="${w.d === 7 ? 'last' : ''}"><span class="d">Day ${w.d}</span><span class="t">${DAY_THEME[w.d]}</span><ul>${w.list.map(c => `<li>${esc(c.title)}</li>`).join('')}${w.d === 7 ? '<li><b>Final exam and certificate</b></li>' : ''}</ul></div>`).join('');
  const started = Object.keys(S.p).some(id => { const p = S.p[id]; return p.beat > 1 || p.task >= 0 || p.done; });
  const label = started ? 'Continue where you left off' : 'Start Day 1';
  $('#introStart').textContent = label; $('#introStart2').textContent = label;
  $('#introSkip').hidden = started;
  if (!$('#introCert').src) {
    const cv = document.createElement('canvas');
    drawCertificate(cv, { name: 'Your Name Here', score: 85, date: Date.now(), id: 'S7-SAMPLE' }).then(() => { $('#introCert').src = cv.toDataURL('image/png'); });
  }
}
function showIntro(on) {
  $('#intro').hidden = !on;
  if (on) { fillIntro(); $('#intro').scrollTop = 0; $('#introStart').focus({ preventScroll: true }); }
  else { S.seenIntro = true; save(); }
}
['introStart', 'introStart2', 'introSkip'].forEach(id => $('#' + id).onclick = () => showIntro(false));
$('#introBtn').onclick = () => { closeDrawer(); showIntro(true); };

// ---------------- boot ----------------
function setEngine(cls, t) { const e = $('#engine'); e.className = 'engine ' + cls; e.lastElementChild.textContent = t; }
const startId = (location.hash || '').slice(1);
if (!S.seenIntro || startId === 'intro') showIntro(true);
if (startId === EXAM_ID && allDone()) goExam(); else goConcept(unlocked(S.cur) || S.cur === EXAM_ID ? S.cur : COURSE[0].id);
if (typeof initSqlJs !== 'function') setEngine('err', 'SQL engine failed to load. Refresh.');
else initSqlJs().then(x => { SQLJS = x; buildMain(); ready = true; setEngine('ok', 'SQLite ready'); if (S.cur === EXAM_ID) renderExam(false); }).catch(() => setEngine('err', 'Engine error'));
(async () => {
  if (!(window.claude && typeof claude.use === 'function')) return;
  inClaude = true;
  try { sampleFn = await claude.use('sample'); } catch (e) { sampleFn = null; }
  try { downloadsApi = await claude.use('downloads'); } catch (e) { downloadsApi = null; }
  if (S.cur !== EXAM_ID) render(false); else if (S.exam.cert?.name) renderCertArea();
})();
