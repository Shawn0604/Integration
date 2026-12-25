# Integration

Shawn 的統整 App（手機加到主畫面叫「統整」）：一機在手看所有專案

2026-12-23 起和早上五分鐘、供應鏈分析合併成同一個後台，最上面切換〈統整〉〈早上五分鐘〉〈供應鏈分析〉〈求職〉〈聽力〉〈勵志〉（後三格 2026-12-25 從〈統整〉的選單搬上來），這個 repo 放〈統整〉〈求職〉〈聽力〉〈勵志〉四格

- 網址：https://fiveminute.today/admin/boss/
- 登入：Cloudflare Access，只有 Shawn 進得來，跟早上五分鐘後台同一套

## 裡面有什麼

| 頁面 | 看什麼 |
|---|---|
| 首頁 | 今天的英文、不得不知道（最新一支供應鏈影片的結論、人物、數字、觀念）、今天要處理的事、觀看對目標、今天的內容、今天的勵志、供應鏈新文章、求職建議，同一個數字只出現一次 |
| 求職（總覽、等回覆、投遞紀錄） | 有沒有人回覆、投到哪一類、等多久了、這週只改哪一件事，拖太久的自動收起；今天沒投出去會在首頁提醒（算法在 `boss/job.js`，測試 `node tools/test_job.js`） |
| 聽力（今天這支、複習、更多可以聽的） | 現在的重心。每天一支 5 分鐘左右的短聽力，答三題，再聽原句三選一；聽過的隔幾天自動回來考，一天最多 3 句；看得到這週聽了幾天、聽懂幾題；另外有長對談。每天早上寄一封，第一塊就是今天要聽的 |
| 勵志（全部、認知、自律、財富、人物） | 抖音收藏的影片，標題就是結論，下面只放做法、數字、例子，一次一張字卡，手機滑、電腦按方向鍵 |
| 今日重點 | 每天自動整理好：供應鏈最新一篇的不得不知道和前幾支各一句、最新一期日報（中英文）、今天的勵志、一個新概念，想到可以寫一句怎麼用（算法在 `boss/learn.js`，測試 `node tools/test_learn.js`） |
| 今日排程 | 今天每一個排程幾點跑、跑了沒（包括每週六投履歷、換今天的英文），先寫墨爾本時間，旁邊是台北 |
| 搜尋（頂條，每一格共用） | 影片、文章、讀者、頁面、名詞、勵志、英文、自己寫的話，一次找完；電腦按 Ctrl K |

早上五分鐘和供應鏈分析的數字在切換過去的那兩格看，程式在 podcast-collection 的 `site/admin/index.html`

首頁和今日排程開著時，每 10 分鐘自動更新

## 已經定案的（2026-12-23）

改之前先看這裡，這些都是試過別的做法才決定的

| 項目 | 決定 | 試過、不要的 |
|---|---|---|
| 後台 | 只有一個，最上面切換六格，共用 podcast-collection 的 `site/admin/bar.css`、`bar.js` | 兩個後台各看各的 |
| 名稱 | 統整，網址維持 `/admin/boss/`，打開 `/admin/` 會回到上次看的那一格 | 老闆 App |
| 主題色 | 和早上五分鐘同一個深綠 `#0F3D2E`，紅色只給失敗和要處理的事 | 藍紫漸層、全灰、純紅 |
| 載入 | 先畫上次的資料，新的在背景讀好再換上；讀到的完整資料交給頂條的 `FMBar.keep` 存一份，三格共用（不存讀者 Email、名字） | 每次切換都等 5 秒以上 |
| 助手 | 右下角一隻招財貓（白色圓框），按了開對話，三格共用，免費的 Gemini；會改東西的要按確認才做；程式在 podcast-collection 的 `bar.js`、`lib/admin_assistant.mjs` | |
| 改資料的按鈕 | 會送出去的先確認，再倒數 8 秒才送，這段時間可以復原；只改自己看的直接做，8 秒內可以復原（podcast-collection 的 `site/admin/sure.js`） | 瀏覽器內建的確認視窗 |
| 供應鏈分析的版面 | 照網站 `/supply/`：大張封面加一排三張，在後台直接讀全文 | 只列標題的表格 |
| 側欄、切換、字體 | 照早上五分鐘原本的後台：側欄選中深綠底白字、切換選中亮綠膠囊、系統字體（Noto Sans TC）、標題和數字粗體 | 細字的 Inter、淺綠選中、白色膠囊 |
| 綠色用在哪 | 最上面的頂條、圖表、進度、選中、主要按鈕，文字和線條用中性灰 | 整個畫面都是綠色 |
| 大框 | 一律淺色，分三層：白、淺綠（最重要的數字）、米白（英文和勵志） | 深綠實心的大框 |
| 寬螢幕 | 以 1910×928 為準，內容撐滿，放每天會看的東西 | 內容置中、兩邊留一大片空白 |
| 標題 | 用當天的真實數字，例如「觀看比前 7 天多 65%，供應鏈還差 3 篇」 | 每天都一樣的「今天一切正常」 |
| 圖示 | 早上五分鐘原來的「5′」，直接用網站的 `/icons/`（12-25 Shawn 換回來的） | 「登峰」那座山、另外做一個 |
| 勵志 | 標題寫結論，下面放做法、數字、例子，有幾句用幾句 | 流水帳、大道理 |
| 英文 | 只推薦，可以按喜歡或不對味 | 每天打卡 |
| 供應鏈分析 | 文章放在早上五分鐘的網站 | 另外經營粉專 |

早上五分鐘的訂閱改成不用確認信（填 Email 就訂閱），做在 podcast-collection，說明在那邊的 `docs/email.md`

## 資料夾

| 路徑 | 內容 |
|---|---|
| `boss/` | 統整 App 本體：`index.html`（整個 App）、`motivation.json`（勵志精選） |
| `tools/dev.py` | 本機預覽整個後台：`python tools/dev.py` 後打開 http://localhost:8780/admin/ ，用示意資料 |
| `tools/douyin/` | 勵志精選怎麼來的：`picks.tsv`（挑選和說明）、`ids.txt`（抖音影片編號）、`points.txt`（每支影片的筆記，不出現在 App）、`one.txt`（篩過、App 上看到的）、`build.py`（合成 `boss/motivation.json`）|
| `tools/icon/` | 圖示原稿 |
| `.github/workflows/sync.yml` | 推上 main 就把 `boss/` 同步到 podcast-collection 的 `site/admin/boss/`，那邊自動部署 |
| `tools/sync.py` | 同一件事的手動版，GitHub Actions 出問題時在電腦上跑 `python tools/sync.py` |

## 怎麼上線

統整 App 要跟早上五分鐘同一個網址，才能直接讀後台 API（`/admin/api/*`）又不用多一套登入，所以：

1. 在這裡改 `boss/`，推上 main
2. `sync.yml` 把檔案複製到 podcast-collection 的 `site/admin/boss/` 並推上去（用 secret `PC_DEPLOY_KEY`，podcast-collection 的寫入 deploy key）
   這個 repo 是公開的：私人 repo 的 Actions 要付費，公開免費；內容本來就和 podcast-collection（公開）那份一樣
3. podcast-collection 的 `site.yml` 部署到 Cloudflare Pages

後台 API、`/admin/rules.js`、`/admin/timeline.js`、英文推薦的排程（`tool/english.js`）還是在 podcast-collection，App 只讀它們

**不要直接改 podcast-collection 的 `site/admin/boss/`**，下次同步會被這裡蓋掉
