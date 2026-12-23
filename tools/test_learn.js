// 〈三分鐘〉和搜尋的測試：node tools/test_learn.js
const A = require('assert'), F = require('../boss/learn.js'), S = require('../boss/state.js'), T = '2026-12-24', t = F.dayNo(T);
A.equal(F.dayStr(t), T); A.equal(F.dayStr(F.dayNo('2027-03-01') - 1), '2027-02-28');
const news = Array.from({ length: 14 }, (_, i) => { const d = F.dayStr(t - 1 - i); return { d, s: '標題' + i, h: '頭條' + i, t: ['甲' + i + ' CPI', '乙' + i], e: ['事件甲' + i, '事件乙' + i], en: { h: 'Head', t: ['English fact ' + i] } }; });
const L = { news, terms: [{ k: 'gaaaaaaa', q: 'CPI', a: '物價', en: 'prices', u: '/learn/cpi/', m: ['CPI'] }, { k: 'gbbbbbbb', q: 'VIX', a: '恐慌', en: 'fear', u: '/learn/vix/', m: ['VIX'] }], topics: [{ k: 'kccccccc', q: '資本支出', a: '花錢', u: 'x', m: ['資本支出'] }], firms: [], supply: [{ d: T, t: '算力租金漲', l: 'GPU 變貴', u: '/supply/x/' }] };
const mo = [{ id: '7000000000111111', t: '先記錄再輸出', p: ['一', '二'] }, { id: '7000000000222222', t: '沒讀過的', p: ['三'] }];
const st = { card: {}, note: {}, seen: { 111111: 1 }, day: {} };
// 英文說法：隔天才考，中文考英文，也搜得到
{ const E = Object.assign({}, L, { eng: [{ k: 'eabcdefg', en: 'pull the plug', q: 'nobody wanted to pull the plug', t: 100, zh: '喊停', ex: 'We pulled the plug', exzh: '', id: 'vid', ch: 'Show', d: T }] });
  A.ok(!F.quiz(E, [], {}, T).list.some(c => c.kind === '英文')); const c = F.quiz(E, [], {}, F.dayStr(t + 1)).list[1]; A.equal(c.q, '喊停'); A.equal(c.a[0], 'pull the plug'); A.match(c.u, /t=97s/); A.ok(F.find('the plug', E, [], {}, []).some(g => g.g === '英文')); }
