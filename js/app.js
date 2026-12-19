{
// ===== data & store
const N = WORDS.length, SET = 50, SETS = Math.ceil(N / SET), EXAM_N = 30, TOPN = TOPICS.length;
const XSTART = N; XWORDS.forEach(x => WORDS.push(x));
const MYSTART = WORDS.length;
const PH = [], EX = []; for (let i = XSTART; i < MYSTART; i++) (WORDS[i].k === 'ph' ? PH : EX).push(i);
const app = document.getElementById('app');
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const KEY = 'eng2500-v1';
let store = {};
try { store = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { store = {}; }
['st','learn','srs','days','vb','dr'].forEach(k => store[k] = store[k] || {});
store.my = store.my || []; store.runs = store.runs || []; store.opt = Object.assign({shuffle:true, goal:20}, store.opt || {});
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) {} };
function loadMy(){ WORDS.length = MYSTART; store.my.forEach(m => WORDS.push({w:m.w, t:m.t, e:m.e || '', k:'my', u:m.u})); }
loadMy();
const myIds = () => WORDS.map((_, i) => i).filter(i => i >= MYSTART);
const K = id => id >= MYSTART ? 'm' + WORDS[id].u : id;
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const plural = (n, a, b, c) => { const m = n % 10, h = n % 100; return m === 1 && h !== 11 ? a : m >= 2 && m <= 4 && (h < 12 || h > 14) ? b : c; };
const ww = n => n + ' ' + plural(n, 'слово', 'слова', 'слов');
const dd = n => n + ' ' + plural(n, 'день', 'дня', 'дней');
const ids = () => WORDS.slice(0, N).map((_, i) => i);
const setIds = s => ids().slice(s * SET, (s + 1) * SET);
const stOf = id => store.st[K(id)];
const seen = id => { const v = stOf(id); return v && (v[0] + v[1]) > 0; };
const seenCount = () => ids().filter(seen).length;
const wrongAll = () => WORDS.map((_, i) => i).filter(i => (stOf(i) || [0,0,0])[2]);
const known = id => { const v = stOf(id); return v && v[0] >= 2 && !v[2]; };
const view = (html, cls = '') => { app.className = cls; app.innerHTML = html; window.scrollTo(0, 0); };
const back = (t = '‹ Меню', go = 'home') => `<button class="back" data-go="${go}">${t}</button>`;
const bar = p => `<div class="bar"><i style="width:${Math.min(100, p)}%"></i></div>`;
const COL = ['#007aff','#ff9500','#af52de','#ff3b30','#34c759','#5856d6','#ff2d55','#00c7be','#a2845e','#30b0c7'];
const pron = x => x.p ? `<span class="ipa">[${esc(x.p)}]</span>` : '';

// ===== day, goal, streak, spaced repetition
const today = () => { const d = new Date(); return Math.floor((d.getTime() - d.getTimezoneOffset() * 60000) / 864e5); };
const INT = [0, 1, 2, 4, 7, 15, 30, 60];
function tick(){ const t = today(); store.days[t] = (store.days[t] || 0) + 1; }
function streak(){
  const t = today(), g = store.opt.goal; let s = 0, d = (store.days[t] || 0) >= g ? t : t - 1;
  while ((store.days[d] || 0) >= g) { s++; d--; }
  return s;
}
function record(id, ok){
  const k = K(id), st = store.st[k] || [0,0,0];
  if (ok) { st[0]++; st[2] = 0; } else { st[1]++; st[2] = 1; }
  store.st[k] = st;
  const r = store.srs[k] || {b:0, d:today()};
  if (ok) { r.b = Math.min(r.b + 1, INT.length - 1); r.d = today() + INT[r.b]; } else { r.b = 0; r.d = today(); }
  store.srs[k] = r;
  tick(); save();
}
function logRun(r, n){ if (!n || !S || !S.t0) return; store.runs.push({d:today(), pc:Math.round(r / n * 100), s:Math.round((Date.now() - S.t0) / 1000)}); store.runs = store.runs.slice(-300); save(); }
const dueIds = () => { const t = today(); return WORDS.map((_, i) => i).filter(i => { const r = store.srs[K(i)]; return r && r.d <= t; }); };

