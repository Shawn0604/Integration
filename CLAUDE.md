# Integration

Shawn 的整合 App（老闆 App），說明看 README.md

- 回覆、介面文字一律繁體中文（台灣用語），介面文字不要句號
- 改 `boss/index.html` 後先 `python tools/dev.py` 預覽（http://localhost:8780/admin/boss/），手機 375 和寬視窗 880、1280，淺色深色都要看
- 桌機版（視窗 ≥960px，body.w）是另一套版面：`desk*` 函式，上方頁首分頁、數字列、卡片網格、表格，學早上五分鐘後台但更莊重（實心卡片、黑白灰，紅色只給目前分頁、下一個、主要按鈕）
- 手機版（<960px）是 `page*` 函式，內容區 ≥720px 會分兩欄（`C1`／`C2`），不要被桌機版的改動影響
- 完成直接推 main，`sync.yml` 會同步到 podcast-collection 部署（Actions 壞了就手動 `python tools/sync.py`）；repo 是公開的，不要放密碼、金鑰或私人資料；推完到 podcast-collection 的 Actions 看 `deploy site` 成功才算上線
- 後台 API 在 podcast-collection 的 `functions/admin/api/[[path]].js`，要新資料就去那邊加
