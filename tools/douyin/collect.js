// 在自己登入的 Chrome 打開 https://www.douyin.com/user/self?showTab=favorite_collection ，貼到 DevTools Console 執行
// 會一直往下捲到「暂时没有更多了」（3849 支約 15 分鐘），收集每支的編號、類型、按讚數、標題，最後下載 favorites.json
// 之後把新的候選標題給 Claude 看，挑好加進 picks.tsv / ids.txt，再跑 python tools/douyin/build.py
(async () => {
  const seen = new Map();
  const grab = () => document.querySelectorAll('a[href*="/video/"], a[href*="/note/"]').forEach(a => {
    const m = /\/(video|note)\/(\d+)/.exec(a.href); if (!m) return;
    const t = (a.innerText || '').replace(/\s+/g, ' ').trim();
    if (!seen.has(m[2]) || t.length > seen.get(m[2]).t.length) seen.set(m[2], { id: m[2], kind: m[1], t });
  });
  const sc = [...document.querySelectorAll('*')].filter(el => el.scrollHeight > el.clientHeight + 200 && /auto|scroll/.test(getComputedStyle(el).overflowY));
  let last = -1, same = 0;
  for (let i = 0; i < 600 && same < 8; i++) {
    grab(); window.scrollTo(0, document.documentElement.scrollHeight); sc.forEach(el => el.scrollTop = el.scrollHeight);
    await new Promise(r => setTimeout(r, 1800));
    if (seen.size === last) same++; else { same = 0; last = seen.size; }
    console.log('已收集', seen.size);
  }
  grab();
  const rows = [...seen.values()].map(x => { const m = /^([\d.]+万?)\s+(.*)$/.exec(x.t) || [null, '', x.t]; return { id: x.id, kind: x.kind, likes: m[1], t: m[2] }; });
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(rows)], { type: 'application/json' })); a.download = 'favorites.json'; a.click();
})();