// ===== home
let confirmReset = false, ORIGIN = 'home';
function home(){
  S = null; confirmReset = false; ORIGIN = 'home';
  const sc = seenCount(), w = wrongAll().length, kn = ids().filter(known).length, due = dueIds().length;
  const tday = store.days[today()] || 0, g = store.opt.goal, stk = streak();
  const G = [
    ['words', 'Слова', [
      ['learn', 'Учить слова', `${SETS} наборов по ${SET} слов, с примерами`],
      ['topics', 'Слова по темам', `${TOPN} тем: город, дом, еда, семья и другие`],
      ['phrasal', 'Фразовые глаголы', `${PH.length}: give up, look for, take care of…`],
      ['expr', 'Выражения', `${EX.length} разговорных фраз и идиом`],
      ['my', 'Мои слова', store.my.length ? ww(store.my.length) : 'Добавляй слова из фильмов и книг']]],
    ['gram', 'Грамматика', [
      ['rules', 'Правила и упражнения', `${RULES.length} тем грамматики, ${DRILLS.length} заданий`],
      ['verbs', 'Неправильные глаголы', `${VERBS.length} глаголов: 2-я и 3-я формы`],
      ['build', 'Собери предложение', 'Расставь слова в правильном порядке']]]
  ];
  const tab = G.some(g => g[0] === store.opt.tab) ? store.opt.tab : 'words', cur = G.find(g => g[0] === tab);
  view(`
  <header class="hd"><h1>English 2500</h1><p>2500 самых частых английских слов</p></header>
  <div class="hg"><div class="hcol">
  <button class="bigc" data-go="tests"><span class="bi"><svg viewBox="0 0 24 24" width="30" height="30" aria-hidden="true"><path fill="#fff" d="M5 4h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-7l-4.5 3.5V17H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z"/><text x="12" y="14.2" text-anchor="middle" font-size="10" font-weight="800" fill="#2f6fe0" font-family="-apple-system,Arial,sans-serif">?</text></svg></span><span class="bch">›</span>
    <b>Тесты</b><small>${store.runs.length ? 'Пройдено: ' + store.runs.length + ' · ' : ''}7 режимов, экзамен, статистика</small></button>
  <section class="hero">
    <div class="goal"><div><span>Сегодня</span><b>${tday}<small> / ${g}</small></b></div><div class="stk"><span>Серия</span><b>${stk}<small> ${plural(stk, 'день', 'дня', 'дней')}</small></b></div></div>
    ${bar(tday / g * 100)}
    <button class="due ${due ? '' : 'off'}" data-go="review" ${due ? '' : 'disabled'}><b>${due ? 'Повторить сегодня: ' + ww(due) : 'На сегодня повторять нечего'}</b><small>${due ? 'Интервальное повторение: слова возвращаются, пока не запомнятся' : 'Учи новые слова — они появятся здесь для повтора'}</small></button>
  </section>
  <section class="box qd" id="wod"></section>
  </div><div class="hcol">
  <div class="seg" role="radiogroup" aria-label="Раздел">${G.map(([k, t]) => `<label class="sg ${k === tab ? 'on' : ''}"><input type="radio" name="tab" value="${k}" ${k === tab ? 'checked' : ''}><span>${t}</span></label>`).join('')}</div>
  <h2 class="sh">${cur[1]}</h2>
  <nav class="menu m2">${cur[2].map(([go, t, d, off], i) => `<button class="mi" data-go="${go}" ${off ? 'disabled' : ''}><span class="no" style="background:${COL[(G.indexOf(cur) * 4 + i) % COL.length]}">${i + 1}</span><span class="mt"><b>${t}</b><small>${d}</small></span><span class="ar">›</span></button>`).join('')}</nav>
  <section class="box set">
    <h2>Настройки</h2>
    <label class="cb">Дневная цель
      <select id="goal">${[10, 20, 30, 50, 100].map(v => `<option value="${v}" ${v === g ? 'selected' : ''}>${v} ответов</option>`).join('')}</select></label>
    <label class="cb"><input type="checkbox" id="shuf" ${store.opt.shuffle ? 'checked' : ''}> Перемешивать слова в наборе</label>
    <p class="mut">Цель — сколько ответов дать за день. Серия растёт, если цель выполнена день за днём. Прогресс хранится в этом браузере.</p>
    <button class="btn" data-go="reset">Сбросить прогресс</button>
  </section>
  </div></div>`, 'wide');
  $$('input[name=tab]').forEach(r => r.onchange = () => { store.opt.tab = r.value; save(); const y = window.scrollY; home(); window.scrollTo(0, y); });
  $('#shuf').onchange = e => { store.opt.shuffle = e.target.checked; save(); };
  $('#goal').onchange = e => { store.opt.goal = +e.target.value; save(); home(); };
  const d = new Date(), i = ((d.getFullYear() * 372 + d.getMonth() * 31 + d.getDate()) * 7919) % 1500, x = WORDS[i];
  $('#wod').innerHTML = `<div class="qdh"><h2>Слово дня</h2><span>№ ${i + 1}</span></div><div class="wd"><b>${esc(x.w)}</b> ${pron(x)}<span>${esc(x.t)}</span><em>${esc(x.e)}</em></div>`;
}
function tests(){
  S = null; ORIGIN = 'tests';
  const sc = seenCount(), w = wrongAll().length, kn = ids().filter(known).length, due = dueIds().length;
  const M = [
    ['review', 'Повторение на сегодня', due ? ww(due) + ' по интервальному повторению' : 'Сегодня повторять нечего', !due],
    ['exam', 'Экзамен', `${EXAM_N} случайных слов из всех ${N}`],
    ['enru', 'Английский → русский', 'Выбери правильный перевод'],
    ['ruen', 'Русский → английский', 'Выбери английское слово'],
    ['type', 'Напиши слово', 'Видишь перевод — печатаешь слово сам'],
    ['cards', 'Карточки', 'Слово, нажми — перевод'],
    ['wrong', 'Работа над ошибками', w ? ww(w) + ' на повтор' : 'Ошибок пока нет', !w]
  ];
  const last = store.runs.slice(-5).reverse();
  view(`<div class="top">${back()}<span class="tag">Тесты</span><span class="cnt"></span></div>
  <div class="hrow"><h1 class="h">Тесты</h1><button class="btn solid start" data-go="start" title="${due ? 'Повторение: ' + ww(due) : 'Экзамен: ' + EXAM_N + ' случайных слов'}">Начать тест</button></div>
  ${dash(sc, kn, w)}
  <div class="tg"><div class="tcol">
  ${calendar()}
  ${stages()}
  ${hardest()}
  </div><div class="tcol">
  <h2 class="sh first">Режимы</h2>
  <nav class="menu m2">${M.map(([go, t, d, off], i) => `<button class="mi" data-go="${go}" ${off ? 'disabled' : ''}><span class="no" style="background:${COL[i % COL.length]}">${i + 1}</span><span class="mt"><b>${t}</b><small>${d}</small></span><span class="ar">›</span></button>`).join('')}</nav>
  ${last.length ? `<h2 class="sh">Последние тесты</h2><div class="wl">${last.map(r => `<div class="wr hist"><div class="wt"><b>${r.pc}%</b><span>${(() => { const d = today() - r.d; return d === 0 ? 'сегодня' : d === 1 ? 'вчера' : d + ' ' + plural(d, 'день', 'дня', 'дней') + ' назад'; })()}</span></div><i class="mini"><i style="width:${r.pc}%"></i></i></div>`).join('')}</div>` : ''}
  </div></div>`, 'wide');
}

function calendar(){
  const t = today(), g = store.opt.goal, W = 18;
  const wd = d => (new Date(d * 864e5).getUTCDay() + 6) % 7;
  const end = t + (6 - wd(t)), start = end - W * 7 + 1;
  let cells = '', active = 0, total = 0;
  for (let d = start; d <= end; d++) {
    const c = store.days[d] || 0, fut = d > t;
    if (!fut && c) { active++; total += c; }
    const lv = fut ? 'f' : !c ? 0 : c < g / 2 ? 1 : c < g ? 2 : c < g * 2 ? 3 : 4;
    const date = new Date(d * 864e5).toLocaleDateString('ru-RU', {day:'numeric', month:'short', timeZone:'UTC'});
    cells += `<i class="l${lv}${d === t ? ' td' : ''}" title="${date}: ${c} ${plural(c, 'ответ', 'ответа', 'ответов')}"></i>`;
  }
  const mon = []; for (let w = 0; w < W; w++) { const d = start + w * 7, dt = new Date(d * 864e5); mon.push(dt.getUTCDate() <= 7 ? dt.toLocaleDateString('ru-RU', {month:'short', timeZone:'UTC'}).replace('.', '') : ''); }
  return `<section class="box an"><h2>Активность</h2>
    <p class="mut">Занимался ${dd(active)} из последних ${W * 7} · ${total} ${plural(total, 'ответ', 'ответа', 'ответов')} · серия ${dd(streak())}</p>
    <div class="calw"><div class="cmon">${mon.map(m => `<span>${m}</span>`).join('')}</div>
    <div class="cal"><div class="cwd"><span>пн</span><span></span><span>ср</span><span></span><span>пт</span><span></span><span>вс</span></div><div class="cg">${cells}</div></div></div>
    <div class="clg"><span>меньше</span><i class="l0"></i><i class="l1"></i><i class="l2"></i><i class="l3"></i><i class="l4"></i><span>больше</span><span class="cgl">цель ${g} в день</span></div>
  </section>`;
}
function stages(){
  const st = [0, 0, 0, 0, 0];
  ids().forEach(i => { if (!seen(i)) return st[0]++; const r = store.srs[K(i)], b = r ? r.b : 0; st[b <= 1 ? 1 : b <= 4 ? 2 : b <= 6 ? 3 : 4]++; });
  const L = [['Новые', 'не встречались', 's0'], ['Изучаю', 'только начал', 's1'], ['Повторяю', 'повтор до недели', 's2'], ['Закреплено', 'повтор до месяца', 's3'], ['Выучено', 'повтор раз в 2 месяца', 's4']];
  return `<section class="box an"><h2>Стадии запоминания</h2>
    <p class="mut">Слово переходит на следующую стадию после верного ответа в повторении и откатывается назад после ошибки.</p>
    <div class="stb">${st.map((c, k) => c ? `<i class="${L[k][2]}" style="flex:${c}"></i>` : '').join('')}</div>
    <div class="stl">${L.map(([n, d, c], k) => `<div><i class="${c}"></i><b>${st[k]}</b><span>${n}</span><small>${d}</small></div>`).join('')}</div>
  </section>`;
}
const hardIds = () => WORDS.map((_, i) => i).filter(i => { const v = stOf(i); return v && v[1] > 0; })
  .sort((a, b) => { const x = stOf(a), y = stOf(b); return y[1] - x[1] || (x[0] / (x[0] + x[1])) - (y[0] / (y[0] + y[1])); }).slice(0, 20);
