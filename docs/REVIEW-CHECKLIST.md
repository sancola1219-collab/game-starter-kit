# 審核清單(REVIEW CHECKLIST)

> 任何 AI 模型(Codex / Claude Code / 其他)在宣稱「完成」之前,**逐項跑完本清單**。
> 沒跑完清單就說做完 = 違規。證據優先於宣稱。

## A. 架構審核(讀程式碼)

- [ ] `state` 是唯一事實來源;使用者操作**當下同步**改狀態,沒有任何邏輯藏在動畫回呼 / setTimeout / tween onDone 裡
- [ ] 世界狀態 = 模擬時間的純函數(重算,非增量累加)
- [ ] engine.js 的 hidden browser 對策沒有被拆掉(看門狗、ResizeObserver、yieldFrame、forceSize/step)
- [ ] UI 層(DOM)只反映狀態+回呼事件,不持有遊戲邏輯
- [ ] 沒有引入外部資產(圖檔、CDN、字體、npm 依賴);新視覺內容一律程序化生成

## B. 設計審核(對照 DESIGN-CHARTER.md)

- [ ] 只用 base.css 的 design tokens,沒有另創色票
- [ ] 五件套佈局(頂欄/資訊面板/控制列/左下/標籤)與互動慣例(雙擊返回、Esc、空白鍵)一致
- [ ] 文案繁體中文、教學數據有來源;標題有寬字距;無可愛風元素
- [ ] 手機寬度(≤720px)不爆版(base.css 響應式規則有涵蓋新元素)

## C. 功能驗證(在瀏覽器 console 實跑)

⚠️ 此機器預覽瀏覽器常為 hidden:**截圖必逾時、rAF 停擺、計時器節流、視窗 0×0**。
驗證一律走測試 API(`window.__GAME` 或該遊戲的 debugKey),**不要用截圖、不要用 sleep 迴圈**。

```js
// 1. 標準開機檢查
const G = window.__GAME;
G.forceSize(1280, 800);                  // hidden 下容器 0×0 → 先給尺寸
for (let i = 0; i < 10; i++) G.step(16); // 假時鐘同步推進,不受節流影響
// → canvas.width/height 應為 1280/800,console 零錯誤

// 2. 狀態機檢查(範例:聚焦流程,依遊戲調整)
G.focusBody('beta');
console.assert(G.state.focus === 'beta', '狀態必須立即改變,不等動畫');
for (let i = 0; i < 120; i++) G.step(16);   // 讓飛行完成
// → 相機到目標距離 ≈ visR × 4.2

// 3. 渲染檢查(同一個 task 內 render → readPixels,隔 task 會被清 buffer)
const gl = document.querySelector('#app canvas').getContext('webgl2');
G.step(16);
const w = gl.drawingBufferWidth, row = new Uint8Array(w * 4);
let lit = 0, total = 0;
for (let y = 0; y < gl.drawingBufferHeight; y += 8) {
  gl.readPixels(0, y, w, 1, gl.RGBA, gl.UNSIGNED_BYTE, row);
  for (let x = 0; x < w * 4; x += 32) { total++; if ((row[x]+row[x+1]+row[x+2])/3 > 12) lit++; }
}
console.log('lit%', (100*lit/total).toFixed(1));  // 非 0%(全黑)、非 100%(全白)才算過
```

- [ ] 開機:載入完成、canvas 有尺寸、console 零錯誤零警告
- [ ] 每條主要使用者流程(聚焦/切視角/暫停/設定…)用 step() 同步走過一遍,狀態斷言全過
- [ ] 像素取樣:主要畫面各取一次,亮度與色調符合預期(例:特寫某物 → 該物主色佔優)
- [ ] 暫停後 step 多次,模擬時間不變;恢復後正常推進
- [ ] 切換比例/視角/設定後無 NaN(檢查 camera.position 與各物件座標)

## D. 交付前

- [ ] `docs/VERIFICATION.md`(遊戲 repo 內)追加本次驗證紀錄:日期、跑了哪些、結果數字
- [ ] `docs/HANDOFF.md` 更新(架構有變就改;照 HANDOFF-TEMPLATE.md 的章節)
- [ ] 新踩的坑寫進 HANDOFF「已踩過的坑」;若是跨專案通用教訓,更新使用者記憶(優先更新既有 lesson 檔,不重複建檔)
- [ ] 發佈後用 curl 確認線上資產 200 且與本地 diff 一致
