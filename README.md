# 遊戲模板 · game-starter-kit

可重用的 3D 遊戲起手模板 —— 從「[太空世界](https://sancola1219-collab.github.io/space-world/)」抽出的引擎骨架、高級深空 UI 設計系統,以及給 AI 模型(Claude Code / Codex)的設計憲章與審核清單。

**示範頁**:https://sancola1219-collab.github.io/game-starter-kit/

## 開新遊戲三步驟

1. **複製**整個資料夾,改名為新遊戲名
2. **改寫** `js/game.js`(示範遊戲,每段都有註解說明在示範哪個能力)
3. **建檔** 複製 `docs/HANDOFF-TEMPLATE.md` 為 `docs/HANDOFF.md`,交付前跑 `docs/REVIEW-CHECKLIST.md`

## 內容物

| 路徑 | 內容 |
|---|---|
| `js/engine/engine.js` | 引擎骨架:渲染迴圈+hidden browser 看門狗、相機飛行/跟隨、DOM 標籤投影、點擊揀選、轉場、測試 API |
| `css/base.css` | 深空設計系統:design tokens + 五件套 UI(頂欄/資訊面板/控制列/敘事卡/彈窗) |
| `js/game.js` | 最小示範遊戲(三顆行星:聚焦、跟隨、標籤、面板、時間) |
| `docs/DESIGN-CHARTER.md` | 設計憲章:架構鐵律、視角語言、佈局慣例、視覺規格、互動慣例 |
| `docs/REVIEW-CHECKLIST.md` | AI 交付前審核清單(含可直接貼 console 的驗證腳本) |
| `docs/HANDOFF-TEMPLATE.md` | 新遊戲交接文件範本 |
| `vendor/` | Three.js r160(免 npm) |

## 特點

- **零依賴**:無 npm、無打包器、無外部資產,`node tools/serve.mjs` 即開發,push 即部署(GitHub Pages)
- **hidden browser 防彈**:rAF 看門狗、ResizeObserver、假時鐘測試 API —— 在無頭/背景環境也能開發與驗證
- **AI 交接友善**:CLAUDE.md(Claude Code)與 AGENTS.md(Codex)雙入口,設計與審核標準文件化