function hardest(){
  const L = hardIds();
  if (!L.length) return `<section class="box an"><h2>Самые трудные слова</h2><p class="mut">Пока ошибок нет. Здесь появятся слова, в которых ты ошибаешься чаще всего.</p></section>`;
  return `<section class="box an"><h2>Самые трудные слова</h2>
    <p class="mut">Топ-${L.length} по числу ошибок. Обычно именно они дают большую часть промахов.</p>
    <button class="btn solid wide" data-go="hard">Тренировать только их</button>
    <details class="dd"><summary>Показать слова (${L.length})</summary>
    <div class="hl2">${L.map((id, k) => { const x = WORDS[id], v = stOf(id), pc = Math.round(v[0] / (v[0] + v[1]) * 100);
      return `<div class="hr"><span class="hn">${k + 1}</span><div class="wt"><b>${esc(x.w)}</b><span>${esc(x.t)}</span></div><div class="hs2"><b>${v[1]}</b><small>${plural(v[1], 'ошибка', 'ошибки', 'ошибок')} · ${pc}% верно</small></div></div>`; }).join('')}</div></details>
  </section>`;
}
function dash(sc, kn, w){
  const R = store.runs, n = R.length, avg = n ? Math.round(R.reduce((a, r) => a + r.pc, 0) / n) : 0;
  const ready = Math.round((kn + (sc - kn) * .3) / N * 100), C = 2 * Math.PI * 22;
  return `<section class="dash">
    <div class="dc"><span>Пройдено тестов</span><b class="w">${n}</b></div>
    <div class="dc"><span>Средний балл</span><div class="ring"><svg viewBox="0 0 54 54" aria-hidden="true"><circle cx="27" cy="27" r="22" class="rb"/>${avg ? `<circle cx="27" cy="27" r="22" class="rf" stroke-dasharray="${C * avg / 100} ${C}"/>` : ''}</svg><b>${avg}</b><em>из 100</em></div></div>
    <div class="dc dcw"><span>Готовность</span><b class="o">${ready}%</b><p class="dn">Знаю твёрдо ${kn} из ${N} слов · встретилось ${sc}. Слово выучено, если ответил верно минимум 2 раза и последний ответ верный.</p></div>
    <div class="dc dcw"><span>Ошибки в словах</span><b class="o">${w}</b>${w ? '<button class="dl" data-go="wrong">Работа над ошибками ›</button>' : ''}</div>
  </section>`;
}
function resetAll(btn){
  if (!confirmReset) { confirmReset = true; btn.textContent = 'Нажми ещё раз, чтобы стереть всё'; return; }
  ['st','learn','srs','days','vb','dr'].forEach(k => store[k] = {}); store.runs = []; save(); home();
}

// ===== set picker
const MODE = {enru:'Английский → русский', ruen:'Русский → английский', cards:'Карточки', learn:'Учить слова', type:'Напиши слово'};
function pick(mode){
  S = null;
  view(`<div class="top">${mode === 'learn' ? back() : back('‹ Тесты', 'tests')}<span class="tag">${MODE[mode]}</span><span class="cnt"></span></div>
  <h1 class="h">Выбери набор</h1>
  <p class="mut pad">Наборы идут от самых частых слов к более редким.</p>
  <div class="tix">
    ${mode !== 'learn' ? `<button class="tk wide2" data-set="-2" data-m="${mode}"><b>Новые</b><span>20 слов, которые ещё не встречались</span></button>` : ''}
    ${Array.from({length:SETS}, (_, s) => {
      const L = setIds(s), sn = L.filter(seen).length, kn = L.filter(known).length;
      return `<button class="tk ${kn === L.length ? 'ok' : ''}" data-set="${s}" data-m="${mode}"><b>${s + 1}</b><span>${s * SET + 1}–${s * SET + L.length}</span>${sn ? `<i class="mini"><i style="width:${kn / L.length * 100}%"></i></i>` : ''}</button>`;
    }).join('')}
  </div>`, 'mid');
}
function openSet(mode, s){
  if (mode === 'learn') return learn(s);
  let L = s === -2 ? ids().filter(i => !seen(i)).slice(0, 20) : setIds(s);
  if (store.opt.shuffle || s === -2) L = shuffle(L);
  const title = s === -2 ? 'Новые слова' : 'Набор ' + (s + 1);
  if (mode === 'cards') return cards(L, title);
  quiz(L, mode, title);
}

