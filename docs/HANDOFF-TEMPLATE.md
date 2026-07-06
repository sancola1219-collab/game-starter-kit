# 〔遊戲名〕— 交接指南(HANDOFF)

> 這是範本:開新遊戲時複製本檔為 `docs/HANDOFF.md`,把〔〕填掉、刪掉不適用的段落。
> 交接鏈:CLAUDE.md / AGENTS.md(精簡入口)→ 本檔(唯一完整入口)→ VERIFICATION.md(驗證紀錄)。

最後更新:〔日期〕(由〔模型名〕〔做了什麼〕)

## 1. 這是什麼

〔一段話:遊戲類型、核心玩法/教學目標、目標玩家〕

- 技術:模板 game-starter-kit(Three.js r160 vendored、零 npm、零資產、繁中介面)
- 線上:https://sancola1219-collab.github.io/〔repo名〕/

## 2. 如何執行與測試

```
node tools/serve.mjs 〔port〕   →  http://localhost:〔port〕/
```

測試 API:`window.__GAME`(hidden browser 下用 `forceSize` → `step` → readPixels,
完整腳本見 `docs/VERIFICATION.md`,審核標準見模板的 `docs/REVIEW-CHECKLIST.md`)。

## 3. 檔案地圖

| 檔案 | 職責 |
|---|---|
| `js/engine/engine.js` | 模板引擎層(迴圈/相機/標籤/揀選)——**非必要不改** |
| `js/game.js` | 〔遊戲主邏輯:狀態機、場景、互動〕 |
| `js/data.js` | 〔資料與文案〕 |
| `css/base.css` | 模板設計系統——**不改**,遊戲樣式放 game.css |
| 〔其他…〕 | |

## 4. 核心架構

### 4.1 狀態機

```
state.〔欄位〕   〔意義〕
state.〔欄位〕   〔意義〕
```

〔說明狀態流轉;強調哪些操作立即改狀態、哪些動畫只是裝飾〕

### 4.2 〔遊戲特有系統,例:比例模式 / 戰鬥結算 / 存檔格式〕

## 5. 已踩過的坑(修過的 bug,不要再犯)

1. 〔坑 + 為什麼 + 修法〕

(模板層通用的坑已寫在 engine.js 檔頭與 REVIEW-CHECKLIST.md,不用重抄。)

## 6. 路線圖

- [ ] 〔下一步,附做法提示與要動的檔案〕

## 7. 改動守則

1. 改前先讀 DESIGN-CHARTER.md(設計)與 engine.js 檔頭(架構鐵律)。
2. 宣稱完成前跑完 REVIEW-CHECKLIST.md,並在 VERIFICATION.md 留紀錄。
3. 〔遊戲特有守則〕
