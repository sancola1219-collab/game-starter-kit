// game.js — 示範遊戲(最小可玩範例)。開新遊戲時,複製整個模板資料夾,然後改寫這個檔案。
// 這個 demo 示範模板的每一項能力:
//   狀態機、模擬時間、聚焦/跟隨/飛行、標籤、揀選、資訊面板、麵包屑、控制列、載入、測試 API。
// 鐵律與審核清單:docs/DESIGN-CHARTER.md、docs/REVIEW-CHECKLIST.md。

import { createEngine, yieldFrame, THREE } from './engine/engine.js';

// ---------- 1. 狀態:唯一事實來源(使用者操作立即改這裡) ----------
const state = {
  focus: null,          // 天體 id | null
  playing: true,
  speed: 30,            // 模擬天/秒
  simDays: 0,           // 所有位置都是它的純函數
};

// ---------- 2. 資料(示範用三顆行星) ----------
const WORLDS = [
  { id: 'alpha', name: '曙光', en: 'Alpha', color: 0x7cc7ff, orbitR: 22, visR: 1.6, periodDays: 120, desc: '示範行星一。把 data 換成你的遊戲內容。' },
  { id: 'beta',  name: '琥珀', en: 'Beta',  color: 0xd9b880, orbitR: 38, visR: 2.4, periodDays: 300, desc: '示範行星二。聚焦後相機會跟著它公轉。' },
  { id: 'gamma', name: '遠霜', en: 'Gamma', color: 0x9fd6d9, orbitR: 56, visR: 1.2, periodDays: 700, desc: '示範行星三。雙擊空白處返回總覽。' },
];

// ---------- 3. 引擎 ----------
const $ = id => document.getElementById(id);
const engine = createEngine({
  container: $('app'),
  labelContainer: $('labels'),
  fadeEl: $('fade'),
  debugKey: '__GAME',
});

const bodies = new Map();

boot();

async function boot() {
  setLoad(0.2, '建構場景...');
  await yieldFrame();                       // 載入讓步一律 setTimeout,不用 rAF

  // 場景:星空點雲 + 恆星 + 行星
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x04060c);
  scene.add(new THREE.AmbientLight(0x334455, 0.6));
  const light = new THREE.PointLight(0xfff1dd, 2.4, 0, 0);
  scene.add(light);

  const starGeo = new THREE.BufferGeometry();
  const starPos = new Float32Array(3000 * 3);
  for (let i = 0; i < starPos.length; i++) starPos[i] = (Math.random() - 0.5) * 1600;
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
  scene.add(new THREE.Points(starGeo, new THREE.PointsMaterial({ color: 0x8899bb, size: 0.7, sizeAttenuation: true })));

  const sun = new THREE.Mesh(
    new THREE.SphereGeometry(5, 48, 24),
    new THREE.MeshBasicMaterial({ color: 0xffcf88 })
  );
  sun.userData.bodyId = 'sun';
  scene.add(sun);

  const unit = new THREE.SphereGeometry(1, 48, 24);
  for (const w of WORLDS) {
    const mesh = new THREE.Mesh(unit, new THREE.MeshPhongMaterial({ color: w.color, shininess: 8 }));
    mesh.scale.setScalar(w.visR);
    mesh.userData.bodyId = w.id;
    scene.add(mesh);
    const orbit = new THREE.LineLoop(circleGeo(128), new THREE.LineBasicMaterial({ color: w.color, transparent: true, opacity: 0.25 }));
    orbit.rotation.x = -Math.PI / 2;
    orbit.scale.setScalar(w.orbitR);
    scene.add(orbit);
    bodies.set(w.id, { data: w, mesh });
    engine.addLabel({
      id: w.id,
      html: `<i style="background:#${w.color.toString(16).padStart(6, '0')}"></i><span>${w.name}</span>`,
      getWorld: out => mesh.getWorldPosition(out),
      onClick: focusBody,
    });
  }

  setLoad(0.7, '接上介面...');
  await yieldFrame();

  engine.scene = scene;
  engine.camera.position.set(0, 55, 110);
  engine.controls.minDistance = 2;
  engine.controls.maxDistance = 400;

  // ---------- 4. 每幀邏輯:位置 = f(simDays),純函數、不累加 ----------
  engine.onUpdate = dt => {
    if (state.playing) state.simDays += dt * state.speed;
    for (const { data, mesh } of bodies.values()) {
      const a = (state.simDays / data.periodDays) * Math.PI * 2;
      mesh.position.set(Math.cos(a) * data.orbitR, 0, Math.sin(a) * data.orbitR);
      mesh.rotation.y = state.simDays * 0.3;
    }
    $('dayText').textContent = `第 ${Math.floor(state.simDays)} 天`;
  };

  // ---------- 5. 互動 ----------
  engine.onPick(() => [sun, ...[...bodies.values()].map(b => b.mesh)], hits => {
    if (hits.length) {
      const id = hits[0].object.userData.bodyId;
      if (id !== 'sun' && id !== state.focus) focusBody(id);
    }
  });
  engine.renderer.domElement.addEventListener('dblclick', unfocus);
  window.addEventListener('keydown', e => {
    if (e.key === 'Escape') unfocus();
    if (e.key === ' ') { e.preventDefault(); setPlaying(!state.playing); }
  });
  $('btnPlay').addEventListener('click', () => setPlaying(!state.playing));
  $('speedRange').addEventListener('input', e => { state.speed = +e.target.value; $('speedText').textContent = `${state.speed} 天/秒`; });
  $('navOverview').addEventListener('click', unfocus);
  $('infoClose').addEventListener('click', unfocus);
  $('helpClose').addEventListener('click', () => $('helpOverlay').classList.add('hidden'));

  // ---------- 6. 測試 API(REVIEW-CHECKLIST 驗證腳本靠它) ----------
  engine.exposeDebug({ state, focusBody, unfocus, bodies: () => bodies });

  setBreadcrumb(['示範星系']);
  setLoad(1, '完成');
  $('loading').classList.add('hidden');
  engine.start();
}

