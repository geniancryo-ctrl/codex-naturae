// Self-hosted Three.js + GLTFLoader interactive viewer for Volume VII: 《螺息沧书 · CEPHALOPODA》
// Features species-specific default ocean swimming/floating motions & 6 distinct click feedback behaviors:
//   jet_ammonite | torpedo_orthocone | fin_glide | warning_flash | biolum_sparkle | ink_dart
// Plus living soft-body toggle, sagittal chamber cutaway / X-ray internal shell reveal, 3 lighting modes & LRU cache.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const MAX_CACHE_ENTRIES = 12;
const glbByteCache = new Map();
const inflightFetches = new Map();

function touchCache(url, buf) {
  if (glbByteCache.has(url)) glbByteCache.delete(url);
  glbByteCache.set(url, buf);
  while (glbByteCache.size > MAX_CACHE_ENTRIES) {
    const oldestKey = glbByteCache.keys().next().value;
    glbByteCache.delete(oldestKey);
  }
  return buf;
}

export function prefetchCephalopodGlb(url) {
  if (!url) return Promise.resolve(null);
  if (glbByteCache.has(url)) {
    const buf = glbByteCache.get(url);
    touchCache(url, buf);
    return Promise.resolve(buf);
  }
  if (inflightFetches.has(url)) return inflightFetches.get(url);
  const p = fetch(url, { cache: 'force-cache' })
    .then((res) => {
      if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
      return res.arrayBuffer();
    })
    .then((buf) => {
      inflightFetches.delete(url);
      return touchCache(url, buf);
    })
    .catch((err) => {
      inflightFetches.delete(url);
      console.warn('GLB prefetch failed:', url, err);
      return null;
    });
  inflightFetches.set(url, p);
  return p;
}

function buildCoastalEnvTexture(renderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0xeef5f9);

  const panelMat = (color, intensity = 1.0) =>
    new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(intensity), side: THREE.DoubleSide });

  const overhead = new THREE.Mesh(new THREE.PlaneGeometry(16, 16), panelMat(0xffffff, 0.92));
  overhead.position.set(0, 6.8, 0);
  overhead.rotation.x = Math.PI / 2;
  envScene.add(overhead);

  const sunKey = new THREE.Mesh(new THREE.PlaneGeometry(11, 8), panelMat(0xfff4df, 1.12));
  sunKey.position.set(5.5, 4.0, 5.5);
  sunKey.lookAt(0, 0, 0);
  envScene.add(sunKey);

  const skyFill = new THREE.Mesh(new THREE.PlaneGeometry(12, 8), panelMat(0xaed9e8, 0.68));
  skyFill.position.set(-6.5, 2.8, 4.2);
  skyFill.lookAt(0, 0, 0);
  envScene.add(skyFill);

  const brassRim = new THREE.Mesh(new THREE.PlaneGeometry(12, 5), panelMat(0xedd09c, 0.95));
  brassRim.position.set(0.5, 1.8, -7.2);
  brassRim.lookAt(0, 0, 0);
  envScene.add(brassRim);

  const marineBounce = new THREE.Mesh(new THREE.PlaneGeometry(16, 16), panelMat(0x6da6b3, 0.42));
  marineBounce.position.set(0, -5.5, 0);
  marineBounce.rotation.x = -Math.PI / 2;
  envScene.add(marineBounce);

  const rt = pmrem.fromScene(envScene, 0.04);
  pmrem.dispose();
  envScene.traverse((obj) => {
    if (obj.geometry) obj.geometry.dispose();
    if (obj.material) obj.material.dispose();
  });
  return rt;
}

const LIGHT_MODES = [
  {
    id: 'gallery',
    labelZh: '展厅柔光',
    labelEn: 'Gallery Light',
    exposure: 0.88,
    envIntensity: 0.48,
    hemi: [0xf4f8fb, 0x8eaab5, 0.72],
    key: [0xfff6e8, 1.95, [2.6, 2.5, 3.2]],
    fill: [0xb4dce8, 0.92, [-3.0, 1.4, 2.0]],
    rim: [0xf0d29c, 1.05, [0.8, 1.8, -3.2]],
  },
  {
    id: 'nacre',
    labelZh: '珠光偏振',
    labelEn: 'Nacre Polarized',
    exposure: 0.92,
    envIntensity: 0.62,
    hemi: [0xe6f3f6, 0x5d8d99, 0.48],
    key: [0xfff1d6, 2.55, [3.4, 1.8, 1.6]],
    fill: [0x58bfd4, 1.38, [-2.8, 0.8, 2.6]],
    rim: [0xf5c878, 1.68, [-0.6, 2.4, -2.6]],
  },
  {
    id: 'abyss',
    labelZh: '深海微光',
    labelEn: 'Abyssal Glow',
    exposure: 0.84,
    envIntensity: 0.34,
    hemi: [0x4c9ec4, 0x0b2434, 0.36],
    key: [0x8ee2f5, 1.85, [2.2, 2.2, 2.8]],
    fill: [0x246b94, 0.88, [-3.2, -0.6, 1.8]],
    rim: [0x78f0d8, 1.55, [-0.8, 1.6, -2.8]],
  },
];

