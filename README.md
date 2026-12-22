# 星屑大陸

網頁單機 2.5D 迷你 RPG。3D 地圖配上手繪紙片角色，手機和電腦的瀏覽器都能玩。

## 線上玩

- 遊戲（全 3D 測試版）：https://kongwang1028a-sketch.github.io/stardust-rpg/
- 角色圖鑑：https://kongwang1028a-sketch.github.io/stardust-rpg/gallery.html

網頁檔放在 `docs/`，推上 `main` 後會自動更新。

## 怎麼玩

用瀏覽器打開 `index.html`（需要連網載入 three.js）。

- 點地面移動，按住拖曳可以一直走
- 點怪物自動攻擊，右下角放技能、喝藥水
- 鍵盤：`1` `2` 技能、`Q` HP 藥水、`W` SP 藥水、`Z` 切換視角、`S` 狀態、`K` 技能、`I` 背包

## 內容

- 職業：劍士、法師、弓箭手
- 地圖：星屑鎮 → 星屑草原 → 碎石丘陵 → 灰狼森林 → 古樹祭壇（頭目：古樹巨人）
- 升級分配素質點（STR / AGI / VIT / INT / DEX）、學技能、撿寶換裝
- 村莊 NPC：治療師莉娜（回復與存檔）、道具商老馬（買賣）
- 進度存在瀏覽器的 localStorage

## 檔案

| 路徑 | 說明 |
| --- | --- |
| `index.html` | 整個遊戲（HTML、CSS、JavaScript 都在這一個檔案） |
| `assets/sword/sheet.png` | 劍士四方向設定圖（ChatGPT 生成的原圖） |
| `assets/sword/front.png` 等 | 劍士去背分圖：正面、側面（朝左）、背面、斜前方（朝左） |
| `assets/sword/walk/` | 劍士走路動畫（附原圖當參考重畫、與站姿畫風一致）：四個方向各一張 4 格原圖（`*_sheet.png`）和切好的 4 格去背圖（`*_1.png`～`*_4.png`） |
| `assets/sword3d/` | （試做、未採用）劍士 3D 算圖：`hunyuan3d_shape.glb`（Hunyuan3D 生成的白模型）、`frames/`（8 方向 × 站立 2、走路 4、攻擊 3、受傷 1 格）、`atlas.png`（遊戲用的合併圖） |
| `tools/blender/` | `build.py`：把 2D 設定圖投影到白模型當貼圖、綁簡易骨架、算出 8 方向 sprite；`integrate.py`：打包成合併圖並接進遊戲 |
| `assets/mage/` | 法師設定圖與去背分圖，檔名同上 |
| `assets/archer/` | 弓箭手設定圖與去背分圖，檔名同上 |
| `assets/monsters/<id>/` | 怪物設定圖與去背分圖（正面、側面朝左、背面）：shroom 蘑菇仔、hog 刺刺蝟、rock 小石怪、wolf 灰狼、boss 古樹巨人 |
| `tools/split_sheet.py` | 把白底四方向設定圖切成四張去背圖，並產生可內嵌的 WebP（`--holes` 清掉被線條圍住的白色，例如弓弦內；`--mon` 用於三方向的怪物圖） |

角色圖已經縮小並內嵌在 `index.html` 裡，`assets/` 是原始素材。往右的方向由程式把朝左的圖左右翻轉。

## 待辦

- 法師、弓箭手的走路動畫
- 角色攻擊的動作圖
