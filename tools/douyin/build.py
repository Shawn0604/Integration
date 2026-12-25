# -*- coding: utf-8 -*-
"""picks.tsv（挑了哪些、分類、標題）＋ ids.txt（編號）＋ one.txt（每支的結論和有用的句子）→ boss/motivation.json
points.txt 是影片實際講了什麼的筆記，只拿來對照，不會出現在 App；要放一支影片，先寫筆記，再到 one.txt 寫結論"""
import json, os, random
base = os.path.dirname(os.path.abspath(__file__))
rd = lambda f: open(os.path.join(base, f), encoding='utf-8')
ids = {}
for line in rd('ids.txt'):
    for r in line.strip().split(';'):
        if r:
            i, vid, k, likes = r.split(',')
            ids[int(i)] = (vid, k, likes)
CAT = {'L': '人生與心態', 'C': '認知與思維', 'D': '自律與行動', 'B': '創業與財富', 'P': '人物與演講'}
items = []
for line in rd('picks.tsv'):
    i, c, note = line.rstrip('\n').split('\t')
    vid, k, likes = ids[int(i)]
    items.append({'id': vid, 'k': k, 'c': CAT[c], 't': note, 'likes': likes.replace('.0万', '万').replace('万', ' 萬')})
points, cur = {}, None
for n, line in enumerate(rd('points.txt'), 1):
    line = line.strip()
    if line.startswith('#'):
        key = line[1:].strip()
        hit = [x['id'] for x in items if x['id'].endswith(key)]
        assert len(hit) == 1, (n, key, hit)
        cur = hit[0]
        assert cur not in points, (n, '重複', cur)
        points[cur] = []
    elif line:
        assert '。' not in line, (n, line)
        points[cur].append(line)
one = {}
for n, line in enumerate(rd('one.txt'), 1):
    line = line.strip()
    if not line or line.startswith('#'):
        continue
    key, title, *more = line.split('|')
    hit = [x['id'] for x in items if x['id'].endswith(key)]
    assert len(hit) == 1 and hit[0] in points, (n, key, hit)  # 沒有筆記可以對照的不放
    assert hit[0] not in one and more and all(more) and '。' not in line, (n, line)
    one[hit[0]] = (title, more)
items = [dict(id=x['id'], k=x['k'], c=x['c'], t=one[x['id']][0], p=one[x['id']][1]) for x in items if x['id'] in one]
random.seed(20261223)
random.shuffle(items)
print(len(items), '支，共', sum(len(x['p']) for x in items), '句')
json.dump({'updated': '2026-12-25', 'source': '抖音收藏 3849 支', 'cats': list(CAT.values()), 'items': items},
          open(os.path.join(base, '..', '..', 'boss', 'motivation.json'), 'w', encoding='utf-8', newline='\n'), ensure_ascii=False, separators=(',', ':'))
