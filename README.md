# EmbedLink Gadget 嵌入連結小工具

把 X、Bilibili、Pixiv、Facebook、Instagram、TikTok、Reddit、Threads、Bluesky 連結換成 Discord、Telegram 等聊天軟體能直接預覽的版本。

## v0.1.0（Chromium 測試版）

功能：工具列彈出視窗預覽轉換、右鍵連結複製、Alt+Shift+C 複製目前分頁、設定頁每站開關與服務選擇、清除追蹤參數。

安裝（Edge / Chrome / Opera）：
1. 解壓縮 zip。
2. 開啟擴充功能頁（Edge: edge://extensions，Chrome: chrome://extensions）。
3. 開啟「開發人員模式」。
4. 點「載入解壓縮的擴充功能」，選解壓後的資料夾。

之後版本：v0.2 自動變更（分享複製自動換友善版）、v1.0 多備援手動添加＋背景偵測失效自動切換＋Firefox 版。

無伺服器、不收集資料。轉換在本地完成；預覽由各嵌入服務提供，與各平台及 Discord 無隸屬關係。

## 手機分享版（PWA）

`docs/` 是手機版網頁工具，透過 GitHub Pages 發布（Settings → Pages → Deploy from branch → main / docs）。
Android 用 Chrome 開啟後安裝，即可從系統分享選單接收連結並轉換複製。
