// engine.js — 可重用 3D 遊戲引擎骨架(從「太空世界」抽出的通用層)。
// 這一層只管:渲染迴圈、hidden browser 對策、相機飛行/跟隨、標籤投影、揀選、轉場、測試 API。
// 遊戲邏輯(state、場景內容、UI 內容)一律放在遊戲層,不要塞進這裡。
//
// ═══ 兩條鐵律(所有用此模板的遊戲都必須遵守)═══
// 1. 狀態與動畫分離:遊戲的 state 物件是唯一事實來源,使用者操作當下同步改狀態;
//    flyTo / fade 只是裝飾。動畫掉幀、被節流、被中斷,邏輯完全不受影響。
// 2. 邏輯時間用「模擬時間」(如 simDays),每幀由 dt 累加後**純函數**推導世界狀態;
//    不要在動畫回呼裡累加遊戲狀態。
//
// ═══ hidden browser 對策(這台機器預覽瀏覽器常無視窗)═══
// - rAF 主迴圈 + setInterval 看門狗(rAF 停擺時照樣推進)
// - 載入讓步用 setTimeout(0),不用 rAF(hidden 下 rAF 永不觸發)
// - ResizeObserver + max(1,…) 尺寸保護(載入當下容器可能 0×0)
// - 測試 API:forceSize / step(假時鐘) / 同 task readPixels(見 REVIEW-CHECKLIST.md)

import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

export { THREE };

