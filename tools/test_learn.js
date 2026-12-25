// 〈今日重點〉和搜尋的測試：node tools/test_learn.js
const A = require('assert'), F = require('../boss/learn.js'), S = require('../boss/state.js'), T = '2026-12-24', t = F.dayNo(T);
A.equal(F.dayStr(t), T); A.equal(F.dayStr(F.dayNo('2027-03-01') - 1), '2027-02-28');
const news = Array.from({ length: 14 }, (_, i) => { const d = F.dayStr(t - 1 - i); return { d, s: '標題' + i, h: '頭條' + i, t: ['甲' + i + ' CPI', '乙' + i], e: ['事件甲' + i, '事件乙' + i], en: { h: 'Head', t: ['English fact ' + i] } }; });
const L = { news, terms: [{ k: 'gaaaaaaa', q: 'CPI', a: '物價', en: 'prices', u: '/learn/cpi/', m: ['CPI'] }, { k: 'gbbbbbbb', q: 'VIX', a: '恐慌', en: 'fear', u: '/learn/vix/', m: ['VIX'] }], topics: [{ k: 'kccccccc', q: '資本支出', a: '花錢', u: 'x', m: ['資本支出'] }], firms: [], supply: [{ d: T, t: '算力租金漲', l: 'GPU 變貴', u: '/supply/x/', p: ['巨頭燒現金'] }], eng: [] };
const mo = [{ id: '7000000000111111', t: '先記錄再輸出', p: ['一', '二'] }, { id: '7000000000222222', t: '沒讀過的', p: ['三'] }];
const st = { card: {}, note: {}, seen: { 111111: 1 }, day: {} };
// 只考英文聽力：今天聽的明天才考，一天 3 句；日報、勵志不出題
const eng = (n, d, id) => Array.from({ length: n }, (_, i) => ({ k: 'e' + id + 'aaaa' + i, en: ['pull the plug', 'in the early days', 'plant the seed', 'go way back', 'take a chance', 'at the end of the day'][i] + (id === 'x' ? '' : ' ' + id), zh: '意思' + i, t: 100 + i * 40, ex: 'We did it today ' + i, exzh: '例句', id: 'vid' + id, ch: 'Show', d }));
const E = Object.assign({}, L, { eng: eng(4, T, 'x') }), next = F.dayStr(t + 1);
A.equal(F.quiz(E, st, T).list.length, 0); let q = F.quiz(E, st, next); A.equal(q.list.length, 3); A.ok(q.list.every(x => x.k[0] === 'e')); A.equal(F.quiz(L, { seen: { 111111: 1 } }, next).list.length, 0); A.ok(F.find('the plug', E, [], {}, []).some(g => g.g === '英文'));
// 聽對 → 3、7、21、60 天，再對就不考了；聽錯 → 明天
let k = q.list[0].k, v, d = t; for (const gap of [3, 7, 21, 60]) { v = F.grade(k, v, 1, F.dayStr(d)); A.equal(F.parse(v).due, d + gap); d += gap; } v = F.grade(k, v, 1, F.dayStr(d)); A.equal(F.parse(v).due, 99999); A.equal(F.parse(F.grade(k, '2.20800.20790', 0, T)).due, t + 1);
// 答一句少一句，換一台也接得下去；答完就沒了；聽錯的隔天第一句
st.card[k] = F.grade(k, '', 0, next); A.equal(F.quiz(E, st, next).list.length, 2); F.quiz(E, st, next).list.forEach(x => { st.card[x.k] = F.grade(x.k, '', 1, next); }); A.equal(F.quiz(E, st, next).list.length, 0); A.equal(F.quiz(E, st, next).done, 3); A.equal(F.quiz(E, st, F.dayStr(t + 2)).list[0].k, k);
{ const w = { card: { [E.eng[3].k]: F.learn(E.eng[3].k, 0, T) } }, r = F.quiz(E, w, next); A.equal(r.done, 0); A.equal(r.list[0].k, E.eng[3].k); A.equal(F.quiz(E, w, T).done, 0); }  // 今天那支聽錯的，明天第一句，不佔今天的 3 句
{ const M = Object.assign({}, L, { eng: eng(6, '2026-12-01', 'y') }), c = {}; M.eng.forEach((x, i) => { c[x.k] = '1.' + (t - i) + '.' + (t - 20); }); const r = F.quiz(M, { card: c }, T); A.equal(r.list.length, 3); A.equal(r.list[0].k, M.eng[5].k); }  // 積了很多也只考 3 句，最舊的先
// 三選一：一個對、不重複、每次順序一樣；同一支影片太近的不當選項
for (const x of E.eng) { const o = F.options(x, E.eng.concat(eng(6, T, 'z'))); A.equal(o.length, 3); A.equal(new Set(o).size, 3); A.equal(o.filter(y => y === x.en).length, 1); A.deepEqual(o, F.options(x, E.eng.concat(eng(6, T, 'z')))); }
A.ok(!F.options(E.eng[0], [E.eng[0], Object.assign({}, E.eng[1], { t: 108 }), E.eng[2], E.eng[3]]).includes('in the early days'));
{ const P = eng(6, T, 'z').concat(E.eng), at = P.map(x => F.options(x, P).indexOf(x.en)); A.ok(new Set(at).size > 1); }  // 正解不會都在同一個位置
// 今天那支的成績，近 7 天加起來；不會被當成要複習的句子
{ const s = { card: { [F.vkey(T)]: F.heard(2, 3, T), [F.vkey('2026-12-22')]: F.heard(3, 3, '2026-12-22'), [F.vkey('2026-12-10')]: F.heard(0, 3, '2026-12-10') } }; A.match(s.card.v20261224, /^\d\.\d{5}\.\d{5}$/); const e = F.ear(s, T); A.deepEqual([e.now.n, e.now.all, e.n, e.all, e.days], [2, 3, 5, 6, 3]); A.equal(F.ear(s, next).now, null); A.equal(F.quiz(E, s, next).done, 0); A.equal(F.ear({}, T).all, 0); }
// 漸進：連 5 天八成以上才加長，今天答完不會馬上變；太難退一級；改成 1 分鐘以前的不算
{ const D = i => F.dayStr(F.dayNo('2026-12-26') + i), mk = a => ({ card: Object.fromEntries(a.map(([n, m], i) => [F.vkey(D(i)), F.heard(n, m, D(i))])) }), g = [3, 3], b = [1, 3];
  A.equal(F.level({}, D(0)).len, 60); const P = [g, g, g], up = a => mk(P.concat(a));  // 先過 3 天簡單題
  A.deepEqual([F.level({}, D(0)).easy, F.level({}, D(0)).left], [true, 3]); A.ok(F.level(mk([g, g]), D(2)).easy); A.ok(F.level(mk(P), D(2)).easy); let v = F.level(mk(P), D(3)); A.deepEqual([v.easy, v.l, v.len, v.dir, v.left], [false, 1, 60, 1, 5]); A.ok(F.level(mk([b, g, b, g]), D(4)).easy);
  v = F.level(up([b, b, b]), D(6)); A.deepEqual([v.easy, v.dir], [true, -1]);
  A.equal(F.level(up([g, g, g, g]), D(7)).len, 60); A.equal(F.level(up([g, g, g, g]), D(7)).left, 1); A.equal(F.level(up([g, g, g, g, g]), D(7)).len, 60);
  v = F.level(up([g, g, g, g, g]), D(8)); A.deepEqual([v.len, v.dir, v.next, v.left], [90, 1, 120, 5]); A.equal(F.level(up([b, b, g, g, g, g, g]), D(10)).len, 90); A.equal(F.level(up([b, g, b, g, g]), D(8)).len, 60);
  v = F.level(up([g, g, g, g, g, [1, 4], [1, 4], [2, 4]]), D(11)); A.deepEqual([v.len, v.dir, v.easy], [60, -1, false]); A.equal(F.level(mk(Array(40).fill(g)), D(40)).len, 180); A.equal(F.level(mk(Array(40).fill(g)), D(40)).next, 0);
  A.equal(F.level({ card: { v20261224: F.heard(3, 3, '2026-12-24') } }, D(0)).n, 0);
  const o = { s: 10, e: [70, 100], q: [20, 40, 60, 90].map(t => ({ t })) }; A.deepEqual([F.cut(o, {}, D(0)).e, F.cut(o, {}, D(0)).q.length], [70, 3]); A.deepEqual([F.cut(o, up([g, g, g, g, g]), D(8)).e, F.cut(o, mk(Array(20).fill(g)), D(20)).q.length], [100, 4]);
  const oz = Object.assign({ z: [{ t: 11 }, { t: 12 }] }, o); A.deepEqual([F.cut(oz, {}, D(0)).easy, F.cut(oz, {}, D(0)).q.length, F.cut(oz, {}, D(0)).e], [true, 2, 70]); A.deepEqual([F.cut(oz, mk(P), D(3)).easy, F.cut(oz, mk(P), D(3)).q.length, F.cut(oz, mk(P), D(3)).e], [false, 3, 70]); A.equal(F.cut(o, {}, D(0)).easy, false);
  A.deepEqual([48, 62, 87, 119, 135, 177].map(F.mins), ['1 分鐘', '1 分鐘', '1 分半', '2 分鐘', '2 分半', '3 分鐘']); }
