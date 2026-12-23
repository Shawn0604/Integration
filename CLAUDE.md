# Integration

Shawn 的整合 App（老闆 App），說明看 README.md

- 回覆、介面文字一律繁體中文（台灣用語），介面文字不要句號
- 改 `boss/index.html` 後先 `python tools/dev.py` 預覽（http://localhost:8780/admin/boss/），手機 375 和寬視窗 1000、1366、1600，淺色深色都要看
- 桌機版（視窗 ≥960px，body.w）是另一套版面：`desk*` 函式，參考 Mercury、Linear、Vercel 的做法：左邊側欄退到背景、內容最寬 1144、字重只用 400／500、邊框極淡、狀態用一個小圓點加文字；紅色只給主要按鈕、下一個、要處理的事
- 〈勵志〉放的是影片實際講了什麼，一條一條的重點，不是主旨：重點寫在 `tools/douyin/points.txt`（`# 影片編號後 6 碼`，下面一行一條，不要句號），改完跑 `python tools/douyin/build.py` 產生 `boss/motivation.json`；沒有重點的影片不會出現在 App，看不到內容的寧可不放，不要猜
- 手機版（<960px）是 `page*` 函式，內容區 ≥720px 會分兩欄（`C1`／`C2`），不要被桌機版的改動影響
- 完成直接推 main，`sync.yml` 會同步到 podcast-collection 部署（Actions 壞了就手動 `python tools/sync.py`）；repo 是公開的，不要放密碼、金鑰或私人資料；推完到 podcast-collection 的 Actions 看 `deploy site` 成功才算上線
- 後台 API 在 podcast-collection 的 `functions/admin/api/[[path]].js`，要新資料就去那邊加
