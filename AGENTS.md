# 遊戲模板 — AI 代理入口(Codex / 其他模型)

這是可重用的 3D 遊戲起手模板(引擎骨架 + 深空設計系統 + 審核流程)。純前端、Three.js r160 已 vendor、零 npm。

## 工作流程(強制)

1. **開新遊戲**:複製整個資料夾 → 改寫 `js/game.js`(有完整註解的示範)→ 專屬樣式疊在 `css/base.css` 上(不改 base.css)→ 用 `docs/HANDOFF-TEMPLATE.md` 建立該遊戲的 `docs/HANDOFF.md`。
2. **設計依據**:[docs/DESIGN-CHARTER.md](docs/DESIGN-CHARTER.md) — 視角語言、五件套佈局、design tokens、互動慣例。高級質感,不要可愛風,文案繁中。
3. **交付門檻**:逐項跑完 [docs/REVIEW-CHECKLIST.md](docs/REVIEW-CHECKLIST.md)(架構審核+設計審核+console 實測+文件更新),沒跑完不得宣稱完成。

## 硬規則

- 狀態與動畫分離;世界狀態=模擬時間的純函數(engine.js 檔頭有完整說明與原因)。
- 此機器預覽瀏覽器常 hidden:驗證用 debug API `forceSize`→`step`→同 task `gl.readPixels`,**不用截圖、不用 sleep 迴圈**。
- `js/engine/engine.js` 與 `css/base.css` 是模板共用層,非必要不改;要改先想清楚會影響所有未來遊戲。
- 零外部資產:貼圖程序化生成、圖示 inline SVG、不引 CDN/字體/npm。

## 執行示範

```
node tools/serve.mjs 8124   →  http://localhost:8124/
```