function getBehaviorMeta(specimen) {
  const b = specimen?.behaviorType || 'jet_ammonite';
  const id = specimen?.id || '';
  if (b === 'torpedo_orthocone') {
    return {
      type: b,
      idleZh: '平流潜航', idleEn: 'Submarine Glide',
      actZh: '急退潜航', actEn: 'Torpedo Surge',
      activeZh: (n) => `急退 ${n} 次`, activeEn: (n) => `Surge ×${n}`,
      hintZh: '点击急退潜航 · 拖拽 360° 旋转 · 滚轮缩放',
      hintEn: 'Click for Torpedo Surge · Drag to orbit · Scroll zoom',
      flashColor: 0x269fb0,
    };
  }
  if (b === 'fin_glide') {
    if (id === 'c21') {
      return {
        type: b,
        idleZh: '耳鳍滑翔', idleEn: 'Ear-Fin Glide',
        actZh: '拍耳上浮', actEn: 'Ear-Fin Flap',
        activeZh: (n) => `拍耳 ${n} 次`, activeEn: (n) => `Flap ×${n}`,
        hintZh: '点击拍耳上浮 · 拖拽 360° 旋转 · 滚轮缩放',
        hintEn: 'Click to flap ear-fins · Drag to orbit · Scroll zoom',
        flashColor: 0xffb3a7,
      };
    }
    if (id === 'c26') {
      return {
        type: b,
        idleZh: '彩毯飘游', idleEn: 'Cape Drift',
        actZh: '展开彩毯', actEn: 'Unfurl Blanket',
        activeZh: (n) => `展毯 ${n} 次`, activeEn: (n) => `Unfurl ×${n}`,
        hintZh: '点击展开幻彩丝毯 · 拖拽旋转 · 滚轮缩放',
        hintEn: 'Click to unfurl iridescent blanket · Drag to orbit',
        flashColor: 0xd946ef,
      };
    }
    return {
      type: b,
      idleZh: '幽渊悬飘', idleEn: 'Abyssal Hover',
      actZh: '菠萝防御', actEn: 'Pineapple Flash',
      activeZh: (n) => `荧光防御 ${n} 次`, activeEn: (n) => `Flash ×${n}`,
      hintZh: '点击展开披风并激发幽蓝荧光 · 拖拽旋转',
      hintEn: 'Click for Pineapple posture & blue photophore flash',
      flashColor: 0x22c8ff,
    };
  }
  if (b === 'warning_flash') {
    const col = id === 'c19' ? 0x00b4ff : (id === 'c20' ? 0xffb81c : 0x20d6b2);
    return {
      type: b,
      idleZh: '波纹巡游', idleEn: 'Reef Patrol',
      actZh: '警戒炫光', actEn: 'Warning Flash',
      activeZh: (n) => `炫光 ${n} 次`, activeEn: (n) => `Flash ×${n}`,
      hintZh: '点击激发高能警戒炫光 · 拖拽旋转 · 滚轮缩放',
      hintEn: 'Click for aposematic warning flash · Drag to orbit',
      flashColor: col,
    };
  }
  if (b === 'biolum_sparkle') {
    const col = id === 'c24' ? 0x22e8a0 : (id === 'c33' ? 0xf5d042 : 0x30d8ff);
    return {
      type: b,
      idleZh: '暮光悬游', idleEn: 'Twilight Drift',
      actZh: '深海荧闪', actEn: 'Biolum Burst',
      activeZh: (n) => `荧闪 ${n} 次`, activeEn: (n) => `Glow ×${n}`,
      hintZh: '点击激发深海生物荧光脉冲 · 拖拽旋转 · 滚轮缩放',
      hintEn: 'Click for bioluminescent pulse · Drag to orbit',
      flashColor: col,
    };
  }
  if (b === 'ink_dart') {
    return {
      type: b,
      idleZh: '洋流巡猎', idleEn: 'Pelagic Hunt',
      actZh: '喷墨疾遁', actEn: 'Ink Escape',
      activeZh: (n) => `喷墨 ${n} 次`, activeEn: (n) => `Ink ×${n}`,
      hintZh: '点击喷射墨云疾速逃逸 · 拖拽旋转 · 滚轮缩放',
      hintEn: 'Click to release ink cloud & dart · Drag to orbit',
      flashColor: 0x1e2c44,
    };
  }
  return {
    type: 'jet_ammonite',
    idleZh: '活体栖游', idleEn: 'Living Float',
    actZh: '喷水推进', actEn: 'Jet Swim',
    activeZh: (n) => `喷水 ${n} 次`, activeEn: (n) => `Jet ×${n}`,
    hintZh: '点击喷水推进 · 拖拽 360° 旋转 · 滚轮缩放',
    hintEn: 'Click for Jet Swim · Drag to orbit · Scroll zoom',
    flashColor: 0x269fb0,
  };
}

