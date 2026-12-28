# 星屑大陸

網頁 3D 角色扮演遊戲，手機和電腦的瀏覽器都能玩。可以單人冒險，也能和朋友連線。

- 遊戲：https://kongwang1028a-sketch.github.io/stardust-rpg/
- 角色圖鑑：https://kongwang1028a-sketch.github.io/stardust-rpg/gallery.html
- 架多人伺服器：看 [server/README.md](server/README.md)

## 內容

- 職業：劍士、法師、弓箭手、盜賊、祭司、格鬥家，Lv 30 可二轉；創角時可自選 13 種髮型、8 種眼睛、髮色與瞳色，還能微調眼睛高度、眼距和大小
- 裝備：武器、防具、帽子、手套、鞋子、耳環、戒指、時裝，都會顯示在角色身上
- 星屑鎮：道具店、武器店、防具店、鐵匠舖（精煉到 +10）、冒險者公會、造型屋（換髮型與服裝）
- 任務：18 個有劇情的任務，加上可重複接的討伐委託
- 自動打怪：可設定怪物、數量、血量低於多少喝藥水或坐下回血
- 地圖：星屑鎮 → 星屑草原 → 碎石丘陵 → 灰狼森林 → 古樹祭壇 → 霜晶雪原 → 熔岩火山 → 巨龍巢穴
- 首領：古樹巨人（打倒後開放雪原）、熔岩巨龍
- 音效由程式即時合成；八首音樂用真實樂器取樣即時演奏（`sounds.js`、`sounds2.js`），載不到時改用合成版
- 樂器取樣來源：FluidR3 GM（[CC BY 3.0](https://creativecommons.org/licenses/by/3.0/)），取自 [midi-js-soundfonts](https://github.com/gleitz/midi-js-soundfonts)，已剪短並壓縮
- 五個存檔欄，存在瀏覽器裡；可以匯出代碼，到別台裝置匯入
- 多人連線：一個房間最多 8 人

## 操作

點地面移動、點怪物攻擊。鍵盤：`1` `2` 技能、`Q` HP 藥水、`W` SP 藥水、`Z` 切換視角、`S` 狀態、`K` 技能、`I` 背包、`Enter` 聊天

## 檔案

| 路徑 | 說明 |
| --- | --- |
| `index.html`、`docs/index.html` | 組合好的遊戲（單一檔案）；`docs/` 是網站用的，推上 `main` 會自動更新 |
| `sounds.js`、`sounds2.js` | 音樂的樂器取樣（前者城鎮、後者其他地圖），要和 `index.html` 放在一起 |
| `docs/gallery.html` | 角色圖鑑 |
| `src/` | 原始碼。在 `src/` 執行 `python3 build.py` 產生 `game.html`，再執行 `python3 build_gallery.py` 產生 `gallery_out.html` |
| `server/` | 多人伺服器（Cloudflare 或 Node） |
| `assets/`、`tools/`、`viewer/` | 早期 2D 版的素材與第一版 3D 劍士展示頁 |

2D 版遊戲保留在 git 紀錄 `acfb2c6` 的 `index.html`。