// ---------- 聚焦:狀態立即改,飛行只是裝飾 ----------
function focusBody(id) {
  const b = bodies.get(id);
  if (!b) return;
  state.focus = id;                                        // ← 立即
  showInfo(b.data);
  setBreadcrumb(['示範星系', b.data.name]);
  const dir = engine.camera.position.clone().sub(b.mesh.position).normalize();
  dir.y = Math.max(dir.y, 0.25); dir.normalize();
  engine.unfollow();
  engine.controls.minDistance = b.data.visR * 1.5;
  engine.flyTo(out => b.mesh.getWorldPosition(out), dir.multiplyScalar(b.data.visR * 4.2), 1.4,
    () => engine.follow(out => b.mesh.getWorldPosition(out)));
}

function unfocus() {
  if (!state.focus) return;
  state.focus = null;                                      // ← 立即
  engine.unfollow();
  engine.clearTweens();
  $('infoPanel').classList.remove('open');
  setBreadcrumb(['示範星系']);
  engine.controls.minDistance = 2;
  engine.flyTo(out => out.set(0, 0, 0), new THREE.Vector3(0, 55, 110), 1.2);
}

function setPlaying(p) {
  state.playing = p;
  $('btnPlay').textContent = p ? '⏸' : '▶';
}

// ---------- UI(只反映狀態) ----------
function showInfo(d) {
  $('infoBody').innerHTML = `
    <div class="infoHead"><h2>${d.name}</h2><span class="en">${d.en}</span></div>
    <p class="desc">${d.desc}</p>
    <table class="dataTable">
      <tr><td>軌道半徑</td><td>${d.orbitR} 單位</td></tr>
      <tr><td>公轉週期</td><td>${d.periodDays} 天</td></tr>
    </table>`;
  $('infoPanel').classList.add('open');
}
function setBreadcrumb(parts) {
  $('breadcrumb').innerHTML = parts
    .map((p, i) => `<span class="${i === parts.length - 1 ? 'cur' : ''}">${p}</span>`)
    .join('<span class="sep">›</span>');
}
function setLoad(p, t) {
  $('loadBar').style.width = `${p * 100}%`;
  $('loadText').textContent = t;
}
function circleGeo(seg) {
  const pts = [];
  for (let i = 0; i < seg; i++) {
    const a = (i / seg) * Math.PI * 2;
    pts.push(new THREE.Vector2(Math.cos(a), Math.sin(a)));
  }
  return new THREE.BufferGeometry().setFromPoints(pts);
}