// ===== quiz engine (choose / type)
let S = null;
function distractors(id, field, pool){
  const right = WORDS[id][field].toLowerCase();
  if (pool && pool.length > 4) { const c = shuffle(pool).filter(j => j !== id && WORDS[j][field].toLowerCase() !== right); if (c.length >= 3) return c.slice(0, 3); }
  const base = id < N ? [Math.max(0, id - 300), Math.min(N, id + 300)] : [0, N];
  const out = [], used = new Set([right]); let guard = 0;
  while (out.length < 3 && guard++ < 300) {
    const j = base[0] + Math.floor(Math.random() * (base[1] - base[0])), v = WORDS[j][field].toLowerCase();
    if (j !== id && !used.has(v)) { used.add(v); out.push(j); }
  }
  return out;
}
function quiz(list, mode, title, pool){
  if (!list.length) return home();
  S = {list, mode, title, i:0, ans:{}, opts:{}, dir:{}, pool, t0:Date.now()};
  list.forEach(id => {
    let dir = mode;
    if (mode === 'exam') dir = Math.random() < .5 ? 'enru' : 'ruen';
    else if (mode === 'review') dir = ['enru', 'ruen', 'type'][Math.floor(Math.random() * 3)];
    else if (mode === 'wrong') dir = Math.random() < .5 ? 'enru' : 'type';
    S.dir[id] = dir;
    if (dir !== 'type') S.opts[id] = shuffle([id, ...distractors(id, dir === 'enru' ? 't' : 'w', pool)]);
  });
  show();
}
const norm = s => String(s).toLowerCase().replace(/[’']/g, "'").replace(/[.,!?;:]+$/g, '').replace(/\s+/g, ' ').trim();
function show(){
  const id = S.list[S.i], x = WORDS[id], n = S.list.length, a = S.ans[id], done = a !== undefined, dir = S.dir[id];
  const top = `<div class="top">${back('‹ Выйти', ORIGIN)}<span class="tag">${esc(S.title)}</span><span class="cnt">${Object.keys(S.ans).length}/${n}</span></div>${bar(Object.keys(S.ans).length / n * 100)}`;
  if (dir === 'type') {
    const ok = done && a === true;
    view(`${top}<p class="qn">Напиши по-английски</p><div class="word"><b class="ru">${esc(x.t)}</b></div>
    <form id="tf" class="tform" autocomplete="off"><input id="ti" class="search big" placeholder="Слово на английском" autocapitalize="off" autocorrect="off" spellcheck="false" ${done ? 'disabled' : ''} value="${done ? esc(S.typed[id] || '') : ''}">
    ${done ? '' : `<div class="row"><button type="button" class="btn" id="hint">Подсказка</button><button class="btn solid">Проверить</button></div><p class="mut pad" id="hn"></p>`}</form>
    <div id="fb">${done ? fb(id, ok) : ''}</div>`);
    if (!done) {
      const inp = $('#ti'); inp.focus();
      let h = 0; $('#hint').onclick = () => { h = Math.min(h + 1, x.w.length); $('#hn').textContent = 'Начинается на: ' + x.w.slice(0, h) + ' · букв: ' + x.w.length; inp.focus(); };
      $('#tf').onsubmit = e => { e.preventDefault(); const v = inp.value; if (!v.trim()) return; S.typed = S.typed || {}; S.typed[id] = v; answer(norm(v) === norm(x.w) ? id : -1); };
    }
    return;
  }
  const field = dir === 'enru' ? 't' : 'w';
  view(`${top}<p class="qn">${dir === 'enru' ? 'Как переводится?' : 'Как по-английски?'}</p>
  <div class="word"><b class="${dir === 'enru' ? 'en' : 'ru'}">${esc(dir === 'enru' ? x.w : x.t)}</b></div>${dir === 'enru' && x.p ? `<p class="vt">[${esc(x.p)}]</p>` : ''}
  <div class="opts">${S.opts[id].map((k, j) => { let c = ''; if (done) c = k === id ? 'ok' : k === a ? 'bad' : 'dim'; return `<button class="opt ${c}" data-k="${k}" ${done ? 'disabled' : ''}><span class="k">${done && k === id ? '✓' : done && k === a ? '✕' : j + 1}</span><span>${esc(WORDS[k][field])}</span></button>`; }).join('')}</div>
  <div id="fb">${done ? fb(id, a === id) : ''}</div>`);
}
function fb(id, ok){
  const x = WORDS[id], last = Object.keys(S.ans).length >= S.list.length;
  return `<div class="fb ${ok ? 'ok' : 'bad'}"><b>${ok ? 'Верно' : 'Неверно'}</b>
    <p><span class="en">${esc(x.w)}</span> ${pron(x)} — ${esc(x.t)}</p>${x.e ? `<p class="exs">${esc(x.e)}</p>` : ''}
    <button class="btn solid wide" id="nx">${last ? 'Показать результат' : 'Дальше'}</button></div>`;
}
function answer(k){
  const id = S.list[S.i]; if (S.ans[id] !== undefined) return;
  const ok = k === id; S.ans[id] = S.dir[id] === 'type' ? ok : k;
  record(id, ok); show();
  $('#fb').scrollIntoView({block:'nearest'}); const nx = $('#nx'); if (nx) nx.focus({preventScroll:true});
}
function next(){ if (S.i + 1 >= S.list.length) return finish(); S.i++; show(); }
function isRight(id){ const a = S.ans[id]; return a === true || a === id; }
function finish(){
  const n = S.list.length, wr = S.list.filter(id => !isRight(id)), r = n - wr.length, pc = Math.round(r / n * 100);
  logRun(r, n);
  view(`<div class="top">${back(ORIGIN === 'tests' ? '‹ Тесты' : '‹ Меню', ORIGIN)}<span class="tag">${esc(S.title)}</span><span class="cnt"></span></div>
  <h1 class="res ${pc >= 70 ? 'ok' : 'bad'}">${pc >= 90 ? 'Отлично' : pc >= 70 ? 'Хорошо' : 'Нужно повторить'}</h1>
  <div class="score">${r}<small> / ${n}</small></div>${bar(pc)}
  <p class="mut pad">Сегодня ответов: ${store.days[today()] || 0} из ${store.opt.goal} · серия ${dd(streak())}</p>
  <div class="row">${wr.length ? `<button class="btn solid" data-go="retry">Повторить ошибки: ${wr.length}</button>` : ''}<button class="btn" data-go="${ORIGIN}">${ORIGIN === 'tests' ? 'К тестам' : 'В меню'}</button></div>
  ${wr.length ? `<h2 class="h2">Слова с ошибками</h2><div class="wl">${wr.map(row).join('')}</div>` : ''}`);
  S.wrongList = wr; S.done = true;
}
const row = id => { const x = WORDS[id]; return `<div class="wr"><div class="wt"><b>${esc(x.w)} ${pron(x)}</b><span>${esc(x.t)}</span>${x.e ? `<em>${esc(x.e)}</em>` : ''}</div></div>`; };
function tag(id){ const v = stOf(id); return !v ? '' : v[2] ? '<em class="pill bad">ошибка</em>' : known(id) ? '<em class="pill ok">знаю</em>' : ''; }

// ===== learn list
const LS = {s:0, q:'', cover:false};
function learn(s){
  S = null; if (s !== undefined) { LS.s = s; LS.q = ''; }
  view(`<div class="top">${back('‹ Наборы', 'learn')}<span class="tag">${LS.q ? 'Поиск' : 'Набор ' + (LS.s + 1)}</span><span class="cnt"></span></div>
  <input id="sq" class="search" type="search" placeholder="Поиск по всем словам" value="${esc(LS.q)}">
  <div class="chips"><button class="chip ${LS.cover ? 'on' : ''}" id="tc">Скрыть перевод</button>
    ${!LS.q && LS.s > 0 ? `<button class="chip" data-ls="${LS.s - 1}">‹ Набор ${LS.s}</button>` : ''}
    ${!LS.q && LS.s + 1 < SETS ? `<button class="chip" data-ls="${LS.s + 1}">Набор ${LS.s + 2} ›</button>` : ''}
    ${!LS.q ? `<button class="chip" data-train="${LS.s}">Проверить набор</button><button class="chip" data-trt="${LS.s}">Написать набор</button>` : ''}</div>
  <div id="ll"></div>`, 'mid');
  $('#sq').oninput = e => { LS.q = e.target.value; listRender(); };
  $('#tc').onclick = () => { LS.cover = !LS.cover; learn(); };
  listRender();
}
function listRender(){
  const q = LS.q.trim().toLowerCase();
  const L = q ? WORDS.map((_, i) => i).filter(i => WORDS[i].w.toLowerCase().includes(q) || WORDS[i].t.toLowerCase().includes(q)).slice(0, 200) : setIds(LS.s);
  $('#ll').innerHTML = L.length ? `<div class="wl">${L.map(id => { const x = WORDS[id];
    return `<div class="wr"><div class="wt"><b>${id < N ? `<small>${id + 1}</small> ` : ''}${esc(x.w)} ${pron(x)} ${tag(id)}</b><span class="${LS.cover ? 'cv' : ''}" data-rv="${id}">${LS.cover ? 'показать' : esc(x.t)}</span>${x.e ? `<em>${esc(x.e)}</em>` : ''}</div></div>`; }).join('')}</div>` : '<p class="mut pad">Ничего не найдено.</p>';
  $$('[data-rv].cv').forEach(el => el.onclick = () => { el.classList.remove('cv'); el.textContent = WORDS[+el.dataset.rv].t; });
}

// ===== cards
function cards(L, title){ if (!L.length) return home(); S = {cards:L, i:0, open:false, title}; card(); }
function card(){
  const id = S.cards[S.i], x = WORDS[id], n = S.cards.length;
  view(`<div class="top">${back('‹ Выйти', ORIGIN)}<span class="tag">${esc(S.title)}</span><span class="cnt">${S.i + 1}/${n}</span></div>
  ${bar(S.i / n * 100)}
  <div class="card" id="cd"><span class="cq">${esc(x.w)}</span>${x.p ? `<span class="vt2">[${esc(x.p)}]</span>` : ''}<span class="ca" id="ca">Нажми, чтобы увидеть перевод</span><span class="cex" id="cex"></span></div>
  <div class="row" id="cr" hidden><button class="btn bad2" id="cn">Не знал</button><button class="btn solid" id="cy">Знал</button></div>`);
  $('#cd').onclick = reveal; $('#cn').onclick = () => cardAns(false); $('#cy').onclick = () => cardAns(true);
}
function reveal(){ if (S.open) return; S.open = true; const x = WORDS[S.cards[S.i]], a = $('#ca'); a.textContent = x.t; a.classList.add('on'); $('#cex').textContent = x.e || ''; $('#cr').hidden = false; }
function cardAns(ok){ record(S.cards[S.i], ok); if (S.i + 1 >= S.cards.length) return go[ORIGIN](); S.i++; S.open = false; card(); }

// ===== topics, phrasal, expressions
function topics(){
  S = null;
  view(`<div class="top">${back()}<span class="tag">Слова по темам</span><span class="cnt"></span></div>
  <h1 class="h">Темы</h1>
  <nav class="menu">${TOPICS.map((t, i) => { const kn = t.w.filter(known).length, sn = t.w.filter(seen).length;
    return `<button class="mi" data-tp="${i}"><span class="no" style="background:${COL[i % COL.length]}">${esc(t.n[0])}</span><span class="mt"><b>${esc(t.n)}</b><small>${ww(t.w.length)}${sn ? ` · знаю ${kn}` : ''}</small><i class="mini"><i style="width:${kn / t.w.length * 100}%"></i></i></span><span class="ar">›</span></button>`; }).join('')}</nav>`, 'mid');
}
const deck = i => i === 'ph' ? {n:'Фразовые глаголы', w:PH, b:'home'} : i === 'ex' ? {n:'Выражения', w:EX, b:'home'} : i === 'my' ? {n:'Мои слова', w:myIds(), b:'home'} : {n:TOPICS[i].n, w:TOPICS[i].w, b:'topics'};
function topic(i){
  S = null; ORIGIN = 'home'; const t = deck(i), small = t.w.length < 4;
  view(`<div class="top">${back(t.b === 'topics' ? '‹ Темы' : '‹ Меню', t.b)}<span class="tag">${esc(t.n)}</span><span class="cnt"></span></div>
  <h1 class="h">${esc(t.n)}</h1>
  <p class="mut pad">${ww(t.w.length)} · знаю твёрдо ${t.w.filter(known).length}</p>
  ${i === 'my' ? myForm() : ''}
  ${small ? (i === 'my' ? '<p class="mut pad">Добавь хотя бы 4 слова, чтобы тренироваться.</p>' : '') : `<div class="row"><button class="btn solid" data-tq="${i}" data-m="enru">Англ → рус</button><button class="btn" data-tq="${i}" data-m="ruen">Рус → англ</button></div>
  <div class="row"><button class="btn" data-tq="${i}" data-m="type">Написать</button><button class="btn" data-tq="${i}" data-m="cards">Карточки</button></div>`}
  <div class="wl">${t.w.map(id => { const x = WORDS[id];
    return `<div class="wr"><div class="wt"><b>${esc(x.w)} ${pron(x)} ${tag(id)}</b><span>${esc(x.t)}</span>${x.e ? `<em>${esc(x.e)}</em>` : ''}</div>${i === 'my' ? `<button class="del" data-del="${esc(x.u)}" aria-label="Удалить">✕</button>` : ''}</div>`; }).join('')}</div>`, 'mid');
  if (i === 'my') bindMy();
}
function topicRun(i, mode){ const t = deck(i), L = shuffle(t.w); if (mode === 'cards') return cards(L, t.n); quiz(L, mode, t.n, t.w); }

// ===== my words
function myForm(){
  return `<form id="mf" class="box myf" autocomplete="off"><h2>Добавить слово</h2>
    <div class="two"><input id="mw" class="search" placeholder="Слово на английском" required autocapitalize="off"><input id="mt" class="search" placeholder="Перевод" required></div>
    <input id="me" class="search" placeholder="Пример (необязательно)">
    <button class="btn solid wide">Добавить</button><p class="mut" id="mmsg"></p></form>`;
}
function bindMy(){
  $('#mf').onsubmit = e => {
    e.preventDefault();
    const w = $('#mw').value.trim(), t = $('#mt').value.trim(), ex = $('#me').value.trim();
    if (!w || !t) return;
    if (store.my.some(m => m.w.toLowerCase() === w.toLowerCase())) { $('#mmsg').textContent = 'Такое слово уже есть.'; return; }
    store.my.unshift({u:Date.now().toString(36) + Math.random().toString(36).slice(2, 5), w, t, e:ex}); save(); loadMy(); topic('my');
    $('#mw').focus();
  };
}
function delMy(u){ store.my = store.my.filter(m => m.u !== u); delete store.st['m' + u]; delete store.srs['m' + u]; save(); loadMy(); topic('my'); }

// ===== irregular verbs
const VS = {q:''};
const vWrong = () => VERBS.map((_, i) => i).filter(i => (store.vb[i] || [0,0,0])[2]);
const vKnown = i => { const v = store.vb[i]; return v && v[0] >= 2 && !v[2]; };
function vrec(i, ok){ const st = store.vb[i] || [0,0,0]; if (ok) { st[0]++; st[2] = 0; } else { st[1]++; st[2] = 1; } store.vb[i] = st; tick(); save(); }
function verbs(){
  S = null; const w = vWrong().length;
  view(`<div class="top">${back()}<span class="tag">Неправильные глаголы</span><span class="cnt"></span></div>
  <h1 class="h">Неправильные глаголы</h1>
  <p class="mut pad">${VERBS.length} глаголов · знаю твёрдо ${VERBS.filter((_, i) => vKnown(i)).length}. V1 — инфинитив, V2 — Past Simple, V3 — Past Participle (для Perfect и пассива).</p>
  <div class="row"><button class="btn solid" data-vq="2">Тест: 2-я форма</button><button class="btn solid" data-vq="3">Тест: 3-я форма</button></div>
  <div class="row"><button class="btn" data-vq="23">Обе формы</button><button class="btn" data-vq="t">Написать формы</button></div>
  <div class="row"><button class="btn" data-vq="c">Карточки</button>${w ? `<button class="btn bad2" data-vq="w">Ошибки: ${w}</button>` : ''}</div>
  <input id="vq" class="search" type="search" placeholder="Поиск глагола или перевода" value="${esc(VS.q)}">
  <div class="vhead"><span>V1</span><span>V2</span><span>V3</span></div>
  <div class="wl" id="vl"></div>`, 'mid');
  $('#vq').oninput = e => { VS.q = e.target.value; vlist(); };
  vlist();
}
const vrow = (v, extra = '') => `<div class="vr"><div class="vf"><b>${esc(v.a)}</b><b>${esc(v.b)}</b><b>${esc(v.c)}</b></div><span>${esc(v.t)} ${extra}</span></div>`;
function vlist(){
  const q = VS.q.trim().toLowerCase();
  const L = VERBS.map((_, i) => i).filter(i => { const v = VERBS[i]; return !q || (v.a + ' ' + v.b + ' ' + v.c + ' ' + v.t).toLowerCase().includes(q); });
  $('#vl').innerHTML = L.length ? L.map(i => { const s = store.vb[i]; return vrow(VERBS[i], !s ? '' : s[2] ? '<em class="pill bad">ошибка</em>' : vKnown(i) ? '<em class="pill ok">знаю</em>' : ''); }).join('') : '<p class="mut pad">Ничего не найдено.</p>';
}
const reg = a => /e$/.test(a) ? a + 'd' : /[^aeiou]y$/.test(a) ? a.slice(0, -1) + 'ied' : a + 'ed';
function vOpts(i, f){
  const v = VERBS[i];
  if (f === 23) {
    const right = v.b + ' — ' + v.c, set = new Set([right]), out = [right];
    for (const c of shuffle([v.b + ' — ' + v.b, v.c + ' — ' + v.b, reg(v.a) + ' — ' + reg(v.a), v.a + ' — ' + v.c, v.b + ' — ' + reg(v.a), reg(v.a) + ' — ' + v.c, v.c + ' — ' + v.c])) { if (out.length >= 4) break; if (!set.has(c)) { set.add(c); out.push(c); } }
    return shuffle(out);
  }
  const right = f === 2 ? v.b : v.c, set = new Set([right]), out = [right];
  for (const c of [f === 2 ? v.c : v.b, reg(v.a), v.a, v.a + 's', v.a + 'en', ...shuffle(VERBS).slice(0, 6).map(x => f === 2 ? x.b : x.c)]) { if (out.length >= 4) break; if (c && !set.has(c)) { set.add(c); out.push(c); } }
  return shuffle(out);
}
function vquiz(kind){
  let L = kind === 'w' ? vWrong() : VERBS.map((_, i) => i);
  L = shuffle(L).slice(0, kind === 'w' ? L.length : 30);
  if (kind === 'c') { S = {vcards:L, i:0, open:false}; return vcard(); }
  const qs = L.map(i => { const f = kind === '2' ? 2 : kind === '3' ? 3 : kind === 't' ? 't' : 23; return {i, f, o: f === 't' ? null : vOpts(i, f)}; });
  S = {vq:qs, i:0, ans:{}, kind, t0:Date.now(), title: {2:'2-я форма', 3:'3-я форма', t:'Написать формы', w:'Ошибки', 23:'Обе формы'}[kind]};
  vshow();
}
const vRight = q => { const v = VERBS[q.i]; return q.f === 2 ? v.b : q.f === 3 ? v.c : v.b + ' — ' + v.c; };
const vMatch = (inp, forms) => forms.split('/').map(norm).includes(norm(inp));
function vshow(){
  const q = S.vq[S.i], v = VERBS[q.i], n = S.vq.length, a = S.ans[S.i], done = a !== undefined;
  const top = `<div class="top">${back('‹ Глаголы', 'verbs')}<span class="tag">${esc(S.title)}</span><span class="cnt">${Object.keys(S.ans).length}/${n}</span></div>${bar(Object.keys(S.ans).length / n * 100)}`;
  const fbk = ok => `<div class="fb ${ok ? 'ok' : 'bad'}"><b>${ok ? 'Верно' : 'Неверно'}</b><p><span class="en">${esc(v.a)} — ${esc(v.b)} — ${esc(v.c)}</span> · ${esc(v.t)}</p><button class="btn solid wide" id="vnx">${S.i + 1 >= n ? 'Показать результат' : 'Дальше'}</button></div>`;
  if (q.f === 't') {
    view(`${top}<p class="qn">Напиши 2-ю и 3-ю формы</p><div class="word"><b class="en">${esc(v.a)}</b></div><p class="vt">${esc(v.t)}</p>
    <form id="vf" class="tform" autocomplete="off"><div class="two"><input id="v2" class="search big" placeholder="V2" autocapitalize="off" spellcheck="false" ${done ? 'disabled' : ''} value="${done ? esc(a.b) : ''}"><input id="v3" class="search big" placeholder="V3" autocapitalize="off" spellcheck="false" ${done ? 'disabled' : ''} value="${done ? esc(a.c) : ''}"></div>${done ? '' : '<button class="btn solid wide">Проверить</button>'}</form>
    <div id="fb">${done ? fbk(a.ok) : ''}</div>`);
    if (!done) { $('#v2').focus(); $('#vf').onsubmit = e => { e.preventDefault(); const b = $('#v2').value, c = $('#v3').value; if (!b.trim() || !c.trim()) return; const ok = vMatch(b, v.b) && vMatch(c, v.c); S.ans[S.i] = {b, c, ok}; vrec(q.i, ok); vshow(); const nx = $('#vnx'); if (nx) nx.focus({preventScroll:true}); }; }
    return;
  }
  const right = vRight(q), label = q.f === 2 ? 'Вторая форма (Past Simple)' : q.f === 3 ? 'Третья форма (Past Participle)' : 'Вторая и третья формы';
  view(`${top}<p class="qn">${label}</p><div class="word"><b class="en">${esc(v.a)}</b></div><p class="vt">${esc(v.t)}</p>
  <div class="opts">${q.o.map((o, j) => { let c = ''; if (done) c = o === right ? 'ok' : o === a ? 'bad' : 'dim'; return `<button class="opt ${c}" data-vo="${j}" ${done ? 'disabled' : ''}><span class="k">${done && o === right ? '✓' : done && o === a ? '✕' : j + 1}</span><span>${esc(o)}</span></button>`; }).join('')}</div>
  <div id="fb">${done ? fbk(a === right) : ''}</div>`);
}
function vanswer(j){
  const q = S.vq[S.i]; if (S.ans[S.i] !== undefined) return;
  const o = q.o[j]; S.ans[S.i] = o; vrec(q.i, o === vRight(q));
  vshow(); $('#fb').scrollIntoView({block:'nearest'}); const nx = $('#vnx'); if (nx) nx.focus({preventScroll:true});
}
function vnext(){
  if (S.i + 1 < S.vq.length) { S.i++; return vshow(); }
  const okQ = (q, k) => { const a = S.ans[k]; return q.f === 't' ? a && a.ok : a === vRight(q); };
  const n = S.vq.length, wr = S.vq.filter((q, k) => !okQ(q, k)), r = n - wr.length, pc = Math.round(r / n * 100);
  logRun(r, n);
  view(`<div class="top">${back('‹ Глаголы', 'verbs')}<span class="tag">${esc(S.title)}</span><span class="cnt"></span></div>
  <h1 class="res ${pc >= 70 ? 'ok' : 'bad'}">${pc >= 90 ? 'Отлично' : pc >= 70 ? 'Хорошо' : 'Нужно повторить'}</h1>
  <div class="score">${r}<small> / ${n}</small></div>${bar(pc)}
  <div class="row"><button class="btn solid" data-vq="${S.kind}">Ещё раз</button><button class="btn" data-go="verbs">К глаголам</button></div>
  ${wr.length ? `<h2 class="h2">Ошибки</h2><div class="wl">${wr.map(q => vrow(VERBS[q.i])).join('')}</div>` : ''}`);
  S = {done:true};
}
function vcard(){
  const i = S.vcards[S.i], v = VERBS[i], n = S.vcards.length;
  view(`<div class="top">${back('‹ Глаголы', 'verbs')}<span class="tag">Карточки</span><span class="cnt">${S.i + 1}/${n}</span></div>${bar(S.i / n * 100)}
  <div class="card" id="vcd"><span class="cq">${esc(v.a)}</span><span class="vt2">${esc(v.t)}</span><span class="ca" id="vca">Нажми, чтобы увидеть 2-ю и 3-ю формы</span></div>
  <div class="row" id="vcr" hidden><button class="btn bad2" data-vc="0">Не знал</button><button class="btn solid" data-vc="1">Знал</button></div>`);
  $('#vcd').onclick = () => { if (S.open) return; S.open = true; const a = $('#vca'); a.textContent = v.b + ' — ' + v.c; a.classList.add('on'); $('#vcr').hidden = false; };
}
function vcardAns(ok){ vrec(S.vcards[S.i], ok); if (S.i + 1 >= S.vcards.length) return verbs(); S.i++; S.open = false; vcard(); }

// ===== rules & drills
const drillsOf = r => DRILLS.map((d, i) => i).filter(i => DRILLS[i][0] === r);
function rules(){
  S = null;
  view(`<div class="top">${back()}<span class="tag">Правила</span><span class="cnt"></span></div>
  <h1 class="h">Правила</h1>
  <div class="row"><button class="btn solid" data-dq="all">Упражнения вперемешку (20)</button></div>
  <nav class="menu">${RULES.map((r, i) => { const L = drillsOf(i), dn = L.filter(k => store.dr[k] === 1).length;
    return `<button class="mi" data-rl="${i}"><span class="no" style="background:${COL[i % COL.length]}">${i + 1}</span><span class="mt"><b>${esc(r.t)}</b><small>${esc(r.s)} · упражнений ${dn}/${L.length}</small></span><span class="ar">›</span></button>`; }).join('')}</nav>`, 'mid');
}
function rule(i){
  S = null; const r = RULES[i], L = drillsOf(i);
  view(`<div class="top">${back('‹ Правила', 'rules')}<span class="tag">${i + 1} / ${RULES.length}</span><span class="cnt"></span></div>
  <h1 class="h">${esc(r.t)}</h1><p class="mut pad">${esc(r.s)}</p>
  <section class="box rl"><h2>Когда используется</h2><ul>${r.use.map(u => `<li>${esc(u)}</li>`).join('')}</ul></section>
  ${r.f ? `<section class="box rl"><h2>Формула</h2>${r.f.map(([k, v]) => `<div class="fx"><span class="fk">${esc(k)}</span><span>${esc(v)}</span></div>`).join('')}</section>` : ''}
  <section class="box rl"><h2>Примеры</h2>${r.ex.map(([en, ru]) => `<div class="exr"><b>${esc(en)}</b><span>${esc(ru)}</span></div>`).join('')}</section>
  ${r.m ? `<section class="box rl"><h2>Слова-подсказки</h2><p>${esc(r.m)}</p></section>` : ''}
  ${r.n ? `<section class="box rl note"><h2>Важно</h2><p>${esc(r.n)}</p></section>` : ''}
  ${L.length ? `<button class="btn solid wide" data-dq="${i}">Упражнения по теме: ${L.length}</button>` : ''}
  <div class="row">${i > 0 ? `<button class="btn" data-rl="${i - 1}">‹ ${esc(RULES[i - 1].t)}</button>` : ''}${i + 1 < RULES.length ? `<button class="btn" data-rl="${i + 1}">${esc(RULES[i + 1].t)} ›</button>` : ''}</div>`);
}
function dquiz(which){
  const L = which === 'all' ? shuffle(DRILLS.map((_, i) => i)).slice(0, 20) : shuffle(drillsOf(+which));
  S = {dq:L.map(k => ({k, o:shuffle(DRILLS[k][2])})), i:0, ans:{}, which, t0:Date.now(), title: which === 'all' ? 'Упражнения' : RULES[+which].t};
  dshow();
}
function dshow(){
  const q = S.dq[S.i], d = DRILLS[q.k], n = S.dq.length, a = S.ans[S.i], done = a !== undefined, right = d[2][0];
  const fill = w => esc(d[1]).replace('___', `<u>${esc(w === '—' ? '∅' : w)}</u>`);
  view(`<div class="top">${back('‹ Правила', 'rules')}<span class="tag">${esc(S.title)}</span><span class="cnt">${Object.keys(S.ans).length}/${n}</span></div>${bar(Object.keys(S.ans).length / n * 100)}
  <p class="qn">${esc(RULES[d[0]].t)} · вставь пропуск</p>
  <p class="qq">${done ? fill(right) : esc(d[1]).replace('___', '<u class="gap">&nbsp;?&nbsp;</u>')}</p>
  <div class="opts">${q.o.map((o, j) => { let c = ''; if (done) c = o === right ? 'ok' : o === a ? 'bad' : 'dim'; return `<button class="opt ${c}" data-do="${j}" ${done ? 'disabled' : ''}><span class="k">${done && o === right ? '✓' : done && o === a ? '✕' : j + 1}</span><span>${esc(o === '—' ? '— (без слова)' : o)}</span></button>`; }).join('')}</div>
  <div id="fb">${done ? `<div class="fb ${a === right ? 'ok' : 'bad'}"><b>${a === right ? 'Верно' : 'Неверно'}</b><p>${fill(right)}</p><button class="btn solid wide" id="dnx">${S.i + 1 >= n ? 'Показать результат' : 'Дальше'}</button></div>` : ''}</div>`);
}
function danswer(j){
  const q = S.dq[S.i]; if (S.ans[S.i] !== undefined) return;
  const o = q.o[j], ok = o === DRILLS[q.k][2][0]; S.ans[S.i] = o; store.dr[q.k] = ok ? 1 : 0; tick(); save();
  dshow(); $('#fb').scrollIntoView({block:'nearest'}); const nx = $('#dnx'); if (nx) nx.focus({preventScroll:true});
}
function dnext(){
  if (S.i + 1 < S.dq.length) { S.i++; return dshow(); }
  const n = S.dq.length, wr = S.dq.filter((q, k) => S.ans[k] !== DRILLS[q.k][2][0]), r = n - wr.length, pc = Math.round(r / n * 100);
  logRun(r, n);
  view(`<div class="top">${back('‹ Правила', 'rules')}<span class="tag">${esc(S.title)}</span><span class="cnt"></span></div>
  <h1 class="res ${pc >= 70 ? 'ok' : 'bad'}">${pc >= 90 ? 'Отлично' : pc >= 70 ? 'Хорошо' : 'Нужно повторить'}</h1>
  <div class="score">${r}<small> / ${n}</small></div>${bar(pc)}
  <div class="row"><button class="btn solid" data-dq="${S.which}">Ещё раз</button>${S.which !== 'all' ? `<button class="btn" data-rl="${S.which}">К правилу</button>` : ''}<button class="btn" data-go="rules">Все правила</button></div>
  ${wr.length ? `<h2 class="h2">Ошибки</h2><div class="wl">${wr.map(q => { const d = DRILLS[q.k]; return `<div class="wr"><div class="wt"><b>${esc(d[1]).replace('___', `<u>${esc(d[2][0] === '—' ? '∅' : d[2][0])}</u>`)}</b><span>${esc(RULES[d[0]].t)}</span></div></div>`; }).join('')}</div>` : ''}`);
  S = {done:true};
}

// ===== sentence builder
const tok = s => s.replace(/[.?!]$/, '').split(' ').map((w, i) => i === 0 && w !== 'I' && !/^I'/.test(w) && !/^(English|London)$/.test(w) ? w[0].toLowerCase() + w.slice(1) : w);
function build(){
  const L = shuffle(SENTS.map((_, i) => i)).slice(0, 10);
  S = {bq:L, i:0, ok:0, res:[], t0:Date.now()}; bshow();
}
function bshow(){
  const k = S.bq[S.i], [en, ru] = SENTS[k], n = S.bq.length;
  S.tiles = shuffle(tok(en).map((w, j) => ({w, j}))); S.pick = []; S.checked = false;
  view(`<div class="top">${back()}<span class="tag">Собери предложение</span><span class="cnt">${S.i}/${n}</span></div>${bar(S.i / n * 100)}
  <p class="qn">Переведи, расставив слова</p><p class="qq">${esc(ru)}</p>
  <div class="ans" id="ba"></div><div class="tiles" id="bt"></div>
  <div class="row"><button class="btn" id="bclr">Сбросить</button><button class="btn solid" id="bchk">Проверить</button></div>
  <div id="fb"></div>`);
  brender();
  $('#bclr').onclick = () => { if (S.checked) return; S.pick = []; brender(); };
  $('#bchk').onclick = bcheck;
}
function brender(){
  $('#ba').innerHTML = S.pick.length ? S.pick.map((t, p) => `<button class="tile on" data-bp="${p}">${esc(S.tiles[t].w)}</button>`).join('') : '<span class="mut">Нажимай на слова ниже</span>';
  $('#bt').innerHTML = S.tiles.map((t, j) => `<button class="tile" data-bt="${j}" ${S.pick.includes(j) ? 'disabled' : ''}>${esc(t.w)}</button>`).join('');
}
function bcheck(){
  if (S.checked) return;
  const k = S.bq[S.i], en = SENTS[k][0], need = tok(en).join(' '), got = S.pick.map(t => S.tiles[t].w).join(' ');
  if (S.pick.length < S.tiles.length) { $('#fb').innerHTML = '<p class="mut pad">Используй все слова.</p>'; return; }
  S.checked = true; const ok = got === need; if (ok) S.ok++; S.res.push({k, ok}); tick(); save();
  $('#fb').innerHTML = `<div class="fb ${ok ? 'ok' : 'bad'}"><b>${ok ? 'Верно' : 'Неверно'}</b><p><span class="en">${esc(en)}</span></p><button class="btn solid wide" id="bnx">${S.i + 1 >= S.bq.length ? 'Показать результат' : 'Дальше'}</button></div>`;
  $('#bnx').onclick = bnext; $('#bnx').focus({preventScroll:true});
}
function bnext(){
  if (S.i + 1 < S.bq.length) { S.i++; return bshow(); }
  const n = S.bq.length, wr = S.res.filter(r => !r.ok), pc = Math.round(S.ok / n * 100);
  logRun(S.ok, n);
  view(`<div class="top">${back()}<span class="tag">Собери предложение</span><span class="cnt"></span></div>
  <h1 class="res ${pc >= 70 ? 'ok' : 'bad'}">${pc >= 90 ? 'Отлично' : pc >= 70 ? 'Хорошо' : 'Нужно повторить'}</h1>
  <div class="score">${S.ok}<small> / ${n}</small></div>${bar(pc)}
  <div class="row"><button class="btn solid" data-go="build">Ещё 10 предложений</button><button class="btn" data-go="home">В меню</button></div>
  ${wr.length ? `<h2 class="h2">Ошибки</h2><div class="wl">${wr.map(r => `<div class="wr"><div class="wt"><b>${esc(SENTS[r.k][0])}</b><span>${esc(SENTS[r.k][1])}</span></div></div>`).join('')}</div>` : ''}`);
  S = {done:true};
}

// ===== routing & events
const go = {
  home, tests, reset: resetAll, topics, verbs, rules, build,
  learn: () => pick('learn'), enru: () => pick('enru'), ruen: () => pick('ruen'), cards: () => pick('cards'), type: () => pick('type'),
  phrasal: () => topic('ph'), expr: () => topic('ex'), my: () => topic('my'),
  exam: () => quiz(shuffle(ids()).slice(0, EXAM_N), 'exam', 'Экзамен'),
  wrong: () => quiz(shuffle(wrongAll()), 'wrong', 'Работа над ошибками'),
  review: () => quiz(shuffle(dueIds()).slice(0, 50), 'review', 'Повторение'),
  retry: () => quiz(shuffle(S.wrongList), 'wrong', 'Работа над ошибками'),
  hard: () => quiz(shuffle(hardIds()), 'wrong', 'Трудные слова'),
  start: () => dueIds().length ? go.review() : go.exam()
};
document.addEventListener('click', e => {
  const el = e.target.closest('[data-go],[data-set],[data-k],[data-ls],[data-train],[data-trt],[data-tp],[data-tq],[data-del],[data-vq],[data-vo],[data-vc],[data-rl],[data-dq],[data-do],[data-bt],[data-bp],#nx,#vnx,#dnx');
  if (!el || el.disabled) return;
  const d = el.dataset;
  if (el.id === 'nx') next();
  else if (el.id === 'vnx') vnext();
  else if (el.id === 'dnx') dnext();
  else if (d.go) go[d.go](el);
  else if (d.set !== undefined) openSet(d.m, +d.set);
  else if (d.k !== undefined) answer(+d.k);
  else if (d.ls !== undefined) learn(+d.ls);
  else if (d.train !== undefined) openSet('enru', +d.train);
  else if (d.trt !== undefined) openSet('type', +d.trt);
  else if (d.tp !== undefined) topic(+d.tp);
  else if (d.tq !== undefined) topicRun(/^\d+$/.test(d.tq) ? +d.tq : d.tq, d.m);
  else if (d.del !== undefined) delMy(d.del);
  else if (d.vq !== undefined) vquiz(d.vq);
  else if (d.vo !== undefined) vanswer(+d.vo);
  else if (d.vc !== undefined) vcardAns(d.vc === '1');
  else if (d.rl !== undefined) rule(+d.rl);
  else if (d.dq !== undefined) dquiz(d.dq);
  else if (d.do !== undefined) danswer(+d.do);
  else if (d.bt !== undefined) { if (!S.checked) { S.pick.push(+d.bt); brender(); } }
  else if (d.bp !== undefined) { if (!S.checked) { S.pick.splice(+d.bp, 1); brender(); } }
});
document.addEventListener('keydown', e => {
  if (!S || S.done || /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) return;
  if (S.cards) { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); S.open ? cardAns(true) : reveal(); } return; }
  if (e.key >= '1' && e.key <= '4') { const b = $$('.opt')[+e.key - 1]; if (b && !b.disabled) b.click(); }
  else if (e.key === 'Enter') { const b = $('#nx') || $('#vnx') || $('#dnx'); if (b && document.activeElement !== b) b.click(); }
});
home();
}
