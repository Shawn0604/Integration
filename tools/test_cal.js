// 日曆的計算：node tools/test_cal.js
'use strict';
const assert = require('assert'), C = require('../boss/cal.js'), Z = s => Date.parse(s);
const P = { id: 'g', kind: 'project', name: '元旦祝福', from: '2026-12-31', to: '2027-01-01', send: { live: true, until: '2026-12-31T20:00:00+11:00', end: '2027-01-01T19:00:00+11:00' },
  steps: [{ t: '圖', date: '2026-12-27', done: '2026-12-27' }, { t: '看英文', date: '2026-12-31', you: true, opt: true }, { t: '看結果', date: '2027-01-02' }], events: [{ at: '2027-01-01T00:00:00+08:00', name: 'FB' }, { at: '2027-01-01T00:00:00+11:00', name: '開始' }] };
const I = { id: 'i', kind: 'idea', name: '春節', from: '2027-01-25', to: '2027-02-06', steps: [], events: [] }, T = { id: 't', kind: 'try', name: '策略', from: '2026-12-27', to: '2027-01-10', check: '2027-01-10' };
const K = { id: 'k', kind: 'check', name: '字卡', from: '2026-12-25', check: '2027-01-01' }, H = { id: 'h', kind: 'check', name: '暫停的', check: '2026-12-17', paused: '2026-12-18' }, D = { id: 'd', kind: 'date', name: '到期', from: '2027-01-01', what: '' };
const A = [T, K, I, P, H, D];

