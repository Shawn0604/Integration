# -*- coding: utf-8 -*-
"""本機預覽統整 App：python tools/dev.py → http://localhost:8780/admin/boss/
boss/ 直接從這個 repo 讀；/admin/rules.js、/admin/timeline.js 是 podcast-collection 的共用排程，從 GitHub 抓（公開 repo）
不在 fiveminute.today 上，App 會自動用示意資料"""
import http.server, os, urllib.request
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RAW = 'https://raw.githubusercontent.com/Shawn0604/podcast-collection/main/site/admin/'
CACHE = {}
class H(http.server.SimpleHTTPRequestHandler):
    def send(self, body, ctype, code=200):
        self.send_response(code); self.send_header('Content-Type', ctype); self.send_header('Cache-Control', 'no-store'); self.end_headers(); self.wfile.write(body)
    def do_GET(self):
        path = self.path.split('?')[0].split('#')[0]
        if path in ('/admin/rules.js', '/admin/timeline.js'):
            name = path.rsplit('/', 1)[1]
            if name not in CACHE: CACHE[name] = urllib.request.urlopen(RAW + name, timeout=20).read()
            return self.send(CACHE[name], 'text/javascript; charset=utf-8')
        if path in ('/', '/admin/boss'): self.send_response(302); self.send_header('Location', '/admin/boss/'); self.end_headers(); return
        if path.startswith('/admin/boss/'):
            f = os.path.join(ROOT, 'boss', path[len('/admin/boss/'):] or 'index.html')
            if os.path.isfile(f):
                ext = os.path.splitext(f)[1]
                ctype = {'.html': 'text/html; charset=utf-8', '.json': 'application/json; charset=utf-8', '.png': 'image/png'}.get(ext, 'application/octet-stream')
                return self.send(open(f, 'rb').read(), ctype)
        self.send(b'not found', 'text/plain', 404)
port = int(os.environ.get('PORT', 8780))
print('http://localhost:%d/admin/boss/' % port)
http.server.ThreadingHTTPServer(('127.0.0.1', port), H).serve_forever()
