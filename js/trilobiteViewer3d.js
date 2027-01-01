// Self-hosted Three.js + GLTFLoader interactive viewer for Volume VI: 《甲息虫书 · TRILOBITA》
// Supports articulated defense enrollment, anatomy tagmata highlight, ventral appendages reveal,
// 3-mode museum raking lighting, 2D-poster crossfade, and 10-entry LRU ArrayBuffer prefetch cache.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const MAX_CACHE_ENTRIES = 10;
const glbByteCache = new Map(); // url -> ArrayBuffer
const inflightFetches = new Map(); // url -> Promise<ArrayBuffer>

function touchCache(url, buf) {
  if (glbByteCache.has(url)) glbByteCache.delete(url);
  glbByteCache.set(url, buf);
  while (glbByteCache.size > MAX_CACHE_ENTRIES) {
    const oldestKey = glbByteCache.keys().next().value;
    glbByteCache.delete(oldestKey);
  }
  return buf;
}

export function prefetchTrilobiteGlb(url) {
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

function buildMuseumEnvTexture(renderer) {
  // Zero-dependency procedural dark museum cabinet environment map for crisp calcite & pyrite reflections
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0x070605);

  const panelMat = (color, intensity = 1.0) =>
    new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(intensity), side: THREE.DoubleSide });

  const overhead = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), panelMat(0xfff0d4, 0.72));
  overhead.position.set(0, 6.5, 0);
  overhead.rotation.x = Math.PI / 2;
  envScene.add(overhead);

  const warmKey = new THREE.Mesh(new THREE.PlaneGeometry(10, 7), panelMat(0xffdca6, 1.25));
  warmKey.position.set(-6, 3.5, -5);
  warmKey.lookAt(0, 0, 0);
  envScene.add(warmKey);

  const coolFill = new THREE.Mesh(new THREE.PlaneGeometry(11, 8), panelMat(0x9ec0de, 0.50));
  coolFill.position.set(6.5, 2.8, 4.5);
  coolFill.lookAt(0, 0, 0);
  envScene.add(coolFill);

  const amberRim = new THREE.Mesh(new THREE.PlaneGeometry(12, 4.5), panelMat(0xe8a852, 1.05));
  amberRim.position.set(2.5, 1.2, 7.5);
  amberRim.lookAt(0, 0, 0);
  envScene.add(amberRim);

  const floorBounce = new THREE.Mesh(new THREE.PlaneGeometry(16, 16), panelMat(0x28211a, 0.16));
  floorBounce.position.set(0, -5.5, 0);
  floorBounce.rotation.x = -Math.PI / 2;
  envScene.add(floorBounce);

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
    id: 'museum',
    labelZh: '馆藏暖光',
    labelEn: 'Museum Light',
    exposure: 0.78,
    hemi: [0xe8d4b2, 0x16120d, 0.22],
    key: [0xffead0, 1.55, [-2.4, 2.8, -2.0]],
    fill: [0x82a6c7, 0.42, [2.8, 1.9, 1.8]],
    rim: [0xf2be74, 0.95, [1.0, 1.0, 2.9]],
  },
  {
    id: 'raking',
    labelZh: '斜射浮雕',
    labelEn: 'Raking Relief',
    exposure: 0.84,
    hemi: [0xb4c2cf, 0x0c0a08, 0.10],
    key: [0xfff0d4, 2.35, [-3.6, 0.58, -0.7]],
    fill: [0x587690, 0.22, [3.2, 0.9, 1.5]],
    rim: [0xe6a856, 1.25, [2.2, 0.45, 2.4]],
  },
  {
    id: 'amber',
    labelZh: '偏光琥珀',
    labelEn: 'Polarized Amber',
    exposure: 0.82,
    hemi: [0xc8964e, 0x0c131c, 0.16],
    key: [0xffb44d, 1.95, [-2.0, 2.1, -2.2]],
    fill: [0x3d8db3, 0.92, [2.6, 1.5, -1.6]],
    rim: [0xffd88c, 1.15, [0.4, 1.4, 3.0]],
  },
];

const TAGMATA_COLORS = {
  cephalon: new THREE.Color(0xe6b85c),
  thorax: new THREE.Color(0x6ec4ad),
  pygidium: new THREE.Color(0xd97757),
  eyes: new THREE.Color(0x8cd6e8),
};

