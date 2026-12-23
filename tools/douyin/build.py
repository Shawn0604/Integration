# -*- coding: utf-8 -*-
import json, sys, random
base = sys.argv[1] if len(sys.argv) > 1 else __import__("os").path.dirname(__import__("os").path.abspath(__file__))
ids = {}
for line in open(base + '/ids.txt', encoding='utf-8'):
    for r in line.strip().split(';'):
        if not r: continue
        i, vid, k, likes = r.split(',')
        ids[int(i)] = (vid, k, likes)
CAT = {'L': '人生與心態', 'C': '認知與思維', 'D': '自律與行動', 'B': '創業與財富', 'P': '人物與演講'}
items = []
for line in open(base + '/picks.tsv', encoding='utf-8'):
    i, c, note = line.rstrip('\n').split('\t')
    vid, k, likes = ids[int(i)]
    items.append({'id': vid, 'k': k, 'c': CAT[c], 't': note, 'likes': likes})
random.seed(20261223)
random.shuffle(items)
print(len(items), len(set(x['id'] for x in items)))
json.dump({'updated': '2026-12-23', 'source': '抖音收藏 3849 支', 'cats': list(CAT.values()), 'items': items},
          open(sys.argv[2] if len(sys.argv) > 2 else base + '/../../boss/motivation.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
