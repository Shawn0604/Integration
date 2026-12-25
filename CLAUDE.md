# Integration

Shawn 的統整 App，說明看 README.md

- 回覆、介面文字一律繁體中文（台灣用語），介面文字不要句號
- 改 `boss/index.html` 後先 `python tools/dev.py` 預覽（http://localhost:8780/admin/ ，六格都看得到），手機 375 和寬視窗 700、900、1000、1366、1910（Shawn 的螢幕），淺色深色都要看（只有這兩種，預設淺色，沒有「自動」）
- 桌機版（視窗 >640px，body.w）是另一套版面，縮放照早上五分鐘：≤1300 留白變小、≤1000 側欄收進 ☰（`#side`，手機也有）、≤900 兩欄疊一欄，左右留白和 `.shell main` 同值，不要再用放大的手機版頂著（12-24 Shawn：「切換 尺寸有點怪」）：`desk*` 函式，參考 Mercury、Linear、Vercel 的做法：上面是三格共用的頂條，左邊側欄淺色底、選中深綠底白字、≥1500px 用 12 欄撐滿（`.wx`，最寬 1760）、字體用系統字（Noto Sans TC），標題和數字 700、選單 600、內文 400（Shawn 12-23 選的，不要改回細字或 Inter）、邊框極淡、狀態用一個小圓點加文字
- 顏色：主題深綠 #0F3D2E（和早上五分鐘同一個），只給頂條、圖表、進度、選中、主要按鈕，亮綠 #C6F432 只給頂條的切換和品牌；大框一律淺色分三層（白、`--key` 淺綠放最重要的數字、`--warm` 米白放英文和勵志），文字線條中性灰；紅色只給失敗和要處理的事
- 標題和狀態句要用當天的真實數字，不要「一切正常」這種每天都一樣的話；副標題、建議也一樣，講最近真的發生的事（哪一天、幾封、哪一個），隔天打開要不一樣，不要放「每天一支…」這種介紹句（12-25 Shawn：「這樣很像網站寫死的」），求職的寫法在 `boss/job.js` 的 `news`、`advice`
- 「最近 7 天」的觀看和供應鏈篇數一律用 podcast-collection 的 `site/admin/rules.js`（`weekViews`、`vsPrev`、`weekPosts`），早上五分鐘首頁和助手也用同一個，不要自己加總：資料的日期是台北的，用瀏覽器的日期算半夜會差一天
- 不放廢話（12-25 Shawn：「你要讓我 有效率 不講廢話的觀看後台」）：每個字都要影響他的決定。不放介紹這頁在幹嘛的句子、「都正常」這種每天一樣的話、同一個數字放兩次、空的卡片；算法和名詞解釋收進「怎麼算 ›」（`.how`），要看再點
- 〈勵志影片〉：標題是結論，下面只放照著能做的步驟、數字、真的例子，有幾句用幾句，不是硬性一句（12-25 Shawn：「如果真的很多重點當然可以很多話 但重點是不能是廢話」）；流水帳、「先努力」這種誰都會說的不放，講不出結論的整支不放，寧可少。寫在 `tools/douyin/one.txt`（`編號後 6 碼|結論|句子|…`，不要句號），內容要在 `points.txt` 的筆記找得到，不要猜；改完跑 `python tools/douyin/build.py` 產生 `boss/motivation.json`；頁面直接攤開，不用點、不記讀過幾支
- 手機版（≤640px）是 `page*` 函式，字級、圓角 12、底色和早上五分鐘的手機版同一套，不要被桌機版的改動影響
- 完成直接推 main，`sync.yml` 會同步到 podcast-collection 部署（Actions 壞了就手動 `python tools/sync.py`）；repo 是公開的，不要放密碼、金鑰或私人資料；推完到 podcast-collection 的 Actions 看 `deploy site` 成功才算上線
- 〈統整〉〈早上五分鐘〉〈供應鏈分析〉是同一個後台：頂條在 podcast-collection 的 `site/admin/bar.css`、`bar.js`，另外兩格在 `site/admin/index.html`；顏色、字重、卡片三邊要一致，改一邊要看另一邊；求職紀錄只給擁有者看
- 後台 API 在 podcast-collection 的 `functions/admin/api/[[path]].js`，要新資料就去那邊加
- 〈求職進度〉看的是有沒有回覆，不催投遞數（12-24）：分類、天數、每週一個建議都在 `boss/job.js` 即時算，改完跑 `node tools/test_job.js`；沒有資料能證明的話不要寫進建議；示意資料的公司一律用假的（repo 公開）；`boss/job.js` 助手也在用（podcast-collection 的 `lib/admin_assistant.mjs`），不要改名或搬走；一週只投一天（12-24 Shawn 決定，電腦不好，其他本機排程都停用）：週六 15:00（墨爾本）由他電腦的 Claude 排程 `seek-auto-apply` 投 SEEK 和 LinkedIn，晚開機會補投，`auto-job-apply` 已停用不要再打開；行事曆〈投履歷日：打開筆電和 Claude〉週六 10:00、14:30、14:45 提醒，改時間要連排程、行事曆、`boss/job.js` 的 `weekly` 一起改；從週六起一封都沒投，首頁到週一都會提醒；超過 30 天、或沒寫公司超過 14 天的自動收起，不用他按
- 重心是**英文聽力**（12-24 Shawn：「目前我是最需要提升英文能力」「如果要選項 應該是英文才對」）：要他作答的只有英文，日報、供應鏈、勵志都是每天自動整理好給他看，不要出題考他；首頁最上面和早晨信第一塊都是今天的英文
- 〈英文聽力〉：每天一支 5 分鐘左右、有深度、他真的想聽的（勵志和名人訪談，不限 TED）。順序是聽一支、答三題、聽原句三選一（`enPick`，只播那句的前 3 秒到後 5 秒）、前幾天的複習。片單在 podcast-collection 的 `data/english/listen.json`，一天一支、不用 AI 挑；題目和說法都要對過字幕或重聽對得上才放，說法一定要落在播的那 8 秒裡，不存原句，只存秒數；挑片用他的口味，要能公開嵌入。長對談只放在「想聽久一點」
- 複習和成績的算法在 `boss/learn.js`：一天最多 3 句，不要加量，聽錯的明天第一句，聽對的隔 3、7、21、60 天；三選一錯的選項用別句真的說法，不用 AI 編；今天那支對幾題存成 `v日期` 的卡片；說法輪到那天進 `state/english.json` 的 `phrases`，經 `learn.json` 隔天開始考
- 同一頁播放（`ENP`、`enPlay`，`slot` 是放在哪個位置，同時只播一個），播放中背景更新用 `render(1)`，不會打斷影片，新加的自動重畫也要用 `render(1)`；作答只換下面那塊（`enphb`、`enrvb`），不要重畫播放器
- **不得不知道**（12-24 Shawn：「有時候很懶得看」「濃縮成幾句話 包含 關鍵人物 關鍵數字 關鍵觀念」）：每支影片一句結論加人物、數字、觀念各一條，首頁今天的英文下面、〈今日重點〉第一塊、〈英文聽力〉、早晨信都用同一份（podcast-collection 的 `tool/must_know.js` 每天晚上濃縮，存 `data/must_know.json`，經 `learn.json` 的 `supply[].k`、`must`）；人名和數字要在原文找得到，對不上的那一條不放，不要為了湊滿四條放寬；〈英文聽力〉沒答完題先收著，因為會先看到答案
- 〈今日重點〉（#go）：每天自動整理好的供應鏈（小標來自 podcast-collection 的 `notes/watch`）、日報、勵志（`daily`，沒讀過的一天換一支）、一個新概念、寫一句，看就好。頁面和早晨信（podcast-collection 的 `tool/boss_mail.mjs`、`boss_mail.yml`，墨爾本 06:30 只寄給 Shawn，半夜起每小時叫一次、太早就等，因為 GitHub 半夜的排程常晚 4 小時以上）共用 `boss/learn.js`，不要改名或搬走；資料 `learn.json` 由 `learn.yml` 放在 `data` 分支，只能放已經公開的內容；改完跑 `node tools/test_learn.js`；本機預覽先跑 `python tools/learn.py .sync/podcast-collection .sync/learn.json`
- 自己按過的選擇（勵志讀過、求職放掉、追過了）在 `boss/state.js`：先記在這台裝置再送到 `/admin/api/boss`，存在求職試算表的 Apps Script（只存編號；自己寫的一句話 `note` 例外，存在同一份試算表的〈筆記〉分頁），手機電腦同步；瀏覽器會存舊檔 4 小時，所以上線時 `tools/stamp.py` 自動替小檔加版本號，新增小檔要加進去；要加新的種類，Apps Script、`boss.js`、`state.js` 三邊都要加
- 最上面六格（12-25 Shawn：「求職 聽力 跟勵志 應該要跟早上五分鐘 供應鏈分析一樣有分頁」）：統整、早上五分鐘、供應鏈分析、求職、聽力、勵志；`boss/index.html` 管統整、求職、聽力、勵志四格，每格的左邊選單在 `SECT`（求職：總覽、等回覆、投遞紀錄；聽力：今天這支、複習、更多可以聽的；勵志：全部加五類；統整：首頁、今日重點、今日排程），網址是 `#格/頁`；加頁面要同時加進 podcast-collection 的 `site/admin/find.js` 的 `PAGES`（`tool/test_admin_find.js` 會擋）；統整、求職、聽力、勵志只有擁有者看得到；手機沒有下面那排了，六格在頂條第二排，同一格的頁面在上面的小按鈕；搜尋在頂條，不要在這裡另外做一個
- 會改資料的按鈕（12-25 Shawn：「會改資料的按鈕都用同一種確認，按錯都能復原」）：一律用 podcast-collection 的 `site/admin/sure.js`，不要用 `confirm()` 或自己畫視窗。會送出去、影響別人的用 `FMSure.go`（確認，倒數 8 秒可復原，時間到才送）；只改自己看的用 `FMSure.did`（直接做，8 秒內可復原）