export function mountCephalopodViewer3D(container, opts = {}) {
  const { specimen, initialView = null, autoSpin = true, onStateChange = null } = opts;
  const glbUrl = specimen?.glbUrl || `assets/cephalopods/models/${specimen?.id}.glb`;
  const hasExternalShell = specimen?.hasExternalShell !== false;
  const behavior = getBehaviorMeta(specimen);

  let disposed = false;
  let rafId = 0;
  let lastTs = performance.now();
  let animTime = 0;

  // Interactive state
  let spinning = !!autoSpin;
  let softBodyVisible = true;
  let cutawayActive = false;
  let lightIdx = 0;
  let glbReady = false;
  let actionCount = 0;
  let actionPulse = 0; // 1.0 -> 0.0

  // Camera spherical orbit
  let yaw = initialView?.yaw ?? 0.30;
  let pitch = initialView?.pitch ?? 0.16;
  let dist = initialView?.dist ?? 2.15;
  let baseDist = 2.15;
  let targetYaw = yaw;
  let targetPitch = pitch;
  let targetDist = dist;
  let smoothCam = false;

  container.innerHTML = '';
  container.dataset.glbReady = '0';
  container.dataset.glbJet = '0';
  container.dataset.glbSoft = '1';
  container.dataset.glbCutaway = '0';
  container.dataset.glbLight = LIGHT_MODES[0].id;
  container.dataset.glbBehavior = behavior.type;

  const posterWrap = document.createElement('div');
  posterWrap.className = 'viewer3d-poster-wrap';
  const posterImg = document.createElement('img');
  posterImg.className = 'viewer3d-poster';
  posterImg.src = specimen?.image || '';
  posterImg.alt = specimen?.nameZh || '';
  const posterBadge = document.createElement('div');
  posterBadge.className = 'viewer3d-loading-chip';
  posterBadge.textContent = '正在装载 Blender 3D 头足标本…';
  posterWrap.appendChild(posterImg);
  posterWrap.appendChild(posterBadge);

  const canvasHost = document.createElement('div');
  canvasHost.className = 'viewer3d-canvas-host';
  canvasHost.style.width = '100%';
  canvasHost.style.height = '100%';
  canvasHost.style.opacity = '0';
  canvasHost.style.transition = 'opacity 0.34s ease';

  container.appendChild(canvasHost);
  container.appendChild(posterWrap);

  const width = Math.max(container.clientWidth || 460, 260);
  const height = Math.max(container.clientHeight || 380, 220);

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: true,
    });
  } catch (err) {
    console.error('WebGL initialization failed:', err);
    posterBadge.textContent = '当前设备不支持 WebGL，已保留高清精绘原图';
    return {
      getView: () => ({ yaw, pitch, dist }),
      setAutoSpin() {},
      zoomBy() {},
      resetView() {},
      setPresetView() {},
      triggerInteract() {},
      resetInteraction() {},
      toggleSoftBody: () => ({ active: true }),
      toggleCutaway: () => ({ active: false }),
      cycleLighting: () => LIGHT_MODES[0],
      destroy() { container.innerHTML = ''; },
    };
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(width, height, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = LIGHT_MODES[0].exposure;
  renderer.domElement.style.width = '100%';
  renderer.domElement.style.height = '100%';
  renderer.domElement.style.display = 'block';
  canvasHost.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const envRT = buildCoastalEnvTexture(renderer);
  scene.environment = envRT.texture;
  scene.environmentIntensity = LIGHT_MODES[0].envIntensity;

  const camera = new THREE.PerspectiveCamera(35, width / height, 0.05, 40);
  const orbitTarget = new THREE.Vector3(0, 0, 0);

  const hemiLight = new THREE.HemisphereLight(0xf4f8fb, 0x8eaab5, 0.72);
  const keyLight = new THREE.DirectionalLight(0xfff6e8, 1.95);
  const fillLight = new THREE.DirectionalLight(0xb4dce8, 0.92);
  const rimLight = new THREE.DirectionalLight(0xf0d29c, 1.05);
  scene.add(hemiLight, keyLight, fillLight, rimLight);

  // Subtle brass-teal compass ring
  const ringGeo = new THREE.RingGeometry(0.60, 0.614, 96);
  const ringMat = new THREE.MeshBasicMaterial({
    color: 0x0e6f7c,
    transparent: true,
    opacity: 0.16,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const baseRing = new THREE.Mesh(ringGeo, ringMat);
  baseRing.rotation.x = -Math.PI / 2;
  baseRing.position.y = -0.52;
  scene.add(baseRing);

  // Dynamic FX Layer: Dual hydrodynamic / bioluminescent pulse rings + 6-puff 3D ink cloud!
  const jetRingGeo = new THREE.RingGeometry(0.08, 0.14, 48);
  const jetRingMat = new THREE.MeshBasicMaterial({
    color: behavior.flashColor,
    transparent: true,
    opacity: 0.0,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const jetRing = new THREE.Mesh(jetRingGeo, jetRingMat);
  jetRing.rotation.y = Math.PI / 2;
  scene.add(jetRing);

  const jetRing2Mat = jetRingMat.clone();
  const jetRing2 = new THREE.Mesh(jetRingGeo, jetRing2Mat);
  jetRing2.rotation.y = Math.PI / 2;
  scene.add(jetRing2);

  const inkPuffs = [];
  const inkGeo = new THREE.SphereGeometry(0.11, 14, 10);
  const inkMat = new THREE.MeshStandardMaterial({
    color: 0x162238,
    roughness: 0.92,
    metalness: 0.0,
    transparent: true,
    opacity: 0.0,
    depthWrite: false,
  });
  for (let i = 0; i < 6; i++) {
    const puff = new THREE.Mesh(inkGeo, inkMat);
    puff.visible = false;
    puff.userData.seed = i;
    scene.add(puff);
    inkPuffs.push(puff);
  }

  const pivotGroup = new THREE.Group();
  scene.add(pivotGroup);

  // Articulated GLB handles
  let loadedModel = null;
  let shellOuterObj = null;
  let shellCutawayObj = null;
  let internalChambersObj = null;
  let softBodyObj = null;
  let tentaclesGroup = null;
  let mantleOuterObj = null;
  let internalShellObj = null;
  let blanketCapeObj = null;
  let armNodes = [];
  let flashMeshes = []; // meshes whose emissive pulses during warning_flash / biolum_sparkle / pineapple flash
  let mantleOrigMats = new Map();
  let mantleXrayMats = new Map();
  let baseModelX = 0;
  let baseModelY = 0;
  let baseModelZ = 0;

  function applyLighting(idx) {
    lightIdx = ((idx % LIGHT_MODES.length) + LIGHT_MODES.length) % LIGHT_MODES.length;
    const m = LIGHT_MODES[lightIdx];
    renderer.toneMappingExposure = m.exposure;
    scene.environmentIntensity = m.envIntensity;
    hemiLight.color.setHex(m.hemi[0]);
    hemiLight.groundColor.setHex(m.hemi[1]);
    hemiLight.intensity = m.hemi[2];
    keyLight.color.setHex(m.key[0]);
    keyLight.intensity = m.key[1];
    keyLight.position.set(m.key[2][0], m.key[2][1], m.key[2][2]);
    fillLight.color.setHex(m.fill[0]);
    fillLight.intensity = m.fill[1];
    fillLight.position.set(m.fill[2][0], m.fill[2][1], m.fill[2][2]);
    rimLight.color.setHex(m.rim[0]);
    rimLight.intensity = m.rim[1];
    rimLight.position.set(m.rim[2][0], m.rim[2][1], m.rim[2][2]);
    ringMat.color.setHex(m.id === 'abyss' ? 0x62e2dc : 0x0e6f7c);
    container.dataset.glbLight = m.id;
    return m;
  }
  applyLighting(0);

  function updateCamera() {
    pitch = Math.max(-1.35, Math.min(1.42, pitch));
    dist = Math.max(baseDist * 0.44, Math.min(baseDist * 2.5, dist));
    const cp = Math.cos(pitch);
    camera.position.set(
      orbitTarget.x + Math.sin(yaw) * cp * dist,
      orbitTarget.y + Math.sin(pitch) * dist,
      orbitTarget.z + Math.cos(yaw) * cp * dist
    );
    camera.lookAt(orbitTarget);
  }

  function emitState() {
    if (!onStateChange) return;
    onStateChange({
      mode: 'jet',
      count: actionCount,
      labelZh: actionCount > 0 ? behavior.activeZh(actionCount) : behavior.idleZh,
      labelEn: actionCount > 0 ? behavior.activeEn(actionCount) : behavior.idleEn,
      actionZh: behavior.actZh,
      actionEn: behavior.actEn,
      canReset: actionCount > 0,
      hintZh: behavior.hintZh,
      hintEn: behavior.hintEn,
    });
  }

  function applySoftBody(show) {
    softBodyVisible = !!show;
    container.dataset.glbSoft = softBodyVisible ? '1' : '0';
    if (!hasExternalShell) return;
    if (softBodyObj) softBodyObj.visible = softBodyVisible;
    if (tentaclesGroup) tentaclesGroup.visible = softBodyVisible;
  }

  function applyCutaway(active, swingCamera = true) {
    cutawayActive = !!active;
    container.dataset.glbCutaway = cutawayActive ? '1' : '0';

    if (hasExternalShell) {
      if (shellCutawayObj) shellCutawayObj.visible = !cutawayActive;
      if (shellOuterObj) {
        shellOuterObj.traverse((m) => { if (m.isMesh && m.material) m.material.side = THREE.DoubleSide; });
      }
      if (internalChambersObj) {
        internalChambersObj.visible = true;
        internalChambersObj.traverse((m) => { if (m.isMesh && m.material) m.material.side = THREE.DoubleSide; });
      }
    } else if (mantleOuterObj) {
      mantleOuterObj.traverse((m) => {
        if (!m.isMesh || !m.material) return;
        if (/Eye_|Pupil_|Photophore/i.test(m.name)) return;
        if (!mantleOrigMats.has(m)) mantleOrigMats.set(m, m.material);
        if (!cutawayActive) {
          m.material = mantleOrigMats.get(m);
        } else {
          if (!mantleXrayMats.has(m)) {
            const c = mantleOrigMats.get(m).clone();
            c.transparent = true;
            c.opacity = 0.24;
            c.depthWrite = false;
            c.side = THREE.DoubleSide;
            mantleXrayMats.set(m, c);
          }
          m.material = mantleXrayMats.get(m);
        }
      });
      if (internalShellObj) {
        internalShellObj.visible = true;
        internalShellObj.traverse((m) => {
          if (m.isMesh && m.material) m.material.emissiveIntensity = cutawayActive ? 0.55 : 0.18;
        });
      }
    }

    if (swingCamera && cutawayActive) {
      spinning = false;
      targetYaw = 0.08;
      targetPitch = 0.06;
      targetDist = baseDist * 0.96;
      smoothCam = true;
    }
  }

  function setupLoadedGltf(gltf) {
    if (disposed) return;
    loadedModel = gltf.scene;
    pivotGroup.add(loadedModel);

    loadedModel.traverse((node) => {
      if (node.name === 'Shell_Outer') shellOuterObj = node;
      else if (node.name === 'Shell_Cutaway_Half') shellCutawayObj = node;
      else if (node.name === 'Internal_Chambers') internalChambersObj = node;
      else if (node.name === 'Soft_Body') softBodyObj = node;
      else if (node.name === 'Tentacles_Group') tentaclesGroup = node;
      else if (node.name === 'Mantle_Outer') mantleOuterObj = node;
      else if (node.name === 'Internal_Shell') internalShellObj = node;
      else if (node.name === 'Blanket_Cape') blanketCapeObj = node;
      else if (/^Arm_\d+$/.test(node.name)) {
        armNodes.push({
          obj: node,
          baseRotX: node.rotation.x,
          baseRotY: node.rotation.y,
          baseRotZ: node.rotation.z,
          phase: armNodes.length * 0.78,
        });
      }
      if (node.isMesh && node.material) {
        node.material.side = THREE.DoubleSide;
        if (
          node.name === 'Mantle_Outer' ||
          node.name === 'Blanket_Cape' ||
          /^Photophore|Tail_Photophore|Arm_\d+$/.test(node.name)
        ) {
          flashMeshes.push({
            mesh: node,
            baseEmissive: node.material.emissive ? node.material.emissive.clone() : new THREE.Color(0x000000),
            baseEmissiveInt: node.material.emissiveIntensity || 0,
          });
        }
      }
    });

    loadedModel.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(loadedModel);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);

    const maxDim = Math.max(size.x, size.y, size.z, 0.5);
    const scale = 1.48 / maxDim;
    loadedModel.scale.setScalar(scale);
    loadedModel.position.set(-center.x * scale, -center.y * scale, -center.z * scale);
    baseModelX = loadedModel.position.x;
    baseModelY = loadedModel.position.y;
    baseModelZ = loadedModel.position.z;
    baseRing.position.y = Math.min(-0.34, -(size.y * scale) * 0.56 - 0.08);
    baseDist = 2.22;
    if (!initialView) {
      dist = baseDist;
      targetDist = baseDist;
    }

    applySoftBody(softBodyVisible);
    applyCutaway(cutawayActive, false);
    applyLighting(lightIdx);

    glbReady = true;
    container.dataset.glbReady = '1';
    updateCamera();
    canvasHost.style.opacity = '1';
    posterWrap.style.opacity = '0';
    setTimeout(() => {
      if (!disposed) posterWrap.style.display = 'none';
    }, 360);
    emitState();
  }

  const loader = new GLTFLoader();
  prefetchCephalopodGlb(glbUrl).then((buf) => {
    if (disposed) return;
    if (!buf) {
      posterBadge.textContent = '3D 模型加载失败，已显示高清精绘原图';
      return;
    }
    loader.parse(
      buf.slice(0),
      '',
      (gltf) => setupLoadedGltf(gltf),
      (err) => {
        console.error('GLTFLoader parse failed:', glbUrl, err);
        if (!disposed) posterBadge.textContent = '3D 模型解析失败，已显示高清精绘原图';
      }
    );
  });

  function triggerInteract() {
    if (!glbReady) return;
    actionCount += 1;
    actionPulse = 1.0;
    container.dataset.glbJet = String(actionCount);
    emitState();
  }

  // Pointer orbit & short click -> species-specific ocean action
  let dragging = false;
  let moved = false;
  let startX = 0;
  let startY = 0;

  const onPointerDown = (e) => {
    if (e.button !== 0) return;
    dragging = true;
    moved = false;
    smoothCam = false;
    startX = e.clientX;
    startY = e.clientY;
    renderer.domElement.setPointerCapture?.(e.pointerId);
  };
  const onPointerMove = (e) => {
    if (!dragging) return;
    const dx = e.clientX - startX;
    const dy = e.clientY - startY;
    if (Math.hypot(dx, dy) > 4) moved = true;
    startX = e.clientX;
    startY = e.clientY;
    yaw -= dx * 0.0095;
    pitch += dy * 0.0085;
    targetYaw = yaw;
    targetPitch = pitch;
    updateCamera();
  };
  const onPointerUp = (e) => {
    if (!dragging) return;
    dragging = false;
    renderer.domElement.releasePointerCapture?.(e.pointerId);
    if (!moved && glbReady) triggerInteract();
  };
  const onWheel = (e) => {
    e.preventDefault();
    smoothCam = false;
    dist *= e.deltaY > 0 ? 1.10 : 0.91;
    targetDist = dist;
    updateCamera();
  };
  const onDblClick = () => {
    yaw = 0.30;
    pitch = 0.16;
    dist = baseDist;
    targetYaw = yaw;
    targetPitch = pitch;
    targetDist = dist;
    smoothCam = true;
  };

  renderer.domElement.addEventListener('pointerdown', onPointerDown);
  renderer.domElement.addEventListener('pointermove', onPointerMove);
  renderer.domElement.addEventListener('pointerup', onPointerUp);
  renderer.domElement.addEventListener('pointercancel', onPointerUp);
  renderer.domElement.addEventListener('wheel', onWheel, { passive: false });
  renderer.domElement.addEventListener('dblclick', onDblClick);

  const ro = new ResizeObserver((entries) => {
    if (disposed) return;
    for (const entry of entries) {
      const w = Math.max(Math.round(entry.contentRect.width), 200);
      const h = Math.max(Math.round(entry.contentRect.height), 180);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    }
  });
  ro.observe(container);

  const flashColObj = new THREE.Color(behavior.flashColor);

  function animate(now) {
    if (disposed) return;
    rafId = requestAnimationFrame(animate);
    const dt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
    lastTs = now;
    animTime += dt;

    if (spinning && !dragging && !smoothCam) {
      yaw += dt * 0.22;
      targetYaw = yaw;
    }
    if (smoothCam) {
      const k = 1.0 - Math.exp(-dt * 8.0);
      yaw += (targetYaw - yaw) * k;
      pitch += (targetPitch - pitch) * k;
      dist += (targetDist - dist) * k;
      if (Math.abs(targetYaw - yaw) < 0.003 && Math.abs(targetPitch - pitch) < 0.003 && Math.abs(targetDist - dist) < 0.005) {
        smoothCam = false;
      }
    }

    if (actionPulse > 0) {
      actionPulse = Math.max(0, actionPulse - dt * 0.92);
    }

    const pulseSin = Math.sin(actionPulse * Math.PI);
    const progress = 1.0 - actionPulse;
    const bt = behavior.type;

    // 1. Species-specific default ocean swimming/floating + click recoil/lift/flare!
    if (loadedModel) {
      let dx = 0;
      let dy = 0;
      let dz = 0;
      let rx = 0;
      let ry = 0;
      let rz = 0;

      if (bt === 'jet_ammonite') {
        dy = Math.sin(animTime * 1.45) * 0.036;
        rz = Math.sin(animTime * 1.45 - 0.6) * 0.055 + pulseSin * 0.11;
        dx = -pulseSin * 0.28;
      } else if (bt === 'torpedo_orthocone') {
        dx = Math.sin(animTime * 1.1) * 0.045 - pulseSin * 0.34;
        dy = Math.cos(animTime * 1.35) * 0.025;
        ry = Math.sin(animTime * 0.95) * 0.06;
        rz = pulseSin * 0.04;
      } else if (bt === 'fin_glide') {
        // Rhythmic weightless abyssal hovering + ear-fin / cloak flapping!
        dy = Math.sin(animTime * 1.9) * 0.048 + pulseSin * (specimen?.id === 'c21' ? 0.24 : 0.12);
        rx = Math.sin(animTime * 1.9) * 0.06;
        rz = Math.cos(animTime * 1.35) * 0.05 + (specimen?.id === 'c21' ? Math.sin(actionPulse * Math.PI * 3.0) * 0.12 : 0);
        if (blanketCapeObj) {
          blanketCapeObj.rotation.y = Math.sin(animTime * 2.4) * 0.12 + pulseSin * 0.26;
          blanketCapeObj.scale.set(1.0 + pulseSin * 0.16, 1.0, 1.0 + pulseSin * 0.22);
        }
      } else if (bt === 'warning_flash') {
        dy = Math.sin(animTime * 1.75) * 0.032 + pulseSin * 0.08;
        rz = Math.sin(animTime * 1.5) * 0.045;
        rx = Math.sin(actionPulse * Math.PI * 4.0) * 0.06;
      } else if (bt === 'biolum_sparkle') {
        dy = Math.sin(animTime * 1.25) * 0.045 + pulseSin * 0.18;
        rz = Math.sin(animTime * 1.1) * 0.06;
        dx = -pulseSin * 0.14;
      } else if (bt === 'ink_dart') {
        dx = Math.sin(animTime * 1.55) * 0.035 - pulseSin * 0.34;
        dy = Math.sin(animTime * 2.1) * 0.032 + pulseSin * 0.09;
        rz = Math.sin(animTime * 1.55) * 0.05 + pulseSin * 0.12;
      }

      loadedModel.position.set(baseModelX + dx, baseModelY + dy, baseModelZ + dz);
      loadedModel.rotation.set(rx, ry, rz);
    }

    // 2. Dynamic FX: Water-jet rings, bioluminescent halos, or 3D billowing ink cloud!
    const showRings = actionPulse > 0.02 && bt !== 'ink_dart';
    jetRing.visible = showRings;
    jetRing2.visible = showRings && (bt === 'jet_ammonite' || bt === 'torpedo_orthocone' || bt === 'biolum_sparkle');
    if (showRings) {
      if (bt === 'biolum_sparkle' || bt === 'warning_flash' || bt === 'fin_glide') {
        jetRing.rotation.set(Math.PI / 2, 0, 0);
        jetRing.position.set(0, -0.05 + progress * 0.18, 0);
        jetRing.scale.setScalar(1.2 + progress * 5.2);
        jetRingMat.opacity = (1.0 - progress) * 0.62;
        if (jetRing2.visible) {
          jetRing2.rotation.set(Math.PI / 2, 0, 0);
          jetRing2.position.set(0, 0.10 - progress * 0.22, 0);
          jetRing2.scale.setScalar(0.8 + progress * 4.4);
          jetRing2Mat.opacity = (1.0 - progress) * 0.45;
        }
      } else {
        jetRing.rotation.set(0, Math.PI / 2, 0);
        jetRing.position.set(0.32 + progress * 0.92, -0.14 - progress * 0.08, 0.04);
        jetRing.scale.setScalar(0.65 + progress * 3.2);
        jetRingMat.opacity = (1.0 - progress) * 0.58;
        if (jetRing2.visible) {
          const p2 = Math.max(0, progress - 0.15) / 0.85;
          jetRing2.rotation.set(0, Math.PI / 2, 0);
          jetRing2.position.set(0.24 + p2 * 0.82, -0.12 - p2 * 0.06, 0.04);
          jetRing2.scale.setScalar(0.45 + p2 * 2.5);
          jetRing2Mat.opacity = p2 > 0 ? (1.0 - p2) * 0.44 : 0;
        }
      }
    }

    // 3D Ink cloud puffs for ink_dart species!
    const showInk = actionPulse > 0.02 && bt === 'ink_dart';
    inkMat.opacity = showInk ? Math.sin(actionPulse * Math.PI) * 0.72 : 0;
    for (let i = 0; i < inkPuffs.length; i++) {
      const pf = inkPuffs[i];
      pf.visible = showInk;
      if (showInk) {
        const ang = i * 1.15;
        const spread = 0.08 + progress * (0.42 + (i % 3) * 0.14);
        pf.position.set(
          0.18 + progress * 0.62 + Math.cos(ang) * spread * 0.45,
          -0.06 + Math.sin(ang) * spread * 0.55,
          Math.cos(ang * 1.7) * spread * 0.45
        );
        pf.scale.setScalar(0.75 + progress * (1.85 + (i % 2) * 0.65));
      }
    }

    // 3. Emissive warning / bioluminescent pulse on skin & photophores!
    const isFlashMode = bt === 'warning_flash' || bt === 'biolum_sparkle' || (bt === 'fin_glide' && specimen?.id !== 'c21');
    const flashBoost = isFlashMode ? (Math.sin(actionPulse * Math.PI * 3.0) * 0.5 + 0.5) * pulseSin : 0;
    const abyssGlow = LIGHT_MODES[lightIdx].id === 'abyss' ? 0.35 : 0;
    for (let i = 0; i < flashMeshes.length; i++) {
      const fm = flashMeshes[i];
      const mat = fm.mesh.material;
      if (!mat || !mat.emissive) continue;
      if (flashBoost > 0.02) {
        mat.emissive.copy(fm.baseEmissive).lerp(flashColObj, Math.min(1, flashBoost * 0.85));
        mat.emissiveIntensity = fm.baseEmissiveInt + flashBoost * (bt === 'warning_flash' ? 1.45 : 1.15) + abyssGlow;
      } else {
        mat.emissive.copy(fm.baseEmissive);
        mat.emissiveIntensity = fm.baseEmissiveInt + (bt === 'biolum_sparkle' ? (0.12 + 0.10 * Math.sin(animTime * 2.6 + i)) : 0) + abyssGlow;
      }
    }

    // 4. Articulated Arm_00..N ocean swimming wave + behavior-specific flare/streamline!
    for (let i = 0; i < armNodes.length; i++) {
      const a = armNodes[i];
      const freq = bt === 'fin_glide' ? 2.6 : 2.2;
      const wave = Math.sin(animTime * (freq + pulseSin * 4.2) + a.phase);
      const sway = Math.cos(animTime * 1.7 + a.phase * 1.3);
      const flare = (bt === 'fin_glide' || bt === 'warning_flash') ? pulseSin * 0.34 * (i % 2 === 0 ? 1 : -1) : 0;
      a.obj.rotation.z = a.baseRotZ + wave * (0.095 + pulseSin * 0.11) + flare;
      a.obj.rotation.y = a.baseRotY + sway * (0.075 + pulseSin * 0.06) * (bt === 'jet_ammonite' ? (1.0 - pulseSin * 0.5) : 1.0);
      a.obj.rotation.x = a.baseRotX + wave * 0.05 + (bt === 'fin_glide' && specimen?.id === 'c22' ? pulseSin * 0.28 : 0);
    }

    updateCamera();
    renderer.render(scene, camera);
  }
  rafId = requestAnimationFrame(animate);

  return {
    getView: () => ({ yaw, pitch, dist }),
    setAutoSpin(v) { spinning = !!v; },
    zoomBy(factor) {
      smoothCam = false;
      dist = Math.max(baseDist * 0.44, Math.min(baseDist * 2.5, dist / factor));
      targetDist = dist;
      updateCamera();
    },
    resetView() {
      yaw = 0.30; pitch = 0.16; dist = baseDist;
      targetYaw = yaw; targetPitch = pitch; targetDist = dist;
      smoothCam = true;
    },
    setPresetView(preset) {
      spinning = false;
      if (preset === 'side') { targetYaw = 0.02; targetPitch = 0.06; targetDist = baseDist; }
      else if (preset === 'aperture') { targetYaw = 1.48; targetPitch = 0.12; targetDist = baseDist * 0.96; }
      else if (preset === 'dorsal') { targetYaw = 0.25; targetPitch = 1.32; targetDist = baseDist * 1.04; }
      else if (preset === 'section') { applyCutaway(true, false); targetYaw = 0.04; targetPitch = 0.06; targetDist = baseDist * 0.95; }
      smoothCam = true;
    },
    triggerInteract,
    resetInteraction() {
      actionCount = 0;
      actionPulse = 0;
      container.dataset.glbJet = '0';
      emitState();
    },
    toggleSoftBody() {
      applySoftBody(!softBodyVisible);
      return { active: softBodyVisible };
    },
    toggleCutaway() {
      applyCutaway(!cutawayActive, true);
      return { active: cutawayActive };
    },
    cycleLighting() {
      const m = applyLighting(lightIdx + 1);
      return { mode: m.id, labelZh: m.labelZh, labelEn: m.labelEn };
    },
    setSoftBody(v) { applySoftBody(!!v); },
    setCutaway(v) { applyCutaway(!!v, false); },
    setLightingMode(modeId) {
      const idx = LIGHT_MODES.findIndex((m) => m.id === modeId);
      if (idx >= 0) applyLighting(idx);
    },
    destroy() {
      disposed = true;
      cancelAnimationFrame(rafId);
      ro.disconnect();
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('pointercancel', onPointerUp);
      renderer.domElement.removeEventListener('wheel', onWheel);
      renderer.domElement.removeEventListener('dblclick', onDblClick);
      mantleXrayMats.forEach((mat) => mat.dispose());
      ringGeo.dispose(); ringMat.dispose();
      jetRingGeo.dispose(); jetRingMat.dispose(); jetRing2Mat.dispose();
      inkGeo.dispose(); inkMat.dispose();
      envRT.dispose();
      renderer.dispose();
      container.innerHTML = '';
    },
  };
}
