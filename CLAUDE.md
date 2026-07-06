# 遊戲模板(game-starter-kit)

可重用的 3D 遊戲起手模板 —— 「太空世界」抽出的引擎骨架 + 高級深空 UI 設計系統 + AI 審核流程。純前端、Three.js r160 已 vendor、零 npm 零資產。

## 這個 repo 的用途

1. **開新遊戲**:複製整個資料夾 → 改寫 `js/game.js`(示範遊戲,含完整註解)→ 遊戲樣式疊加在 `css/base.css` 之上 → 照 `docs/HANDOFF-TEMPLATE.md` 建立交接文件。
2. **設計與審核依據**:所有用此模板的遊戲,設計遵守 [docs/DESIGN-CHARTER.md](docs/DESIGN-CHARTER.md),交付前逐項跑 [docs/REVIEW-CHECKLIST.md](docs/REVIEW-CHECKLIST.md)。

## 鐵律(細節見 engine.js 檔頭)

1. **狀態與動畫分離**:`state` 是唯一事實來源,操作立即改狀態;動畫純裝飾。
2. **世界狀態 = 模擬時間的純函數**:重算,不增量累加。
3. **驗證不用截圖**:此機器預覽瀏覽器常 hidden。用 debug API(`forceSize` → `step` 假時鐘 → 同 task readPixels),腳本在 REVIEW-CHECKLIST.md §C。

## 執行示範

```
node tools/serve.mjs 8124   →  http://localhost:8124/
```

## 分層

- `js/engine/engine.js` — 通用引擎層(迴圈+看門狗、flyTo/follow、標籤、揀選、測試 API)。改它=改所有未來遊戲,慎重。
- `css/base.css` — 設計 tokens 與五件套 UI 元件。同上,慎改。
- `js/game.js` + `index.html` — 示範遊戲,開新專案時整檔改寫。