export function createEngine(opts) {
  const {
    container,                 // 必填:掛 canvas 的元素(建議 position:fixed; inset:0)
    labelContainer = null,     // 選填:標籤層元素
    fadeEl = null,             // 選填:轉場黑幕元素(class "on" 顯示)
    logDepth = false,          // 尺度跨很多數量級時開(例:0.01 行星 + 24000 天球)
    fov = 55, near = 0.01, far = 80000,
    debugKey = '__GAME',       // window[debugKey] = 測試 API
  } = opts;

  const renderer = new THREE.WebGLRenderer({ antialias: true, logarithmicDepthBuffer: logDepth });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  container.appendChild(renderer.domElement);

  const camera = new THREE.PerspectiveCamera(fov, 1, near, far);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;

  const V1 = new THREE.Vector3(), V2 = new THREE.Vector3(), V3 = new THREE.Vector3();

  const engine = {
    THREE, renderer, camera, controls,
    scene: null,               // 遊戲層負責指定(可隨視角切換整個場景)
    onUpdate: null,            // (dt, clockSec) 每幀邏輯回呼
    clockSec: 0,
  };

  // ---------- 尺寸 ----------
  function sizeToContainer() {
    const w = Math.max(1, container.clientWidth);
    const h = Math.max(1, container.clientHeight);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  new ResizeObserver(sizeToContainer).observe(container);
  window.addEventListener('resize', sizeToContainer);
  sizeToContainer();

  // ---------- 迴圈 + 看門狗 ----------
  let prevNowMs = performance.now(), lastTickMs = 0;
  function tick(now) {
    lastTickMs = now;
    const dt = Math.min(0.25, Math.max(0, (now - prevNowMs) / 1000));
    prevNowMs = now;
    engine.clockSec += dt;

    engine.onUpdate && engine.onUpdate(dt, engine.clockSec);
    tweens = tweens.filter(tw => tw(dt));
    updateFollow();
    controls.update();
    updateLabels();
    if (engine.scene) renderer.render(engine.scene, camera);
  }
  engine.start = () => {
    prevNowMs = performance.now();
    requestAnimationFrame(function loop(now) { requestAnimationFrame(loop); tick(now); });
    setInterval(() => {
      const now = performance.now();
      if (now - lastTickMs > 500) tick(now);   // rAF 停擺 → 手動驅動
    }, 400);
  };

  // ---------- 相機飛行(裝飾層;相對目標,目標移動時終點跟著移)----------
  let tweens = [];
  const easeInOut = t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  engine.flyTo = (getTargetPos, endOffset, dur = 1.6, onDone) => {
    const startPos = camera.position.clone();
    const startTarget = controls.target.clone();
    const tPos = new THREE.Vector3();
    let k = 0;
    tweens.push(dt => {
      k = Math.min(1, k + dt / dur);
      const e = easeInOut(k);
      getTargetPos(tPos);
      const startRel = V3.copy(startPos).sub(tPos);
      camera.position.copy(tPos).addScaledVector(startRel, 1 - e).addScaledVector(endOffset, e);
      controls.target.lerpVectors(startTarget, tPos, e);
      if (k >= 1) { onDone && onDone(); return false; }
      return true;
    });
  };
  engine.clearTweens = () => { tweens = []; };

  // ---------- 跟隨(相機隨移動目標平移)----------
  let followFn = null;
  const followPrev = new THREE.Vector3();
  engine.follow = getPosFn => { followFn = getPosFn; getPosFn(followPrev); };
  engine.unfollow = () => { followFn = null; };
  function updateFollow() {
    if (!followFn) return;
    followFn(V1);
    V2.copy(V1).sub(followPrev);
    camera.position.add(V2);
    controls.target.copy(V1);
    followPrev.copy(V1);
  }

  // ---------- 標籤(DOM 投影)----------
  const labels = [];
  engine.addLabel = ({ id, html, className = 'label', getWorld, onClick }) => {
    const el = document.createElement('div');
    el.className = className;
    el.innerHTML = html;
    el.addEventListener('pointerdown', e => e.stopPropagation());
    if (onClick) el.addEventListener('click', e => { e.stopPropagation(); onClick(id); });
    labelContainer.appendChild(el);
    const entry = { id, el, getWorld, visible: true };
    labels.push(entry);
    return entry;
  };
  engine.setLabelVisible = (id, v) => {
    for (const l of labels) if (l.id === id) { l.visible = v; l.el.style.display = v ? '' : 'none'; }
  };
  function updateLabels() {
    if (!labelContainer || labelContainer.classList.contains('hidden')) return;
    const w = container.clientWidth, h = container.clientHeight;
    for (const l of labels) {
      if (!l.visible) continue;
      l.getWorld(V1);
      V2.copy(V1).project(camera);
      if (V2.z > 1 || V2.z < -1) { l.el.style.opacity = '0'; l.el.style.pointerEvents = 'none'; continue; }
      l.el.style.opacity = '';
      l.el.style.pointerEvents = '';
      l.el.style.transform = `translate(${(V2.x * 0.5 + 0.5) * w}px, ${(-V2.y * 0.5 + 0.5) * h}px)`;
    }
  }

  // ---------- 揀選(點擊,自動排除拖曳)----------
  const raycaster = new THREE.Raycaster();
  engine.onPick = (objectsFn, handler) => {
    let dx = 0, dy = 0, dAt = 0;
    const el = renderer.domElement;
    el.addEventListener('pointerdown', e => { dx = e.clientX; dy = e.clientY; dAt = performance.now(); });
    el.addEventListener('pointerup', e => {
      if (Math.hypot(e.clientX - dx, e.clientY - dy) > 6) return;
      if (performance.now() - dAt > 600) return;
      const rect = el.getBoundingClientRect();
      raycaster.setFromCamera(new THREE.Vector2(
        ((e.clientX - rect.left) / rect.width) * 2 - 1,
        -((e.clientY - rect.top) / rect.height) * 2 + 1
      ), camera);
      const hits = raycaster.intersectObjects(objectsFn(), false);
      handler(hits, e);
    });
  };

  // ---------- 轉場 ----------
  engine.flashFade = () => {
    if (!fadeEl) return;
    fadeEl.classList.add('on');
    setTimeout(() => fadeEl.classList.remove('on'), 60);
  };

  // ---------- 測試 API(hidden browser 驗證用;交接文件必須提到)----------
  engine.exposeDebug = extras => {
    window[debugKey] = {
      engine, camera, controls,
      // 同步推進假時鐘:不受背景分頁計時器節流影響
      step: ms => tick(prevNowMs + ms),
      // hidden browser 下容器 0×0 → 強制給尺寸
      forceSize: (w, h) => {
        container.style.width = w + 'px'; container.style.height = h + 'px';
        container.style.inset = 'auto'; sizeToContainer();
      },
      ...extras,
    };
  };

  return engine;
}

// 載入期讓步:setTimeout 而非 rAF(hidden 下 rAF 永不觸發會卡死載入流程)
export const yieldFrame = () => new Promise(r => setTimeout(r, 0));
