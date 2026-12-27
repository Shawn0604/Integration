// 日曆的計算：node tools/test_cal.js
'use strict';
const assert = require('assert'), C = require('../boss/cal.js'), Z = s => Date.parse(s);
const P = { id: 'g', kind: 'project', name: '元旦祝福', from: '2026-12-27', to: '2027-01-02', send: { live: true, until: '2026-12-31T20:00:00+11:00', end: '2027-01-01T19:00:00+11:00' },
  steps: [{ t: '圖', date: '2026-12-27', done: '2026-12-27' }, { t: '看英文', date: '2026-12-31', you: true, opt: true }, { t: '看結果', date: '2027-01-02' }], events: [{ at: '2027-01-01T00:00:00+08:00', name: 'FB' }, { at: '2027-01-01T00:00:00+11:00', name: '開始' }] };
const I = { id: 'i', kind: 'idea', name: '春節', from: '2027-01-25', to: '2027-02-06', steps: [], events: [] }, T = { id: 't', kind: 'try', name: '策略', from: '2026-12-27', to: '2027-01-10', check: '2027-01-10' };
const K = { id: 'k', kind: 'check', name: '字卡', from: '2026-12-25', check: '2027-01-01' }, H = { id: 'h', kind: 'check', name: '暫停的', check: '2026-12-17', paused: '2026-12-18' }, D = { id: 'd', kind: 'date', name: '到期', from: '2027-01-01', what: '' };
const A = [T, K, I, P, H, D];

let w = C.weeks('2027-01'); assert.equal(w.length, 6); assert.deepEqual([w[0][0], w[0][5], w[5][0], w[5][6]], ['2026-12-27', '2027-01-01', '2027-01-31', '2027-02-06']);
assert.equal(C.weeks('2026-02').length, 4, '剛好四週的月份'); assert.equal(C.weeks('2026-10').flat().length, 35, '換夏令時間的月份不會多一天');
assert.equal(C.shift('2026-12', 1), '2027-01'); assert.equal(C.shift('2027-01', -1), '2026-12');
let b = C.bars(A, w[0]); assert.deepEqual(b.map(x => [x.x.id, x.c, x.n, x.lane, x.l, x.r]), [['g', 0, 7, 0, true, true], ['t', 0, 7, 1, true, false]]);
b = C.bars(A, w[2]); assert.deepEqual(b.map(x => [x.x.id, x.c, x.n, x.lane, x.l, x.r]), [['t', 0, 1, 0, false, true]]);
b = C.bars([{ id: 'a', kind: 'project', from: '2027-01-03', to: '2027-01-04' }, { id: 'b', kind: 'project', from: '2027-01-05', to: '2027-01-06' }, { id: 'c', kind: 'project', from: '2027-01-04', to: '2027-01-05' }], w[1]); assert.deepEqual(b.map(x => x.x.id + x.lane), ['a0', 'c1', 'b0'], '不重疊的排同一層');
assert.deepEqual(C.marks(A, '2027-01-01').map(x => x.id), ['k', 'd']);
assert.deepEqual(C.day(A, '2027-01-01').map(x => x.name), ['開始', 'FB', '字卡', '到期', '策略'], '照時間，台北 0 點在墨爾本同一天');
assert.deepEqual(C.day(A, '2027-01-02').map(x => [x.name, x.s]), [['元旦祝福', '看結果'], ['策略', '']]); assert.deepEqual(C.day(A, '2027-02-20'), []);
assert.equal(C.state(P, Z('2026-12-27T00:00:00Z')).t, '排好了，1/1 0 點自動送出'); assert.deepEqual(C.state(P, Z('2026-12-31T13:30:00Z')).act, ['cancel']);
assert.deepEqual(C.state(P, Z('2027-01-01T09:00:00Z')), { t: '送完了，等看結果' }, '送完就沒有取消');
const off = Object.assign({}, P, { send: Object.assign({}, P.send, { live: false }) }); assert.deepEqual(C.state(off, Z('2026-12-28T00:00:00Z')).act, ['resume']); assert.equal(C.state(off, Z('2027-01-03T00:00:00Z')).act, undefined);
assert.deepEqual(C.state(I, 0).act, ['ok', 'no']); assert.deepEqual(P.steps.map(s => C.step(s, '2026-12-28')), ['done', 'you', 'wait']); assert.deepEqual(P.steps.map(s => C.step(s, '2027-01-05')), ['done', 'done', 'late']);
assert.deepEqual(C.need(A, '2026-12-28').map(x => x.id), ['i'], '暫停的不算過期'); assert.deepEqual(C.need(A, '2027-01-05').map(x => x.id), ['k', 'i', 'g']); assert.deepEqual(C.need([off], '2027-01-05'), []);
const at = 1e12, ap = (a, id, now) => C.apply(A, { [id]: { a, at } }, now || at + 1e3);
assert.equal(ap('cancel', 'g').find(x => x.id === 'g').send.live, false); assert.equal(ap('cancel', 'g', at + 19e5).find(x => x.id === 'g').send.live, true, '半小時還沒存進去就照網站的');
assert.equal(ap('no', 'i').length, A.length - 1); assert.equal(ap('ok', 'i').find(x => x.id === 'i').kind, 'project'); assert.ok(!C.apply([off], { g: { a: 'cancel', at } }, at + 1)[0].saving, '網站更新了就不再寫存檔中');
console.log('日曆的計算測試通過');
