# EmbedLink Gadget 嵌入連結小工具規格

2026-12-29 與天雪討論定案。放 GitHub 公開分享的第一個瀏覽器插件。

## 目標

分享社群連結到 Discord 時，一鍵（或自動）複製 Discord 友善版網址，讓預覽能直接顯示圖片／播放影片。

## 支援網站（第一版九站）

| 網站 | 預設服務 | 備援方向 |
|---|---|---|
| X / Twitter | fixvx.com | fixupx.com、fxtwitter.com、vxtwitter.com |
| Bilibili | vxbilibili.com（b23.tv → vxb23.tv） | fxbilibili 類服務（格式不同，需模板） |
| Pixiv | phixiv.net | 其他 phixiv 鏡像 |
| Facebook | facebed.com | fxfb 類服務（僅公開內容） |
| Instagram | uuinstagram.com | kkinstagram、oginstagram 等鏡像（最不穩） |
| TikTok | tnktok.com | 其他 fxTikTok 鏡像 |
| Reddit | vxreddit.com | rxddit 等 |
| Threads | fzthreads.com | embeds.now 模板等 |
| Bluesky | fxbsky.app | vxbsky.app |

YouTube 不做（Discord 原生嵌入正常）。

## 操作方式

1. 工具列彈出視窗：預覽目前分頁／貼上連結的轉換結果，一鍵複製友善版或原連結。
2. 右鍵選單：在連結上右鍵「複製 Discord 友善連結」。
3. 快捷鍵 Alt+Shift+C：複製目前分頁轉換連結。
4. 自動變更：在支援網站按「分享 → 複製連結」時，剪貼簿自動換成友善版。
   - 需在頁面早期以 MAIN world 攔截 navigator.clipboard.writeText，並處理 copy 事件。
   - 只攔截內容剛好是支援網站連結的複製；一般文字與其他連結不碰。
   - 變更時跳小提示並提供復原。
   - 網址列直接複製攔不到，靠手動操作補。
   - 草稿中預設開啟，正式版預設值待天雪確認。

## 備援服務與自動切換（2026-12-29 天雪提出）

- 每站一份有序服務清單：可手動添加多個、排序、刪除；進階支援網址模板（如 embeds.now/instagram.com/{path}），不只換網域。
- 添加自訂網域時，以 optional host permission 只詢問該網域。
- 偵測方式：背景定期偵測（天雪選定），狀態快取，複製時不等偵測。
  - 向服務送測試請求，檢查回應狀態、逾時、預覽標籤（og:video／og:image）。
  - 盡量用公開範例連結偵測，不把使用者複製的連結送去各備援站。
  - 連續失敗才標失效，避免單次誤判（私密／敏感貼文、服務對瀏覽器跳轉等）。
  - 失效後依順位自動切換到下一個可用服務，並提示使用者。
  - 全部失效時退回原連結並提醒添加新備援。

## 其他

- 清除追蹤參數（utm_*、fbclid、igsh、X 的 s/t 等），保留有用參數（Bilibili 分 P p、時間 t；Facebook comment_id）。
- 每站可個別開關。
- 介面繁體中文＋英文。
- 瀏覽器：Chromium 系（Edge／Chrome／Opera）一份 MV3，Firefox 另外適配（host 權限可能需使用者手動開啟，說明頁寫步驟）。
- 無伺服器、不收集資料、權限最小化。
- 發布：先 GitHub 下載安裝，上架商店之後再說。

## 草稿

- v0：彈出視窗／設定／自動變更模擬（widget-59696fbee5f2，天雪確認可以）。
- v1：備援清單／失效自動切換模擬（widget-37afc71bfe9d）。

## 待定

- 正式名稱：EmbedLink Gadget／嵌入連結小工具（2026-12-29 天雪選定 gadget，倉庫名 embed-link-gadget）。
- 自動變更（複製連結自動換友善版）預設開啟、首次提示並給復原；與自動切換服務（備援失效換下一個）是兩件事，勿混淆。
- 開發順序：v0.1 Chromium 手動操作實測 → v0.2 自動變更攔截 → v1.0 備援清單＋背景偵測自動切換＋Firefox。原生 JS、無框架、輕量化。

## 手機版評估（2026-12-29）
- Android：Chrome 不支援插件；Firefox Android 可裝標記相容的插件（v1.0 Firefox 版順便涵蓋）、Vivaldi Android 可裝 Chrome Web Store 插件、Edge Android 只有精選清單。
- iPhone：Safari 插件需包成 App 上架 App Store（開發者帳號年費）；Orion 瀏覽器可裝部分 Chrome/Firefox 插件但仍 beta。
- 替代方案：PWA 網頁工具（貼上轉換、加到主畫面；Android 可用 share_target 接收分享連結）、iOS 捷徑換網域。
- 核心轉換邏輯共用，手機版需拿掉右鍵/快捷鍵/offscreen，彈出視窗改響應式。
