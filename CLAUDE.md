# Integration

Shawn 的整合 App（老闆 App），說明看 README.md

- 回覆、介面文字一律繁體中文（台灣用語），介面文字不要句號
- 改 `boss/index.html` 後先 `python tools/dev.py` 預覽（http://localhost:8780/admin/boss/），手機 375 和寬視窗 880、1280，淺色深色都要看
- 寬視窗：≥768px 分頁列在左側，內容區 ≥720px 分左右兩欄（`C1`／`C2` 標記），手機版不要動到
- 完成直接推 main，`sync.yml` 會同步到 podcast-collection 部署（Actions 壞了就手動 `python tools/sync.py`）；repo 是公開的，不要放密碼、金鑰或私人資料；推完到 podcast-collection 的 Actions 看 `deploy site` 成功才算上線
- 後台 API 在 podcast-collection 的 `functions/admin/api/[[path]].js`，要新資料就去那邊加
