# -*- coding: utf-8 -*-
"""上線前替 index.html 裡的 job.js、state.js、learn.js、cal.js 加上版本號（內容的雜湊）：python tools/stamp.py <boss 資料夾>
為什麼：2026-12-24 正式站新畫面配到瀏覽器存著的舊 job.js，「放掉」存不進去。sync.yml 和 sync.py 都會自動跑，不用手動"""
import hashlib, os, re, sys
d = sys.argv[1]; f = os.path.join(d, 'index.html'); s = open(f, encoding='utf-8', newline='').read()
for n in ('job.js', 'state.js', 'learn.js', 'cal.js'):
    v = hashlib.sha256(open(os.path.join(d, n), 'rb').read()).hexdigest()[:8]
    s, c = re.subn(r'<script src="%s(\?v=\w+)?">' % re.escape(n), '<script src="%s?v=%s">' % (n, v), s)
    assert c == 1, n + ' 在 index.html 找到 %d 次' % c
open(f, 'w', encoding='utf-8', newline='').write(s); print('版本號好了')
