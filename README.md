# Integration

Shawn 的整合 App，第一個放進來的是老闆 App（手機加到主畫面叫「今天」）：一機在手看所有專案

- 網址：https://fiveminute.today/admin/boss/
- 登入：Cloudflare Access，只有 Shawn 進得來，跟早上五分鐘後台同一套

## 資料夾

| 路徑 | 內容 |
|---|---|
| `boss/` | 老闆 App 本體：`index.html`（整個 App）、`motivation.json`（勵志精選）、主畫面圖示 |
| `tools/dev.py` | 本機預覽：`python tools/dev.py` 後打開 http://localhost:8780/admin/boss/ ，用示意資料 |
| `tools/douyin/` | 勵志精選怎麼來的：`picks.tsv`（挑選和說明）、`ids.txt`（抖音影片編號）、`build.py`（合成 `boss/motivation.json`）|
| `tools/sync.py` | 把 `boss/` 同步到 podcast-collection 的 `site/admin/boss/` 推上去，那邊自動部署 |
| `.githooks/pre-push` | 推 main 時自動跑 `tools/sync.py`（新電腦要先 `git config core.hooksPath .githooks`）|

## 怎麼上線

老闆 App 要跟早上五分鐘同一個網址，才能直接讀後台 API（`/admin/api/*`）又不用多一套登入，所以：

1. 在這裡改 `boss/`，推上 main
2. pre-push hook 跑 `tools/sync.py`，把檔案複製到 podcast-collection 的 `site/admin/boss/` 並推上去（用這台電腦的 GitHub 登入）
   不用 GitHub Actions：Integration 是私人 repo，私人 repo 的 Actions 要付費
3. podcast-collection 的 `site.yml` 部署到 Cloudflare Pages

後台 API、`/admin/rules.js`、`/admin/timeline.js`、英文推薦的排程（`tool/english.js`）還是在 podcast-collection，App 只讀它們

**不要直接改 podcast-collection 的 `site/admin/boss/`**，下次同步會被這裡蓋掉