// 勵志一天換一支，讀過的不再出現，全部讀完就從頭輪
{ const m = [1, 2, 3].map(id => ({ id })), s = {}; A.notEqual(F.daily(m, x => s[x.id], T).id, F.daily(m, x => s[x.id], next).id); s[1] = s[2] = 1; A.equal(F.daily(m, x => s[x.id], T).id, 3); s[3] = 1; A.ok(F.daily(m, x => s[x.id], T)); A.equal(F.daily([], () => 0, T), null); }
// 新概念：最近日報有提到的先；學過就換下一個
A.equal(F.concept(L, st, T).q, 'CPI'); A.match(F.concept(L, st, T).hit.t, /CPI/); st.card.gaaaaaaa = F.learn('gaaaaaaa', 1, T);
A.notEqual(F.concept(L, st, T).q, 'CPI'); st.con = 'gaaaaaaa'; A.ok(F.concept(L, st, T).done);
// 一句話：7 天後才問，做了就不問
st.note.w1 = F.newNote('  用  在面試 ', '日報', T); A.equal(st.note.w1.x, '用 在面試'); A.equal(F.noteDue(st, T), null); A.equal(F.noteDue(st, F.dayStr(t + 7)).k, 'w1'); st.note.w1.r = 1; A.equal(F.noteDue(st, F.dayStr(t + 8)), null);
// 這週：12/24 是星期四
const w = F.week({ day: { 20261221: 1, 20261224: 1, 20261220: 1 } }, T); A.equal(w.w[0].d, '2026-12-21'); A.equal(w.n, 2); A.ok(w.w[3].today && w.w[4].later); A.equal(F.week({ day: {} }, '2026-12-27').w[6].d, '2026-12-27');
// 搜尋
const g = (s, x) => F.find(s, L, mo, st, []).find(y => y.g === x); A.equal(g('cpi', '日報').l.length, 14); A.equal(g('gpu 算力', '供應鏈分析').l.length, 1); A.equal(g('燒現金', '供應鏈分析').l.length, 1); A.equal(g('面試', '你寫的').l.length, 1); A.equal(F.find('  ', L, mo, st).length, 0); A.equal(F.find('沒有這種字', L, mo, st).length, 0); A.equal(g('english 3', '日報').l.length >= 1, true);
A.equal(F.quiz(null, {}, T).list.length, 0); A.equal(F.concept(null, {}, T), null);  // 資料讀不到也不會壞
// 同步：卡片和一句話
(async () => {
  const mem = o => ({ getItem: x => o[x] || null, setItem: (x, y) => { o[x] = y; } }), srv = { seen: [], drop: [], ask: [], day: [], card: {}, note: {} };
  const send = async ops => { ops.forEach(o => { if (Array.isArray(srv[o.t])) { srv[o.t] = srv[o.t].filter(x => x !== o.k); if (o.v) srv[o.t].push(o.k); } else if (o.v) srv[o.t][o.k] = o.v; else delete srv[o.t][o.k]; }); return true; };
  const p = S.make(mem({ boss_state: JSON.stringify({ seen: { aaaa: 1 }, drop: {}, ask: {}, q: [], ok: true }) }), send), c = S.make(mem({}), send);  // 舊版存的也讀得了
  p.merge({ seen: ['aaaa'], drop: [], ask: [] }); await p.set('card', 'n202612220', '1.20815.20812'); await p.set('note', 'w123', F.newNote('試試看', '', T)); await p.set('day', '20261224', 1);
  c.merge(srv); A.equal(c.get('card', 'n202612220'), '1.20815.20812'); A.equal(c.get('note', 'w123').x, '試試看'); A.ok(c.has('day', '20261224'));
  p.merge({ seen: [], drop: [], ask: [] }); A.ok(p.get('note', 'w123'));  // 舊版後台沒給的種類不會被清掉
  await c.set('note', 'w123', 0); A.ok(!srv.note.w123); await c.set('card', 'n202612220', '壞的'); A.equal(c.waiting(), 0); A.equal(srv.card.n202612220, '1.20815.20812');
  console.log('今日重點測試通過');
})();
