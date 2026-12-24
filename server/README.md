# 架伺服器教學

伺服器只做一件事：把同一個房間裡玩家的訊息互相轉送。它不存任何資料，角色存檔還是在每個人自己的瀏覽器裡。

三種做法，選一種就好：

| 做法 | 適合 | 會不會休眠 |
| --- | --- | --- |
| A. Cloudflare（建議） | 想長期開著、免費 | 不會 |
| B. Render | 不想打指令 | 閒置 15 分鐘會睡，叫醒約 1 分鐘 |
| C. 自己的電腦 | 先試試看 | 電腦關了就停 |

## A. Cloudflare（建議）

1. 註冊 Cloudflare 帳號（免費方案），並到信箱點驗證信。
2. 電腦安裝 Node.js（LTS 版，nodejs.org）。
3. 在 GitHub 專案頁按 **Code → Download ZIP**，解壓縮。
4. 打開解壓縮後的 `server` 資料夾，在檔案總管的網址列輸入 `cmd` 按 Enter，會跳出黑色視窗，並且已經在這個資料夾裡。
5. 依序輸入，每行按一次 Enter，等它跑完再打下一行：

   ```
   npm install
   npx wrangler login
   npx wrangler deploy
   ```

   - `login` 會打開瀏覽器，按允許。
   - 第一次 `deploy` 可能會請你取一個 workers.dev 的名字，照著取就好。
6. 完成後會顯示一個網址，類似 `https://stardust-server.你的名字.workers.dev`。用瀏覽器打開，看到「星屑大陸伺服器運作中」就成功了。

程式更新時，下載新版，再執行一次 `npm install` 和 `npx wrangler deploy`。

## B. Render

1. 註冊 Render，用 GitHub 登入。
2. 新增 **Web Service**，選這個專案。
3. 填：Root Directory `server`、Build Command `npm install --omit=dev`、Start Command `npm start`、方案選 **Free**。
4. 建立後會得到 `https://名稱.onrender.com`，打開看到「星屑大陸伺服器運作中」就成功了。

## C. 自己的電腦

1. 做 A 的第 2 到 4 步。
2. 輸入 `npm install`，再輸入 `npm start`。
3. 遊戲裡的伺服器網址填 `ws://localhost:8787`，在同一台電腦上開兩個視窗測試。

這個做法只適合自己測試。朋友要連進來，請用 A 或 B：網站是加密連線（https），瀏覽器通常會擋掉連到別台電腦的不加密伺服器。

## 在遊戲裡連線

1. 進遊戲後按右上角「連線」。
2. 伺服器網址貼上剛才的網址，房間代碼自己取，按「加入房間」。
3. 按「複製邀請連結」傳給朋友。朋友打開、進遊戲後會自動填好，按「加入房間」就行。

## 要知道的事

- 一個房間最多 8 人。知道伺服器網址和房間代碼的人都能進來，房間代碼不要取太好猜。
- 怪物由房間裡其中一位玩家的裝置計算，那個人離開或把遊戲切到背景，會自動換人。
- 沒有防作弊，適合跟認識的朋友玩。
- 遊戲更新後如果顯示「遊戲版本不同」，請大家重新整理網頁。

## 檔案

- `room.js`：房間邏輯（兩種主機共用）
- `worker.js`、`wrangler.jsonc`：Cloudflare 用
- `node.js`、`../render.yaml`：Render 或自己的電腦用
