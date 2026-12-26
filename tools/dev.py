# -*- coding: utf-8 -*-
"""本機預覽整個後台：python tools/dev.py → http://localhost:8780/admin/
〈總覽〉（/admin/boss/）從這個 repo 的 boss/ 讀，在電腦上會自動用示意資料；
早上五分鐘、供應鏈分析（/admin/）和共用的頂條（bar.css、bar.js）在 podcast-collection：
有 .sync/podcast-collection（tools/sync.py 會抓）就讀那份，API 用它的測試假資料；沒有就只從 GitHub 抓共用的檔案"""
import datetime, http.server, json, os, re, urllib.request
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PC = os.path.join(ROOT, '.sync', 'podcast-collection')
RAW = 'https://raw.githubusercontent.com/Shawn0604/podcast-collection/main/site'
CACHE = {}
TYPE = {'.html': 'text/html; charset=utf-8', '.json': 'application/json; charset=utf-8', '.png': 'image/png', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml'}

def api():
    """測試假資料：TODAY、D-1 這類日期換成今天算起的（和 podcast-collection 的 tool/check_admin.js 一樣）"""
    now = datetime.datetime.now(datetime.timezone.utc) + datetime.timedelta(hours=8)
    day = lambda k: (now + datetime.timedelta(days=0 if k == 'TODAY' else int(k[1:]))).strftime('%Y-%m-%d')
    def at(m):
        d = day(m[2])
        if m[1] == 'time': return '"time":"%s %s"' % (d, m[3])
        return '"at":"%s"' % (datetime.datetime.fromisoformat(d + 'T' + m[3] + ':00+08:00').astimezone(datetime.timezone.utc).strftime('%Y-%m-%dT%H:%M:%S.000Z'))
    t = open(os.path.join(PC, 'tool', 'fixtures', 'admin-api.json'), encoding='utf-8').read()
    t = re.sub(r'"(at|time)":\s*"(TODAY|D-?\d+)@(\d\d:\d\d)"', at, t)
    return json.loads(re.sub(r'"(TODAY|D-?\d+)"', lambda m: '"' + day(m[1]) + '"', t))

class H(http.server.SimpleHTTPRequestHandler):
    def send(self, body, ctype, code=200):
        self.send_response(code); self.send_header('Content-Type', ctype); self.send_header('Cache-Control', 'no-store'); self.end_headers(); self.wfile.write(body)
    def do_GET(self):
        path = self.path.split('?')[0].split('#')[0]
        if path in ('/', '/admin', '/admin/boss'): self.send_response(302); self.send_header('Location', '/admin/' if path != '/admin/boss' else '/admin/boss/'); self.end_headers(); return
        if '..' in path: return self.send(b'not found', 'text/plain', 404)
        if path.startswith('/admin/api/') and os.path.isdir(PC):
            return self.send(json.dumps(dict({'ok': True}, **api().get(path[11:].split('/')[0], {})), ensure_ascii=False).encode(), TYPE['.json'])
        if re.fullmatch(r'/supply/\d{4}-\d\d-\d\d(\.jpg|/)', path):  # 供應鏈文章的封面和全文：拿正式站的
            if path not in CACHE: CACHE[path] = urllib.request.urlopen(urllib.request.Request('https://fiveminute.today' + path, headers={'User-Agent': 'Mozilla/5.0'}), timeout=20).read()
            return self.send(CACHE[path], 'image/jpeg' if path.endswith('.jpg') else TYPE['.html'])
        name = path + ('index.html' if path.endswith('/') else '')
        f = os.path.join(ROOT, 'boss', name[len('/admin/boss/'):]) if name.startswith('/admin/boss/') else os.path.join(PC, 'site', name.lstrip('/'))
        if name == '/admin/boss/learn.json': f = os.path.join(ROOT, '.sync', 'learn.json')  # 今日重點的資料：python tools/learn.py .sync/podcast-collection .sync/learn.json
        ctype = TYPE.get(os.path.splitext(f)[1], 'application/octet-stream')
        if os.path.isfile(f): return self.send(open(f, 'rb').read(), ctype)
        if re.fullmatch(r'/admin/(rules|timeline|bar|find|sure)\.(js|css)', path):
            if path not in CACHE: CACHE[path] = urllib.request.urlopen(RAW + path, timeout=20).read()
            return self.send(CACHE[path], ctype)
        self.send(b'not found', 'text/plain', 404)

    def do_POST(self):
        body = self.rfile.read(int(self.headers.get('Content-Length') or 0)).decode('utf-8', 'ignore')
        if self.path == '/admin/api/assistant':  # 助手：電腦上預覽只回示意的答案
            return self.send(json.dumps({'ok': True, 'text': '示意回答：今天的內容都發出去了\n・供應鏈分析還差 3 篇\n・求職還差 10 封，建議先做這個', 'used': ['今天的進度', '求職'], 'next': [q for q in ['下一支影片幾點發', '昨天的成績怎麼樣', '這週哪條線落後，先做哪個', '這週數據和上週比怎麼樣'] if q not in body][:3], 'go': [{'t': '今天的流程', 'u': '/admin/#today'}], 'buttons': [], 'claude': ''}, ensure_ascii=False).encode(), TYPE['.json'])
        self.send(b'{"ok":false,"msg":"preview"}', TYPE['.json'])

port = int(os.environ.get('PORT', 8780))
print('http://localhost:%d/admin/' % port)
http.server.ThreadingHTTPServer.request_queue_size = 64  # 預設 5，一次開好幾頁會被拒絕
http.server.ThreadingHTTPServer(('127.0.0.1', port), H).serve_forever()
