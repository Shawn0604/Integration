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
A.equal(m.title, '投了 12 封，還沒有人找你面試'); A.match(m.sub, /都在 2 天內到，超過 2 天沒消息/); A.deepEqual(m.ages, [4, 0, 2]); A.equal(m.stale.length, 1); A.equal(m.lost.length, 1); A.equal(m.advice.key, 'focus'); A.equal(m.week, 10);
A.equal(J.jobModel({ rows: m.rows }, T, { [J.keyOf(m.stale[0])]: 1 }).stale.length, 0);  // 放掉的不再列
m = J.jobModel({ rows: many(12, 'IT Technician') }, T); A.equal(m.advice.key, 'resume'); A.equal(m.sub, '12 封還在等，0 封沒錄取');
m = J.jobModel({ rows: many(12, 'IT Technician').concat(r('2026-12-21', 'IT Technician', '面試', '', 'Z')) }, T); A.equal(m.advice.key, 'reply'); A.match(m.title, /有 1 家回覆你/);
m = J.jobModel({ rows: many(12, 'IT Technician').concat(r('2026-12-01', 'IT Technician', '面試', '', 'Z')) }, T); A.equal(m.advice.key, 'more');
A.equal(J.jobModel({ rows: [] }, T).title, '還沒有投遞紀錄'); A.equal(J.jobModel({ total: 3 }, T), null); A.equal(J.jobModel({ rows: many(2, 'x') }, T).advice.key, 'start');
A.ok(J.holiday('2026-12-24') && J.holiday('2027-01-04') && !J.holiday('2027-01-05') && !J.holiday('2026-12-10'));
const all = JSON.stringify([m, J.jobModel({ rows: many(6, 'Business Analyst') }, T)]); A.ok(!all.includes('。'));
console.log('求職計算測試通過');
