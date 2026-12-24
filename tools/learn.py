# -*- coding: utf-8 -*-
"""〈今日重點〉和搜尋用的資料（12-24）：python tools/learn.py <podcast-collection 資料夾> <輸出 learn.json>
來源都是已經公開的內容：每期日報的重點（中文、亞洲英文版）、名詞解釋、主題研究、公司故事、供應鏈文章
learn.yml 每天自動跑，放在這個 repo 的 data 分支，頁面直接讀，不用重新部署網站。這裡只整理，不出題；要考的只有英文（eng）"""
import datetime, glob, json, os, re, sys, urllib.request
PC, OUT = sys.argv[1], sys.argv[2]
rd = lambda *p: json.load(open(os.path.join(PC, *p), encoding='utf-8'))
txt = lambda s: re.sub(r'\s+', ' ', re.sub(r'。(?=$|\s)', '', str(s or '')).replace('。', '，')).strip(' ，')
en = lambda s: re.sub(r'\s+', ' ', str(s or '')).strip()
def fnv(s):
    h = 2166136261
    for c in s: h = ((h ^ ord(c)) * 16777619) & 0xffffffff
    o = ''
    while h: h, r = divmod(h, 36); o = '0123456789abcdefghijklmnopqrstuvwxyz'[r] + o
    return o.rjust(7, '0')
# 主題的關鍵字：用標題裡的詞去找最近哪一期日報提到
STOP = {'整體', '成本', '市場', '企業', '風險', '政治', '現金流', '修正', '利率', '通膨', '平均', '資本支出'}
words = lambda s: [w for w in re.split(r'[\s：:（）()、／/與和的—–\-]+', s) if len(w) >= 3 and w not in STOP]
head = lambda s: re.sub(r'^.*?[｜|]\s*', '', str(s or ''))

news = []
for f in sorted(glob.glob(os.path.join(PC, 'issues', '2026-*', 'summary.json')) + glob.glob(os.path.join(PC, 'issues', '202[7-9]-*', 'summary.json'))):
    d = os.path.basename(os.path.dirname(f)); j = json.load(open(f, encoding='utf-8')); t = [txt(x) for x in j.get('takeaways') or []]
    if not t: continue
    ev = j.get('takeaway_events') or []
    x = {'d': d, 's': txt(head(j.get('subject'))), 'h': txt(j.get('headline')), 't': t, 'e': [txt(v) for v in ev] if len(ev) == len(t) else []}
    for p in ('en-asia', 'en'):
        g = os.path.join(PC, 'issues', d, p, 'summary.json')
        if os.path.exists(g):
            e = json.load(open(g, encoding='utf-8')); x['en'] = {'h': en(e.get('headline')), 't': [en(v) for v in e.get('takeaways') or []], 'u': '/en/issues/%s/%s' % (d, 'asia/' if p == 'en-asia' else '')}; break
    news.append(x)
terms = [{'k': 'g' + fnv(x['slug']), 'q': x['zh']['term'], 'a': txt(x['zh']['short']), 'en': en(x['en']['short']), 'u': '/learn/%s/' % x['slug'], 'm': x['zh'].get('match') or [x['zh']['term']]} for x in rd('content', 'glossary.json')['terms']]
topics = []
for f in sorted(glob.glob(os.path.join(PC, 'knowledge', 'topics', '*.md'))):
    n = os.path.basename(f)[:-3]; s = open(f, encoding='utf-8').read().replace('\r\n', '\n')
    if n.startswith('_'): continue
    t, a = re.search(r'^title:\s*(.+)$', s, re.M), re.search(r'^## 一句話\n+(.+)$', s, re.M)
    if t and a: topics.append({'k': 'k' + fnv(n), 'q': txt(t.group(1)), 'a': txt(re.sub(r'\[S\d+\]', '', a.group(1))), 'u': 'https://github.com/Shawn0604/podcast-collection/blob/main/knowledge/topics/%s.md' % n, 'm': words(t.group(1))})
eng = rd('state', 'english.json').get('phrases') or []  # 〈英文聽力〉每天留下的說法（tool/english_notes.js，每一句都重聽對過）
firms = [{'q': txt(v['zh']['h1']), 'a': txt(v['zh']['lead']), 'p': [txt(p) for p in v['zh'].get('tldr') or []], 'u': '/companies/%s/' % k} for k, v in rd('content', 'company_stories.json')['stories'].items()]
try: MUST = rd('data', 'must_know.json')['items']  # 不得不知道（podcast-collection 的 tool/must_know.js，人名和數字都對過原文）
except (OSError, ValueError, KeyError): MUST = {}
must = {x['id']: MUST[x['id']] for x in rd('data', 'english', 'listen.json')['talks'] if x['id'] in MUST}  # 整份片單都放：換片的排程常比這裡晚，只放今天那支會對不上
supply = []
def heads(i):  # 文章裡的小標（◆）就是這篇的重點，整理文章時就寫好了，不用再叫 AI
    f = [x for x in glob.glob(os.path.join(PC, 'notes', 'watch', '*.md')) if x.endswith('-' + i + '.md')]
    return [txt(x) for x in re.findall(r'^◆\s*(.+)$', open(f[0], encoding='utf-8').read(), re.M) if '市場觀察' not in x][:4] if f else []
if os.path.exists(OUT):  # 讀不到就沿用上一次的
    try: supply = json.load(open(OUT, encoding='utf-8')).get('supply') or []
    except ValueError: pass
try:
    q = urllib.request.Request('https://fiveminute.today/supply/index.json', headers={'User-Agent': 'integration-learn'})
    supply = [{'d': x['slot'], 't': txt(x['title']), 'l': txt(x.get('lead')), 'c': x.get('channel'), 'u': x['url'], 'm': x.get('mins'), 'p': heads(x['id']), 'k': MUST.get(x['id'])} for x in json.load(urllib.request.urlopen(q, timeout=20)).get('items') or []]
except Exception as e: print('供應鏈文章讀不到，沿用上一次的：', e)
o = {'v': 1, 'at': datetime.datetime.now(datetime.timezone.utc).strftime('%Y-%m-%dT%H:%M:%SZ'), 'news': news[::-1][:200], 'terms': terms, 'topics': topics, 'firms': firms, 'supply': supply, 'eng': eng, 'must': must}
assert len(news) >= 40 and len(terms) >= 10, '資料太少，可能路徑錯了'
json.dump(o, open(OUT, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print('日報 %d 期、名詞 %d、主題 %d、公司 %d、供應鏈 %d，%d KB' % (len(news), len(terms), len(topics), len(firms), len(supply), os.path.getsize(OUT) // 1024))