let w = C.weeks('2027-01'); assert.equal(w.length, 6); assert.deepEqual([w[0][0], w[0][5], w[5][0], w[5][6]], ['2026-12-27', '2027-01-01', '2027-01-31', '2027-02-06']);
assert.equal(C.weeks('2026-02').length, 4, '剛好四週的月份'); assert.equal(C.weeks('2026-10').flat().length, 35, '換夏令時間的月份不會多一天');
assert.equal(C.shift('2026-12', 1), '2027-01'); assert.equal(C.shift('2027-01', -1), '2026-12');
const row = (l, w) => l.list.map(o => [o.type, o.x.id, o.c, o.n, o.lane, o.l, o.r]);
let l = C.lay(A, w[0], 9); assert.deepEqual(row(l).slice(0, 2), [['bar', 'g', 4, 2, 0, true, true], ['bar', 't', 0, 7, 1, true, false]], '元旦只佔 12/31、1/1');
assert.deepEqual(row(l).slice(2), [['step', 'g', 6, 1, 0, true, true], ['check', 'k', 5, 1, 2, true, true], ['date', 'd', 5, 1, 3, true, true], ['event', 'g', 5, 1, 4, true, true], ['event', 'g', 5, 1, 5, true, true]], '1/2 看結果自己一格，整天的在有時間的前面');
l = C.lay(A, w[0], 4); assert.deepEqual(l.more, [{ d: '2027-01-01', c: 5, n: 3, lane: 3 }], '放不下的收起來'); assert.equal(l.lanes, 4); assert.equal(C.lay(A, w[0], 6).more.length, 0, '剛好放得下就不收');
l = C.lay(A, w[2], 4); assert.deepEqual(row(l), [['bar', 't', 0, 1, 0, false, true], ['check', 't', 0, 1, 1, true, true]]);
const Q = (id, from, to) => ({ id, kind: 'project', name: id, from, to }); assert.deepEqual(C.lay([Q('a', '2027-01-03', '2027-01-04'), Q('b', '2027-01-05', '2027-01-06'), Q('c', '2027-01-04', '2027-01-05')], w[1], 4).list.map(x => x.x.id + x.lane), ['a0', 'c1', 'b0'], '不重疊的排同一層');
assert.deepEqual(C.day(A, '2027-01-01').map(x => x.name), ['元旦祝福', '策略', '字卡', '到期', '開始', 'FB'], '整天的在前，再照時間；台北 0 點在墨爾本同一天');
assert.deepEqual(C.day(A, '2027-01-02').map(x => [C.cat(x), x.name]), [['try', '策略'], ['project', '看結果・元旦祝福']]); assert.deepEqual(C.day(A, '2027-01-10').map(x => x.name), ['策略看成績']); assert.deepEqual(C.day(A, '2027-02-20'), []);
assert.equal(C.state(P, Z('2026-12-27T00:00:00Z')).t, '排好了，1/1 0 點自動送出'); assert.deepEqual(C.state(P, Z('2026-12-31T13:30:00Z')).act, ['cancel']);
assert.deepEqual(C.state(P, Z('2027-01-01T09:00:00Z')), { t: '送完了，等看結果' }, '送完就沒有取消');
const off = Object.assign({}, P, { send: Object.assign({}, P.send, { live: false }) }); assert.deepEqual(C.state(off, Z('2026-12-28T00:00:00Z')).act, ['resume']); assert.deepEqual(C.day([off], '2027-01-01').map(x => x.type), ['on'], '取消了就不列幾點送'); assert.deepEqual(C.day([off], '2027-01-02'), []); assert.equal(C.state(off, Z('2027-01-03T00:00:00Z')).act, undefined);
assert.deepEqual(C.state(I, 0).act, ['ok', 'no']); assert.deepEqual(P.steps.map(s => C.step(s, '2026-12-28')), ['done', 'you', 'wait']); assert.deepEqual(P.steps.map(s => C.step(s, '2027-01-05')), ['done', 'done', 'late']);
assert.deepEqual(C.need(A, '2026-12-28').map(x => x.id), ['i'], '暫停的不算過期'); assert.deepEqual(C.need(A, '2027-01-05').map(x => x.id), ['k', 'i', 'g']); assert.deepEqual(C.need([off], '2027-01-05'), []);
// 輪到他、Claude 正在做（2026-12-28）
const N = (kind, steps) => ({ id: 'n', kind, name: '春節', from: '2027-02-05', to: '2027-02-06', steps, events: [] }), t0 = Z('2027-01-26T00:00:00Z'), pick = { kind: 'pick', imgs: [{ img: 'a' }, { img: 'b' }] };
const n1 = N('project', [{ t: '找', date: '2027-01-25', run: 'claude', woke: '2027-01-26' }, { t: '選', date: '2027-01-28', you: true }]), n2 = N('project', [{ t: '找', date: '2027-01-25', done: '2027-01-26' }, { t: '選', date: '2027-01-28', you: true, ask: pick }]), n3 = N('project', [{ t: '看信', date: '2027-01-30', you: true, ask: { kind: 'send', img: 'a' } }]);
assert.deepEqual(C.state(n1, t0), { t: '正在做：找', act: ['no'] }); assert.deepEqual(C.state(n2, t0), { t: '等你：選', ask: pick, act: ['redo', 'no'] }); assert.deepEqual(C.state(n3, t0).act, ['go', 'no']);
assert.deepEqual(C.need([n2, n3], '2027-01-26').length, 2, '卡片好了就算等他，不用等日期'); assert.deepEqual(C.need([N('project', [{ t: '選', date: '2027-01-28', you: true }])], '2027-01-26'), []);
const press = C.mark(n2), later = JSON.parse(JSON.stringify(n2)); assert.equal(C.apply([n2], { n: { a: 'pick', at: 1, m: press } }, 2)[0].saving, true); later.steps[1].done = '2027-01-26'; assert.equal(C.apply([later], { n: { a: 'pick', at: 1, m: press } }, 2)[0].saving, undefined, '存進去就不再顯示正在存');
const at = 1e12, ap = (a, id, now) => C.apply(A, { [id]: { a, at } }, now || at + 1e3);
assert.equal(ap('cancel', 'g').find(x => x.id === 'g').send.live, false); assert.equal(ap('cancel', 'g', at + 19e5).find(x => x.id === 'g').send.live, true, '半小時還沒存進去就照網站的');
assert.equal(ap('no', 'i').length, A.length - 1); assert.equal(ap('ok', 'i').find(x => x.id === 'i').kind, 'project'); assert.ok(!C.apply([off], { g: { a: 'cancel', at } }, at + 1)[0].saving, '網站更新了就不再寫存檔中');
assert.deepEqual(C.day(A, '2027-01-01', { project: 1, date: 1 }).map(x => x.name), ['策略', '字卡'], '不看專案，步驟和時間也一起收'); assert.equal(C.lay(A, w[0], 4, { check: 1, project: 1 }).lanes, 2);
console.log('日曆的計算測試通過');