export function mountTrilobiteViewer3D(container, opts = {}) {
  const { specimen, initialView = null, autoSpin = true, onStateChange = null } = opts;
  const glbUrl = specimen?.glbUrl || `assets/trilobites/models/${specimen?.id}.glb`;
  const enrollMode = specimen?.enrollMode || 'sphere'; // 'sphere' | 'arch'

  let disposed = false;
  let rafId = 0;
  let lastTs = performance.now();
  let animTime = 0;

  // State
  let spinning = !!autoSpin;
  let enrollStage = 0; // 0 = outstretched, 1 = half-curled, 2 = fully enrolled
  let enrollCurrent = 0;
  let enrollTarget = 0;
  let anatomyActive = false;
  let ventralVisible = false;
  let ventralOpacity = 0;
  let lightIdx = 0;
  let glbReady = false;

  // Camera spherical orbit around target (default heroic 3/4 anterior-dorsal angle)
  let yaw = initialView?.yaw ?? 0.56;
  let pitch = initialView?.pitch ?? 0.72;
  let dist = initialView?.dist ?? 2.05;
  let baseDist = 2.05;
  let targetYaw = yaw;
  let targetPitch = pitch;
  let targetDist = dist;
  let smoothCam = false;

  container.innerHTML = '';
  container.dataset.glbReady = '0';
  container.dataset.glbEnroll = '0';
  container.dataset.glbAnatomy = '0';
  container.dataset.glbVentral = '0';
  container.dataset.glbLight = LIGHT_MODES[0].id;

  // Seamless 2D dorsal poster crossfade while GLB streams & parses
  const posterWrap = document.createElement('div');
  posterWrap.className = 'viewer3d-poster-wrap';
  const posterImg = document.createElement('img');
  posterImg.className = 'viewer3d-poster';
  posterImg.src = specimen?.image || '';
  posterImg.alt = specimen?.nameZh || '';
  const posterBadge = document.createElement('div');
  posterBadge.className = 'viewer3d-loading-chip';
  posterBadge.textContent = '正在装载 Blender 3D 化石模型…';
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
    posterBadge.textContent = '当前设备不支持 WebGL，已保留 2D 高清背面图鉴';
    return {
      getView: () => ({ yaw, pitch, dist }),
      setAutoSpin() {},
      zoomBy() {},
      resetView() {},
      setPresetView() {},
      triggerInteract() {},
      resetInteraction() {},
      toggleAnatomy: () => ({ active: false }),
      toggleVentral: () => ({ active: false }),
      cycleLighting: () => LIGHT_MODES[0],
      destroy() {
        container.innerHTML = '';
      },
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
  const envRT = buildMuseumEnvTexture(renderer);
  scene.environment = envRT.texture;
  scene.environmentIntensity = 0.42;

  const camera = new THREE.PerspectiveCamera(36, width / height, 0.05, 40);
  const orbitTarget = new THREE.Vector3(0, 0.02, 0);

  const hemiLight = new THREE.HemisphereLight(0xf7e7ca, 0x2a241d, 0.65);
  const keyLight = new THREE.DirectionalLight(0xffead0, 2.85);
  const fillLight = new THREE.DirectionalLight(0x9ebcd9, 1.15);
  const rimLight = new THREE.DirectionalLight(0xf2be74, 1.65);
  scene.add(hemiLight, keyLight, fillLight, rimLight);

  function applyLighting(idx) {
    lightIdx = ((idx % LIGHT_MODES.length) + LIGHT_MODES.length) % LIGHT_MODES.length;
    const m = LIGHT_MODES[lightIdx];
    renderer.toneMappingExposure = m.exposure;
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
    container.dataset.glbLight = m.id;
    return m;
  }
  applyLighting(0);

  const pivotGroup = new THREE.Group();
  scene.add(pivotGroup);

  // Subtle museum pedestal calibration ring beneath fossil
  const ringGeo = new THREE.RingGeometry(0.62, 0.635, 96);
  const ringMat = new THREE.MeshBasicMaterial({
    color: 0xd6b16c,
    transparent: true,
    opacity: 0.22,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const baseRing = new THREE.Mesh(ringGeo, ringMat);
  baseRing.rotation.x = -Math.PI / 2;
  baseRing.position.y = -0.18;
  scene.add(baseRing);

  // Articulated rig references
  let loadedModel = null;
  let cephalonObj = null;
  let thoraxObjs = [];
  let pygidiumObj = null;
  let ventralObj = null;
  const origMaterials = new Map(); // mesh -> material
  const anatomyMaterials = new Map(); // mesh -> cloned tinted material
  let baseCephalonRotX = 0;
  let baseThoraxRotX = [];
  let basePygRotX = 0;
  let baseModelY = 0;

  function updateCamera() {
    pitch = Math.max(-1.46, Math.min(1.48, pitch));
    dist = Math.max(baseDist * 0.42, Math.min(baseDist * 2.6, dist));
    const cp = Math.cos(pitch);
    // yaw=0 places camera at -Z looking straight at anterior head;
    // pitch -> +1.4 places camera directly above dorsal carapace (head at top when yaw=Math.PI or shifted!)
    camera.position.set(
      orbitTarget.x + Math.sin(yaw) * cp * dist,
      orbitTarget.y + Math.sin(pitch) * dist,
      orbitTarget.z - Math.cos(yaw) * cp * dist
    );
    camera.lookAt(orbitTarget);
  }

  function emitState() {
    if (!onStateChange) return;
    const labels = [
      ['伸展态', 'Outstretched', '卷曲防御', 'Enroll Defense'],
      ['半卷警戒', 'Half-Curled', '完全卷曲', 'Full Ball'],
      [
        enrollMode === 'arch' ? '刺棘拱卫' : '球形防御',
        enrollMode === 'arch' ? 'Spiny Guard' : 'Enrolled Ball',
        '舒展复位',
        'Unroll',
      ],
    ][enrollStage];
    onStateChange({
      mode: 'enroll',
      count: enrollStage,
      labelZh: labels[0],
      labelEn: labels[1],
      actionZh: labels[2],
      actionEn: labels[3],
      canReset: enrollStage > 0,
      hintZh: '点击切换卷曲防御 · 拖拽 360° 旋转 · 滚轮缩放',
      hintEn: 'Click to enroll · Drag to orbit 360° · Scroll zoom',
    });
  }

  function applyEnrollment(amount) {
    if (!loadedModel) return;
    const maxTotalCurl = enrollMode === 'arch' ? 1.98 : 2.92;
    const nLinks = thoraxObjs.length + 1;
    const perSeg = (maxTotalCurl * amount) / Math.max(1, nLinks);

    // Slight gentle cephalon tilt forward/down so head & tail lock cleanly in a defensive sphere
    if (cephalonObj) {
      cephalonObj.rotation.x = baseCephalonRotX - amount * (enrollMode === 'arch' ? 0.14 : 0.24);
    }
    thoraxObjs.forEach((seg, idx) => {
      // Slightly stronger curl toward mid-thorax mimics true trilobite articulating facets
      const w = 0.85 + 0.30 * Math.sin(((idx + 0.5) / Math.max(1, thoraxObjs.length)) * Math.PI);
      seg.rotation.x = baseThoraxRotX[idx] + perSeg * w;
    });
    if (pygidiumObj) {
      pygidiumObj.rotation.x = basePygRotX + perSeg * (enrollMode === 'arch' ? 0.72 : 1.08);
    }
    // Lift model slightly when enrolled so coiled body stays centered visually above calibration ring
    loadedModel.position.y = baseModelY + amount * (enrollMode === 'arch' ? 0.16 : 0.26);
    baseRing.material.opacity = 0.22 * (1.0 - 0.55 * amount);

    if (ventralObj) {
      // Soft appendages retract slightly when enrolling
      ventralObj.scale.set(1.0 - 0.08 * amount, 1.0 - 0.45 * amount, 1.0 - 0.12 * amount);
    }
  }

  function applyAnatomyHighlight(active) {
    anatomyActive = active;
    container.dataset.glbAnatomy = active ? '1' : '0';
    origMaterials.forEach((origMat, mesh) => {
      if (!active) {
        mesh.material = origMat;
        return;
      }
      if (!anatomyMaterials.has(mesh)) {
        const tag = mesh.userData.tagmata || 'thorax';
        const tint = TAGMATA_COLORS[tag] || TAGMATA_COLORS.thorax;
        const cloned = origMat.clone();
        if (cloned.color) cloned.color.lerp(tint, 0.62);
        if (cloned.emissive) {
          cloned.emissive.copy(tint);
          cloned.emissiveIntensity = tag === 'eyes' ? 0.55 : 0.26;
        }
        if (typeof cloned.roughness === 'number') cloned.roughness = Math.max(0.28, cloned.roughness * 0.88);
        anatomyMaterials.set(mesh, cloned);
      }
      mesh.material = anatomyMaterials.get(mesh);
    });
  }

  function setVentralVisible(show) {
    ventralVisible = !!show;
    container.dataset.glbVentral = ventralVisible ? '1' : '0';
    if (ventralObj) {
      ventralObj.visible = ventralVisible;
      ventralObj.traverse((child) => {
        if (child.isMesh && child.material) {
          child.material.transparent = true;
          child.material.opacity = ventralVisible ? 0.96 : 0.0;
        }
      });
    }
    if (ventralVisible) {
      // Smoothly swing camera to 3/4 ventral-oblique angle so user immediately sees appendages
      spinning = false;
      targetYaw = 0.62;
      targetPitch = -0.82;
      targetDist = baseDist * 1.04;
      smoothCam = true;
    } else if (pitch < -0.25) {
      targetYaw = 0.56;
      targetPitch = 0.68;
      targetDist = baseDist;
      smoothCam = true;
    }
  }

  function setupLoadedGltf(gltf) {
    if (disposed) return;
    loadedModel = gltf.scene;
    pivotGroup.add(loadedModel);

    // Traverse named articulated hierarchy exported with export_apply=False
    loadedModel.traverse((node) => {
      if (node.name === 'Cephalon') cephalonObj = node;
      else if (/^Thorax_\d+$/.test(node.name)) thoraxObjs.push(node);
      else if (node.name === 'Pygidium') pygidiumObj = node;
      else if (node.name === 'Ventral_Appendages') ventralObj = node;
    });

    thoraxObjs.sort((a, b) => a.name.localeCompare(b.name));

    // Tag meshes for X-ray anatomy highlight
    const tagSubtree = (rootNode, tag) => {
      if (!rootNode) return;
      rootNode.traverse((m) => {
        if (m.isMesh && m.material) {
          if (m.name === 'Eyes' || rootNode.name === 'Eyes') {
            m.userData.tagmata = 'eyes';
          } else if (!m.userData.tagmata) {
            m.userData.tagmata = tag;
          }
          // Ensure crisp double-sided rendering under oblique ventral angles if needed
          m.material.side = THREE.FrontSide;
          if (!origMaterials.has(m)) {
            origMaterials.set(m, m.material);
          }
        }
      });
    };
    tagSubtree(cephalonObj, 'cephalon');
    thoraxObjs.forEach((s) => tagSubtree(s, 'thorax'));
    tagSubtree(pygidiumObj, 'pygidium');

    if (ventralObj) {
      ventralObj.visible = false;
      ventralObj.traverse((m) => {
        if (m.isMesh && m.material) {
          m.material = m.material.clone();
          m.material.transparent = true;
          m.material.opacity = 0;
        }
      });
    }

    // Store rest poses before enrollment transforms
    baseCephalonRotX = cephalonObj ? cephalonObj.rotation.x : 0;
    baseThoraxRotX = thoraxObjs.map((s) => s.rotation.x);
    basePygRotX = pygidiumObj ? pygidiumObj.rotation.x : 0;

    // Fit cleanly inside viewport using dorsal bounding box (ignoring hidden ventral appendages)
    loadedModel.updateMatrixWorld(true);
    const box = new THREE.Box3();
    loadedModel.traverse((m) => {
      if (m.isMesh && m !== ventralObj && m.parent !== ventralObj) {
        box.expandByObject(m);
      }
    });
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);

    const maxDim = Math.max(size.x, size.y, size.z, 0.5);
    const scale = 1.32 / maxDim;
    loadedModel.scale.setScalar(scale);
    loadedModel.position.set(-center.x * scale, -center.y * scale + 0.02, -center.z * scale);
    baseModelY = loadedModel.position.y;
    baseRing.position.y = Math.min(-0.14, -(size.y * scale) * 0.65 - 0.08);
    baseDist = 2.08;
    if (!initialView) {
      dist = baseDist;
      targetDist = baseDist;
    }

    glbReady = true;
    container.dataset.glbReady = '1';
    updateCamera();
    canvasHost.style.opacity = '1';
    posterWrap.style.opacity = '0';
    setTimeout(() => {
      if (!disposed) posterWrap.style.display = 'none';
    }, 360);
    if (anatomyActive) applyAnatomyHighlight(true);
    if (ventralVisible) setVentralVisible(true);
    emitState();
  }

  // Load GLB from LRU byte cache or network
  const loader = new GLTFLoader();
  prefetchTrilobiteGlb(glbUrl).then((buf) => {
    if (disposed) return;
    if (!buf) {
      posterBadge.textContent = '3D 模型加载失败，已显示高清背面图鉴';
      return;
    }
    loader.parse(
      buf.slice(0),
      '',
      (gltf) => setupLoadedGltf(gltf),
      (err) => {
        console.error('GLTFLoader parse failed:', glbUrl, err);
        if (!disposed) posterBadge.textContent = '3D 模型解析失败，已显示背面图鉴';
      }
    );
  });

  // Pointer orbit & short-click enrollment interaction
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
    yaw += dx * 0.0095;
    pitch += dy * 0.0085;
    targetYaw = yaw;
    targetPitch = pitch;
    updateCamera();
  };
  const onPointerUp = (e) => {
    if (!dragging) return;
    dragging = false;
    renderer.domElement.releasePointerCapture?.(e.pointerId);
    if (!moved && glbReady) {
      // Short click steps enrollment defense!
      enrollStage = (enrollStage + 1) % 3;
      enrollTarget = enrollStage === 0 ? 0 : enrollStage === 1 ? 0.52 : 1.0;
      container.dataset.glbEnroll = String(enrollStage);
      emitState();
    }
  };
  const onWheel = (e) => {
    e.preventDefault();
    smoothCam = false;
    dist *= e.deltaY > 0 ? 1.11 : 0.90;
    targetDist = dist;
    updateCamera();
  };
  const onDblClick = () => {
    yaw = 0.56;
    pitch = 0.72;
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

  function animate(now) {
    if (disposed) return;
    rafId = requestAnimationFrame(animate);
    const dt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
    lastTs = now;
    animTime += dt;

    if (spinning && !dragging && !smoothCam) {
      yaw += dt * 0.28;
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

    if (glbReady) {
      const diff = enrollTarget - enrollCurrent;
      if (Math.abs(diff) > 0.001) {
        enrollCurrent += diff * (1.0 - Math.exp(-dt * 7.5));
        applyEnrollment(enrollCurrent);
      } else if (enrollCurrent !== enrollTarget) {
        enrollCurrent = enrollTarget;
        applyEnrollment(enrollCurrent);
      }
      // Subtle living micro-breathing / gill wave when ventral appendages are visible
      if (ventralObj && ventralVisible) {
        ventralObj.position.y = Math.sin(animTime * 4.2) * 0.006;
        ventralObj.rotation.z = Math.sin(animTime * 2.8) * 0.015;
      }
    }

    updateCamera();
    renderer.render(scene, camera);
  }
  updateCamera();
  emitState();
  rafId = requestAnimationFrame(animate);

  return {
    getView() {
      return { yaw, pitch, dist };
    },
    setAutoSpin(v) {
      spinning = !!v;
    },
    zoomBy(factor) {
      smoothCam = false;
      dist = dist / Math.max(0.3, factor);
      targetDist = dist;
      updateCamera();
    },
    resetView() {
      targetYaw = 0.56;
      targetPitch = 0.72;
      targetDist = baseDist;
      smoothCam = true;
    },
    setPresetView(name) {
      spinning = false;
      if (name === 'front') {
        // Dorsal plate view (head upward)
        targetYaw = Math.PI;
        targetPitch = 1.44;
        targetDist = baseDist * 1.02;
      } else if (name === 'side') {
        targetYaw = Math.PI * 0.5;
        targetPitch = 0.14;
        targetDist = baseDist * 0.96;
      } else if (name === 'top') {
        // Close-up cephalon & eye turrets
        targetYaw = 0.34;
        targetPitch = 0.38;
        targetDist = baseDist * 0.68;
      } else if (name === 'bottom') {
        // Ventral view (reveal appendages cleanly if desired)
        targetYaw = Math.PI - 0.18;
        targetPitch = -1.28;
        targetDist = baseDist * 1.02;
      }
      smoothCam = true;
    },
    triggerInteract() {
      if (!glbReady) return;
      enrollStage = (enrollStage + 1) % 3;
      enrollTarget = enrollStage === 0 ? 0 : enrollStage === 1 ? 0.52 : 1.0;
      container.dataset.glbEnroll = String(enrollStage);
      emitState();
    },
    resetInteraction() {
      enrollStage = 0;
      enrollTarget = 0;
      container.dataset.glbEnroll = '0';
      emitState();
    },
    toggleAnatomy() {
      applyAnatomyHighlight(!anatomyActive);
      return { active: anatomyActive };
    },
    toggleVentral() {
      setVentralVisible(!ventralVisible);
      return { active: ventralVisible };
    },
    cycleLighting() {
      const m = applyLighting(lightIdx + 1);
      return { mode: m.id, labelZh: m.labelZh, labelEn: m.labelEn };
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
      anatomyMaterials.forEach((mat) => mat.dispose());
      anatomyMaterials.clear();
      if (loadedModel) {
        loadedModel.traverse((obj) => {
          if (obj.geometry) obj.geometry.dispose();
          if (obj.material) {
            const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
            mats.forEach((m) => {
              ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'emissiveMap'].forEach((k) => {
                m[k]?.dispose?.();
              });
              m.dispose?.();
            });
          }
        });
      }
      ringGeo.dispose();
      ringMat.dispose();
      envRT.dispose();
      renderer.dispose();
      renderer.forceContextLoss?.();
      container.innerHTML = '';
    },
  };
}
