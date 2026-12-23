# -*- coding: utf-8 -*-
"""picks.tsv（挑了哪些、分類、標題）＋ ids.txt（編號）＋ points.txt（每支的重點）→ boss/motivation.json
points.txt 的格式：# 影片編號（或最後 6 碼），下面一行一條重點"""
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
for x in items:
    if points.get(x['id']):
        x['p'] = points[x['id']]
random.seed(20261223)
random.shuffle(items)
print(len(items), '支，有重點的', sum('p' in x for x in items), '支，共', sum(len(x.get('p', [])) for x in items), '條')
json.dump({'updated': '2026-12-23', 'source': '抖音收藏 3849 支', 'cats': list(CAT.values()), 'items': items},
          open(os.path.join(base, '..', '..', 'boss', 'motivation.json'), 'w', encoding='utf-8', newline='\n'), ensure_ascii=False, separators=(',', ':'))
