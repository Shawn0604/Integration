// 求職計算的測試：node tools/test_job.js（公司都是假的）
const A = require('assert'), J = require('../boss/job.js'), T = '2026-12-24';
const C = { support: ['IT Support Officer L1 & IT Services Officer L2', 'Desktop Support', 'IT Technician', 'L1 Network and Desktop Support', 'Customer Support Consultant, Level 1 Tech Support', 'Field Service Technician', 'ICT Support Technician/Warehouse Assistant', 'Service Desk Analyst'],
  system: ['System Engineer', 'DevOps & Systems Administrator (Part-Time)', 'Active Directory Engineer', 'Cyber Security Specialist', 'Application Admin'],
  dev: ['Applications Analyst', 'Incident Data Analyst', 'Software Tester (Mid-Level)', 'Automation Test Analyst', 'Data Engineer - 2-3 years experience', 'Junior Software Developer (PHP)', 'Business Analyst'],
  other: ['Retail Sales Associate - Part Time', 'Customer Experience Associate (AI & Automation)', 'Technology, Art & Design Assistant (0.6FTE, Fixed-Term)', 'Video Podcast Studio Technician & Producer'], none: ['', '（信中沒寫職位）'] };
for (const k in C) C[k].forEach(t => A.equal(J.catOf(t), k, t));
A.ok(J.part('IT Support (Casual)') && J.part('X Part-Time') && J.part('Y (0.6FTE)') && !J.part('IT Support'));
const r = (date, title, status, result, company = 'A') => ({ date, title, status: status || '已投遞', result: result || '', company, channel: 'SEEK' });
const many = (n, title, date = '2026-12-20', st) => Array.from({ length: n }, (_, i) => r(date, title, st, st ? '2026-12-22' : '', 'C' + i));
let m = J.jobModel({ rows: many(6, 'Business Analyst', '2026-12-20', '未錄取').concat(many(4, 'IT Technician'), [r('2026-12-01', 'IT Technician'), r('2026-11-08', 'IT Technician', '', '', '（信中沒寫公司）')]) }, T);
A.equal(m.title, '前天收到 6 封拒絕信'); A.equal(m.sub, '一共 12 封，5 封還在等，6 封沒錄取'); A.match(m.late, /最慢 2 天就到，現在有 5 封/); A.match(m.advice.title, /^這週六先投 IT 支援兼職，最近投的 12 封裡這類只有 6 封$/); A.ok(m.advice.why.includes('上一封是 4 天前投的 IT Technician')); A.deepEqual(m.ages, [4, 0, 1]); A.equal(m.stale.length, 1); A.equal(m.auto.length, 1); A.equal(m.wait.length, 5); A.equal(m.advice.key, 'focus'); A.equal(m.week, 10);
A.equal(J.jobModel({ rows: m.rows }, T, { [J.keyOf(m.stale[0])]: 1 }).stale.length, 0);  // 放掉的不再列
m = J.jobModel({ rows: many(12, 'IT Technician') }, T); A.equal(m.advice.key, 'resume'); A.equal(m.sub, '一共 12 封，12 封還在等，0 封沒錄取'); A.equal(m.title, '4 天沒有新消息，12 封還在等');
m = J.jobModel({ rows: many(12, 'IT Technician').concat(r('2026-12-21', 'IT Technician', '面試', '', 'Z')) }, T); A.equal(m.advice.key, 'reply'); A.equal(m.title, '有 1 家回覆你，最近的是 Z');
m = J.jobModel({ rows: many(12, 'IT Technician').concat(r('2026-12-01', 'IT Technician', '面試', '', 'Z')) }, T); A.equal(m.advice.key, 'more');
{ // 標題跟著最近發生的事變，隔天打開就不一樣
  const X = [r('2026-12-23', 'IT Technician'), r('2026-12-23', 'Business Analyst'), r('2026-12-21', 'Business Analyst', '未錄取', '2026-12-24')], at = d => J.jobModel({ rows: X }, d).title;
  A.deepEqual(['2026-12-24', '2026-12-25', '2026-12-27', '2026-12-29'].map(at), ['今天收到 1 封拒絕信，昨天投了 2 封', '昨天收到 1 封拒絕信，前天投了 2 封', '3 天前收到 1 封拒絕信', '5 天沒有新消息，2 封還在等']);
  A.equal(J.jobModel({ rows: [r(T, 'x'), r('2026-12-21', 'y', '未錄取', T)] }, T).title, '今天投了 1 封，也收到 1 封拒絕信');
}
A.equal(J.jobModel({ rows: [] }, T).title, '還沒有投遞紀錄'); A.equal(J.jobModel({ total: 3 }, T), null); A.equal(J.jobModel({ rows: many(2, 'x') }, T).advice.key, 'start');
A.ok(J.holiday('2026-12-24') && J.holiday('2027-01-04') && !J.holiday('2027-01-05') && !J.holiday('2026-12-10'));
m = J.jobModel({ rows: [r('2026-11-20', 'IT Technician'), r('2026-11-20', 'IT Technician', '面試', '', 'B'), r('2026-12-15', 'IT Technician', '', '', '（信中沒寫公司）')] }, T); A.equal(m.auto.length, 1); A.equal(m.rep.length, 1); A.equal(m.wait.length, 1);  // 過 30 天自動收起，有回覆的不收
A.equal(m.total, m.wait.length + m.rej.length + m.rep.length + m.gone.length + m.auto.length);
const run = (d, h, rows) => (J.weekly(rows || [], d, h) || {}).st, SAT = '2026-12-26';  // 12/26 是週六
A.deepEqual([run(SAT, 9), run(SAT, 15), run(SAT, 23), run('2026-12-27', 9), run('2026-12-28', 9), run('2026-12-29', 9), run(T, 12)], ['wait', 'going', 'going', 'miss', 'miss', undefined, undefined]);
A.equal(run(SAT, 20, [r(SAT, 'x')]), 'ok'); A.equal(run('2026-12-28', 9, [r(SAT, 'x')]), undefined); A.equal(run('2026-12-28', 9, [r('2026-12-25', 'x')]), 'miss'); A.equal(run('2026-12-27', 9, [r('2026-12-27', 'x')]), 'ok'); A.equal(run(T, 12, [r(T, 'x')]), 'ok');
const all = JSON.stringify([m, J.jobModel({ rows: many(6, 'Business Analyst') }, T)]); A.ok(!all.includes('。'));
console.log('求職計算測試通過');
// 同步（boss/state.js）
(async () => {
  const S = require('../boss/state.js'), mem = o => ({ getItem: k => o[k] || null, setItem: (k, v) => { o[k] = v; } });
  let srv = { seen: ['aaaa'], drop: [], ask: [] }, up = true, n = 0;
  const send = async ops => { n++; if (!up) return false; ops.forEach(o => { srv[o.t] = srv[o.t].filter(k => k !== o.k); if (o.v) srv[o.t].push(o.k); }); return true; };
  const p = S.make(mem({}), send), d = S.make(mem({}), send);
  p.seed('seen', ['bbbb']); p.merge(srv); await p.flush(); A.deepEqual(srv.seen.sort(), ['aaaa', 'bbbb']); A.ok(p.has('seen', 'aaaa'));  // 第一次：兩邊合起來
  d.merge(srv); A.ok(d.has('seen', 'bbbb')); await d.set('drop', ['j001', 'j002'], 1); p.merge(srv); A.ok(p.has('drop', 'j002'));
  await p.set('drop', 'j002', 0); d.merge(srv); A.ok(!d.has('drop', 'j002') && d.has('drop', 'j001'));  // 復原也同步
  up = false; await d.set('seen', 'cccc', 1); A.equal(d.waiting(), 1); d.merge({ seen: [], drop: [], ask: [] }); A.ok(d.has('seen', 'cccc')); await d.flush(); up = true; await d.flush(); A.equal(d.waiting(), 0); A.ok(srv.seen.includes('cccc'));  // 斷線不會掉
  await d.set('drop', '2026|壞的', 1); A.equal(d.waiting(), 0); A.equal(S.make(mem({ boss_state: JSON.stringify({ q: [{ t: 'drop', k: 'a|b', v: 1 }, { t: 'seen', k: 'dddd', v: 1 }] }) }), send).waiting(), 1);  // 壞編號不會卡住
  d.merge(undefined); A.ok(d.has('seen', 'cccc'));  // 舊版後台沒給就不動
  A.match(J.keyOf({ date: '2026-12-01', company: '甲', title: 'x' }), /^j[0-9a-z]{7}$/);
  const l = J.letter({ date: '2026-12-06', company: 'Acme', title: 'IT Technician', channel: 'SEEK' }); A.match(l, /Hi Acme team,\n\nI applied for the IT Technician role on 6 December through SEEK/);
  A.match(J.letter({ date: '2026-12-07', company: 'Acme PTY LTD', title: 'IT Support | Casual | Melbourne', channel: 'SEEK' }), /Hi Acme team,\n\nI applied for the IT Support role on/);
  console.log('同步測試通過');
})();