// 第一天：沒有卡片也有 3 題，不考昨天今天的新聞，讀過的勵志會考、沒讀過的不會
let q = F.quiz(L, mo, st, T); A.equal(q.list.length, 3); A.ok(q.list.every(c => !c.d || F.dayNo(c.d) <= t - 2)); A.equal(q.list.filter(c => c.kind === '勵志')[0].q, '先記錄再輸出'); A.equal(new Set(q.list.map(c => c.d)).size, 3);
// 記得 → 3、7、21 天；新聞考完 3 次就不再出現；忘了 → 明天
let k = q.list[0].k, v, d = t; for (const gap of [3, 7, 21]) { v = F.grade(k, v, 1, F.dayStr(d)); A.equal(F.parse(v).due, d + gap); d += gap; } v = F.grade(k, v, 1, F.dayStr(d)); A.equal(F.parse(v).due, 99999);
A.equal(F.parse(F.grade(k, '2.20800.20790', 0, T)).due, t + 1); A.equal(F.parse(F.grade('gaaaaaaa', '3.20800.20790', 1, T)).due, t + 60);
// 答一題少一題，換一台也接得下去；答完就沒了；忘了的明天第一題
st.card[k] = F.grade(k, '', 0, T); A.equal(F.quiz(L, mo, st, T).list.length, 2); F.quiz(L, mo, st, T).list.forEach(c => { st.card[c.k] = F.grade(c.k, '', 1, T); }); A.equal(F.quiz(L, mo, st, T).list.length, 0); A.equal(F.quiz(L, mo, st, T).done, 3);
A.equal(F.quiz(L, mo, st, F.dayStr(t + 1)).list[0].k, k);
// 積了很多題也只考 3 題，最舊的先
const many = { card: {}, seen: [] }; news.forEach((n, i) => { many.card['n' + n.d.replace(/-/g, '') + '0'] = '1.' + (t - i) + '.' + (t - 20); }); A.equal(F.quiz(L, [], many, T).list.length, 3); A.equal(F.quiz(L, [], many, T).list[0].d, news[13].d);
// 新概念：最近日報有提到的先；學過就換下一個
A.equal(F.concept(L, st, T).q, 'CPI'); A.match(F.concept(L, st, T).hit.t, /CPI/); { const n0 = F.quiz(L, mo, st, T).done; st.card.gaaaaaaa = F.learn('gaaaaaaa', 1, T); A.equal(F.quiz(L, mo, st, T).done, n0); A.equal(F.parse(st.card.gaaaaaaa).due, t + 3); }  // 學新概念不算答題
A.notEqual(F.concept(L, st, T).q, 'CPI'); st.con = 'gaaaaaaa'; A.ok(F.concept(L, st, T).done);
// 一句話：7 天後才問，做了就不問
st.note.w1 = F.newNote('  用  在面試 ', '日報', T); A.equal(st.note.w1.x, '用 在面試'); A.equal(F.noteDue(st, T), null); A.equal(F.noteDue(st, F.dayStr(t + 7)).k, 'w1'); st.note.w1.r = 1; A.equal(F.noteDue(st, F.dayStr(t + 8)), null);
// 這週：12/24 是星期四
const w = F.week({ day: { 20261221: 1, 20261224: 1, 20261220: 1 } }, T); A.equal(w.w[0].d, '2026-12-21'); A.equal(w.n, 2); A.ok(w.w[3].today && w.w[4].later); A.equal(F.week({ day: {} }, '2026-12-27').w[6].d, '2026-12-27');
// 搜尋
const g = (s, x) => F.find(s, L, mo, st, []).find(y => y.g === x); A.equal(g('cpi', '日報').l.length, 14); A.equal(g('gpu 算力', '供應鏈分析').l.length, 1); A.equal(g('面試', '你寫的').l.length, 1); A.equal(F.find('  ', L, mo, st).length, 0); A.equal(F.find('沒有這種字', L, mo, st).length, 0); A.equal(g('english 3', '日報').l.length >= 1, true);
A.equal(F.quiz(null, null, {}, T).list.length, 0); A.equal(F.concept(null, {}, T), null);  // 資料讀不到也不會壞
// 同步：卡片和一句話
(async () => {
  const mem = o => ({ getItem: x => o[x] || null, setItem: (x, y) => { o[x] = y; } }), srv = { seen: [], drop: [], ask: [], day: [], card: {}, note: {} };
  const send = async ops => { ops.forEach(o => { if (Array.isArray(srv[o.t])) { srv[o.t] = srv[o.t].filter(x => x !== o.k); if (o.v) srv[o.t].push(o.k); } else if (o.v) srv[o.t][o.k] = o.v; else delete srv[o.t][o.k]; }); return true; };
  const p = S.make(mem({ boss_state: JSON.stringify({ seen: { aaaa: 1 }, drop: {}, ask: {}, q: [], ok: true }) }), send), c = S.make(mem({}), send);  // 舊版存的也讀得了
  p.merge({ seen: ['aaaa'], drop: [], ask: [] }); await p.set('card', 'n202612220', '1.20815.20812'); await p.set('note', 'w123', F.newNote('試試看', '', T)); await p.set('day', '20261224', 1);
  c.merge(srv); A.equal(c.get('card', 'n202612220'), '1.20815.20812'); A.equal(c.get('note', 'w123').x, '試試看'); A.ok(c.has('day', '20261224'));
  p.merge({ seen: [], drop: [], ask: [] }); A.ok(p.get('note', 'w123'));  // 舊版後台沒給的種類不會被清掉
  await c.set('note', 'w123', 0); A.ok(!srv.note.w123); await c.set('card', 'n202612220', '壞的'); A.equal(c.waiting(), 0); A.equal(srv.card.n202612220, '1.20815.20812');
  console.log('三分鐘測試通過');
})();
