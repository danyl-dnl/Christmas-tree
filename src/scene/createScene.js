import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { createRoomEnvMap } from './textures';
import { buildRoom } from './buildRoom';
import { buildTree } from './buildTree';
import { buildOrnamentMesh, buildTopperMesh } from './buildOrnaments';
import { buildGarlandMesh } from './buildGarlands';
import {
  findNearestAnchor,
  generateCuratedDecorations,
  makeOrnamentId,
} from './autoDecorate3d';
import { LIGHT_PALETTES } from './catalog3d';

const QUALITY_PRESETS = {
  high: {
    id: 'high',
    label: 'High',
    dprCap: 2,
    samples: 4,
    shadowSize: 2048,
    densityScale: 1.0,
    castLeafShadows: true,
  },
  balanced: {
    id: 'balanced',
    label: 'Balanced',
    dprCap: 1.5,
    samples: 0,
    shadowSize: 1024,
    densityScale: 0.78,
    castLeafShadows: true,
  },
  eco: {
    id: 'eco',
    label: 'Eco',
    dprCap: 1.0,
    samples: 0,
    shadowSize: 1024,
    densityScale: 0.56,
    castLeafShadows: false,
  },
};

function detectQualityTier(renderer) {
  if (typeof window === 'undefined') return 'high';
  const cores = navigator.hardwareConcurrency || 8;
  const mem = navigator.deviceMemory || 8;
  const isTouchDevice = window.matchMedia?.('(pointer: coarse)').matches || false;
  const isSmallScreen = window.innerWidth < 768;

  // Detect software/fallback WebGL renderers
  let isSoftware = false;
  try {
    const gl = renderer.getContext();
    const dbg = gl.getExtension('WEBGL_debug_renderer_info');
    if (dbg) {
      const name = String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) || '');
      isSoftware = /swiftshader|llvmpipe|software|basic render/i.test(name);
    }
  } catch {
    // Ignore restricted WebGL debug extension
  }

  if (isSoftware || cores <= 2 || mem <= 2) return 'eco';
  if (isTouchDevice || isSmallScreen || cores <= 4 || mem <= 4) return 'balanced';
  return 'high';
}

function disposeObject3D(root) {
  const texSet = new Set();
  root.traverse((obj) => {
    if (obj.geometry && !obj.geometry.userData?.shared) {
      obj.geometry.dispose();
    }
    const mats = Array.isArray(obj.material) ? obj.material : obj.material ? [obj.material] : [];
    for (const m of mats) {
      if (m.userData?.shared) continue;
      for (const key of ['map', 'roughnessMap', 'bumpMap', 'normalMap', 'metalnessMap', 'alphaMap']) {
        if (m[key] && !m[key].userData?.shared) texSet.add(m[key]);
      }
      m.dispose();
    }
  });
  texSet.forEach((t) => t.dispose());
}

function clearAndDisposeGroup(group) {
  while (group.children.length > 0) {
    const child = group.children[0];
    disposeObject3D(child);
    group.remove(child);
  }
}

export function createChristmasScene(container, initialOptions = {}, callbacks = {}) {
  const width = Math.max(1, container.clientWidth);
  const height = Math.max(1, container.clientHeight);

  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    powerPreference: 'default',
    preserveDrawingBuffer: true,
  });

  let currentTier =
    initialOptions.qualityTier && QUALITY_PRESETS[initialOptions.qualityTier]
      ? initialOptions.qualityTier
      : detectQualityTier(renderer);
  let quality = QUALITY_PRESETS[currentTier];

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, quality.dprCap));
  renderer.setSize(width, height);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.96;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false; // Re-render shadow map only when scene/motion updates!
  renderer.shadowMap.needsUpdate = true;
  renderer.domElement.style.touchAction = 'none';
  renderer.domElement.setAttribute('role', 'img');
  renderer.domElement.setAttribute(
    'aria-label',
    'Interactive 3D Christmas tree inside a dimly lit living room beside a snowy window. Drag empty space to rotate the tree, or click a branch to hang an ornament.'
  );
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#0c1016');
  scene.environment = createRoomEnvMap(renderer);
  scene.environmentIntensity = 0.56;

  // Approved camera framing inside the living room corner
  const camera = new THREE.PerspectiveCamera(39, width / height, 0.1, 40);
  const lookTarget = new THREE.Vector3(-0.22, 1.32, -0.05);
  let panelOpen = initialOptions.panelOpen ?? true;
  let targetPanelShift = panelOpen && width >= 768 ? 1 : 0;
  let currentPanelShift = targetPanelShift;

  const updateResponsiveCamera = (aspect, shiftOverride = currentPanelShift) => {
    if (aspect >= 1.15) {
      // Exact approved desktop landscape framing when panel is closed;
      // gently shifted left in the viewport when the right side panel is open so tree & gifts are never hidden!
      const s = shiftOverride;
      // Scale shift inversely with viewport width so narrow laptops don't cut off the window
      const cw = container.clientWidth || 1280;
      const ch = container.clientHeight || 800;
      const panelPx = ch <= 500 ? 280 : 340;
      const wFactor = THREE.MathUtils.clamp((panelPx / Math.max(760, cw)) * 3.76, 0.65, 1.25);
      const shortLandscape = ch <= 500 ? 0.55 : 0;
      camera.fov = 39;
      camera.position.set(1.32 + 0.42 * s * wFactor, 1.56, 5.62 + 0.08 * s + shortLandscape);
      lookTarget.set(-0.22 + 0.56 * s * wFactor, 1.54 + shortLandscape * 0.14, -0.05);
    } else {
      // Portrait / narrow tablet & phone framing so the full tree width and topper stay visible
      const narrow = THREE.MathUtils.clamp((1.15 - aspect) / 0.69, 0, 1);
      camera.fov = THREE.MathUtils.lerp(39, 44, narrow);
      camera.position.set(
        THREE.MathUtils.lerp(1.32, 0.55, narrow),
        THREE.MathUtils.lerp(1.56, 1.56, narrow),
        THREE.MathUtils.lerp(4.72, 6.45, narrow)
      );
      lookTarget.set(
        THREE.MathUtils.lerp(-0.22, 0.0, narrow),
        THREE.MathUtils.lerp(1.32, 1.34, narrow),
        -0.05
      );
    }
    camera.aspect = aspect;
    camera.updateProjectionMatrix();
    camera.lookAt(lookTarget);
  };
  updateResponsiveCamera(width / height);

  // HDR EffectComposer so ONLY bulbs with emissive > 1.35 bloom softly
  const renderTarget = new THREE.WebGLRenderTarget(width, height, {
    type: THREE.HalfFloatType,
    samples: quality.samples,
  });
  const composer = new EffectComposer(renderer, renderTarget);
  composer.setPixelRatio(Math.min(window.devicePixelRatio || 1, quality.dprCap));
  composer.setSize(width, height);

  const renderPass = new RenderPass(scene, camera);
  composer.addPass(renderPass);

  const bloomPass = new UnrealBloomPass(
    new THREE.Vector2(width, height),
    0.17,
    0.34,
    1.35
  );
  composer.addPass(bloomPass);

  const outputPass = new OutputPass();
  composer.addPass(outputPass);

  // --- APPROVED ROOM LIGHTING (unchanged from Step 1 Pass 3) ---
  const windowLight = new THREE.SpotLight('#9fc0e8', 11.5, 14, Math.PI * 0.44, 0.98, 1.45);
  windowLight.position.set(-2.0, 2.55, 0.55);
  windowLight.target.position.set(0.2, 0.65, -0.05);
  windowLight.castShadow = true;
  windowLight.shadow.mapSize.set(quality.shadowSize, quality.shadowSize);
  windowLight.shadow.camera.near = 0.6;
  windowLight.shadow.camera.far = 9.5;
  windowLight.shadow.bias = -0.0005;
  windowLight.shadow.normalBias = 0.022;
  windowLight.shadow.radius = 6.5;
  scene.add(windowLight);
  scene.add(windowLight.target);

  const windowBounce = new THREE.PointLight('#8ab0db', 2.8, 8.5, 1.6);
  windowBounce.position.set(-1.62, 1.82, 0.12);
  scene.add(windowBounce);

  const roomMoonFill = new THREE.DirectionalLight('#80a4cc', 0.46);
  roomMoonFill.position.set(-2.2, 2.0, 3.2);
  scene.add(roomMoonFill);

  const hemiLight = new THREE.HemisphereLight('#7890b2', '#2b2016', 0.34);
  scene.add(hemiLight);

  const warmRoomFill = new THREE.PointLight('#FFC98A', 1.75, 8.5, 1.75);
  warmRoomFill.position.set(0.75, 1.38, 1.5);
  scene.add(warmRoomFill);

  const wallWarmBounce = new THREE.PointLight('#ffb970', 1.15, 4.8, 1.95);
  wallWarmBounce.position.set(0.0, 1.32, -0.78);
  scene.add(wallWarmBounce);

  const floorFill = new THREE.DirectionalLight('#c4a987', 0.12);
  floorFill.position.set(2.4, 3.2, 3.8);
  scene.add(floorFill);

  // --- APPROVED ROOM ---
  const room = buildRoom(scene);

  // --- TREE PIVOT (rotates tree, bulbs, garlands, ornaments & topper together!) ---
  const treePivot = new THREE.Group();
  treePivot.name = 'tree-pivot';
  scene.add(treePivot);

  const garlandsGroup = new THREE.Group();
  const ornamentsGroup = new THREE.Group();
  const topperGroup = new THREE.Group();
  const previewGroup = new THREE.Group();
  treePivot.add(garlandsGroup);
  treePivot.add(ornamentsGroup);
  treePivot.add(topperGroup);
  treePivot.add(previewGroup);

  let currentSpecies = initialOptions.species || 'fir';
  let currentSnowDusting = initialOptions.snowDusting ?? false;
  let lightsOn = initialOptions.lightsOn ?? true;
  let lightPaletteId = initialOptions.lightPaletteId || 'warm';
  let lightMode = initialOptions.lightMode || 'twinkle';
  let lightBrightness = initialOptions.lightBrightness ?? 1.0;
  let lightWarmth = initialOptions.lightWarmth ?? 0.78; // 0 = cool ivory, 1 = deep candlelight amber

  let garlandStyle = initialOptions.garlandStyle || 'beads';
  let garlandColor = initialOptions.garlandColor || '#c9a65d';
  let topperType = initialOptions.topperType || 'bethlehem';
  let topperColor = initialOptions.topperColor || '#b79147';

  const markShadowDirty = () => {
    renderer.shadowMap.needsUpdate = true;
  };

  let treeData = buildTree(currentSpecies, {
    snowDusting: currentSnowDusting,
    densityScale: quality.densityScale,
    castLeafShadows: quality.castLeafShadows,
  });
  treePivot.add(treeData.group);

  // Decoration data & 3D mesh instances + pendulum swing physics map
  let decorationData = initialOptions.decorations?.length
    ? initialOptions.decorations
    : generateCuratedDecorations(treeData.branchAnchors, 0.25);

  const ornamentMeshes = new Map(); // id -> { group, swing }
  let selectedId = null;

  // Selection highlight ring hovering delicately around selected ornament
  const selectRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.072, 0.0028, 8, 30),
    new THREE.MeshBasicMaterial({ color: '#e6dcc5', transparent: true, opacity: 0.78 })
  );
  selectRing.visible = false;
  treePivot.add(selectRing);

  // Interaction state
  let activeTool = initialOptions.activeTool || null; // e.g. 'glass-bauble'
  let activeColor = initialOptions.activeColor || '#8d2b32';
  let activeScale = initialOptions.activeScale ?? 1.25;
  let previewMesh = null;
  let hoveredAnchor = null;

  const rebuildTopper = () => {
    clearAndDisposeGroup(topperGroup);
    if (topperType === 'none') {
      markShadowDirty();
      return;
    }
    const m = buildTopperMesh(topperType, topperColor);
    m.scale.setScalar(1.3);
    m.position.copy(treeData.spireTop).add(new THREE.Vector3(0, -0.04, 0));
    topperGroup.add(m);
    markShadowDirty();
  };

  const rebuildGarland = () => {
    clearAndDisposeGroup(garlandsGroup);
    const g = buildGarlandMesh(garlandStyle, garlandColor, treeData);
    garlandsGroup.add(g);
    markShadowDirty();
  };

  const getOrnamentWorldAnchorPos = (anchor) => {
    // Sit hook precisely on outer branch point, pulled outward past the fuller foliage so ornaments never sink in
    const p = anchor.pos.clone();
    p.addScaledVector(anchor.outDir, 0.095);
    p.y -= 0.008;
    return p;
  };

  const rebuildOrnaments = (swayId = null) => {
    clearAndDisposeGroup(ornamentsGroup);
    ornamentMeshes.clear();
    const used = new Set();

    for (const dec of decorationData) {
      const idx = findNearestAnchor(treeData.branchAnchors, dec.tier, dec.angle, dec.distFrac, used);
      used.add(idx);
      const anchor = treeData.branchAnchors[idx];
      const meshGroup = buildOrnamentMesh(dec.type, dec.color, dec.scale, false);
      const hangPos = getOrnamentWorldAnchorPos(anchor);
      meshGroup.position.copy(hangPos);

      // Face velvet bows slightly outward from tree; vary slight natural tilt on everything
      if (dec.type === 'velvet-bow') {
        meshGroup.rotation.y = Math.atan2(anchor.outDir.x, anchor.outDir.z);
      } else {
        meshGroup.rotation.y = dec.yaw ?? 0;
      }
      const restZ = dec.tiltZ ?? 0;
      meshGroup.rotation.z = restZ;
      meshGroup.userData.ornamentId = dec.id;
      ornamentsGroup.add(meshGroup);

      const isNewSwing = swayId === dec.id;
      ornamentMeshes.set(dec.id, {
        group: meshGroup,
        restZ,
        angleX: isNewSwing ? 0.24 : 0,
        angleZ: isNewSwing ? 0.34 : 0,
        velX: 0,
        velZ: isNewSwing ? -1.4 : 0,
      });
    }
    updateSelectionRing();
    markShadowDirty();
  };

  const getSelectedScreenPos = () => {
    if (!selectedId || !ornamentMeshes.has(selectedId)) return null;
    const entry = ornamentMeshes.get(selectedId);
    const rect = renderer.domElement.getBoundingClientRect();
    const wp = new THREE.Vector3();
    entry.group.getWorldPosition(wp);
    wp.y -= 0.04;
    wp.project(camera);
    return {
      x: ((wp.x + 1) / 2) * rect.width,
      y: ((-wp.y + 1) / 2) * rect.height,
    };
  };

  const notifySelect = (id) => {
    const data = id ? decorationData.find((d) => d.id === id) || null : null;
    const pos = id ? getSelectedScreenPos() : null;
    callbacks.onSelect?.(id, pos, data);
  };

  const updateSelectionRing = () => {
    if (!selectedId || !ornamentMeshes.has(selectedId)) {
      selectRing.visible = false;
      return;
    }
    const entry = ornamentMeshes.get(selectedId);
    selectRing.visible = true;
    selectRing.position.copy(entry.group.position).add(new THREE.Vector3(0, -0.08, 0));
  };

  const rebuildPreview = () => {
    clearAndDisposeGroup(previewGroup);
    previewMesh = null;
    if (!activeTool) return;
    previewMesh = buildOrnamentMesh(activeTool, activeColor, activeScale, true);
    previewMesh.visible = false;
    previewGroup.add(previewMesh);
  };

  // --- Bulb Palette, Warmth & Animation ---
  const bulbBaseColors = [];
  const coolTint = new THREE.Color('#e2edf9');
  const warmTint = new THREE.Color('#ffc98a');
  const amberTint = new THREE.Color('#ffaa55');
  const mixedWarmth = new THREE.Color();

  const getWarmthColor = (out) => {
    if (lightWarmth <= 0.78) {
      return out.copy(coolTint).lerp(warmTint, lightWarmth / 0.78);
    }
    return out.copy(warmTint).lerp(amberTint, (lightWarmth - 0.78) / 0.22);
  };

  const syncBulbPalette = () => {
    const pal = LIGHT_PALETTES.find((p) => p.id === lightPaletteId) || LIGHT_PALETTES[0];
    getWarmthColor(mixedWarmth);
    bulbBaseColors.length = 0;
    for (let i = 0; i < treeData.bulbPositions.length; i += 1) {
      const c = new THREE.Color(pal.colors[i % pal.colors.length]);
      if (lightPaletteId === 'warm') {
        c.lerp(mixedWarmth, 0.85);
      } else if (lightPaletteId === 'moonlight') {
        c.lerp(mixedWarmth, 0.28);
      }
      bulbBaseColors.push(c);
      treeData.bulbInst.setColorAt(i, c);
    }
    if (treeData.bulbInst.instanceColor) treeData.bulbInst.instanceColor.needsUpdate = true;

    warmRoomFill.color.copy(mixedWarmth);
    wallWarmBounce.color.copy(mixedWarmth).lerp(new THREE.Color('#ff9d52'), 0.14);
    treeData.interiorLights.forEach((l) => l.color.copy(mixedWarmth));
  };

  // Build initial ornaments, garland, topper, palette
  rebuildTopper();
  rebuildGarland();
  rebuildOrnaments();
  syncBulbPalette();

  // --- Lighting state ---
  let lightFactor = lightsOn ? 1 : 0;
  const applyLighting = (f) => {
    const t = Math.max(0, Math.min(1, f)) * lightBrightness;
    treeData.interiorLights.forEach((pl) => {
      pl.intensity = pl.userData.baseIntensity * t;
    });
    treeData.bulbMat.emissiveIntensity = THREE.MathUtils.lerp(0.0, 2.35, t);
    treeData.bulbMat.color.set(t > 0.08 ? '#ffe8cc' : '#323832');

    warmRoomFill.intensity = 1.75 * t;
    wallWarmBounce.intensity = 1.15 * t;
    floorFill.intensity = THREE.MathUtils.lerp(0.04, 0.15, t);
    hemiLight.intensity = THREE.MathUtils.lerp(0.46, 0.34, t);
    hemiLight.groundColor.set(t > 0.45 ? '#3b2819' : '#1b222e');

    windowLight.intensity = THREE.MathUtils.lerp(18.5, 9.5, t);
    windowBounce.intensity = THREE.MathUtils.lerp(4.6, 2.1, t);
    roomMoonFill.intensity = THREE.MathUtils.lerp(0.72, 0.14, t);

    renderer.toneMappingExposure = THREE.MathUtils.lerp(1.04, 0.96, t);
    scene.environmentIntensity = THREE.MathUtils.lerp(0.5, 0.56, t);
    bloomPass.strength = THREE.MathUtils.lerp(0.0, 0.17, t);
  };
  applyLighting(lightFactor);

  // --- Pointer Picking: Branch Anchor Snapping, Drag Ornament, Rotate Tree ---
  const raycaster = new THREE.Raycaster();
  const pointerNdc = new THREE.Vector2();
  const tempVec = new THREE.Vector3();
  const tempToCam = new THREE.Vector3();
  const tempWorldOut = new THREE.Vector3();

  let isRotatingTree = false;
  let draggingOrnamentId = null;
  let pointerDownX = 0;
  let pointerDownY = 0;
  let lastPointerX = 0;
  let didMove = false;
  let targetRotationY = -0.18;
  treePivot.rotation.y = targetRotationY;

  const updatePointerNdc = (e) => {
    const rect = renderer.domElement.getBoundingClientRect();
    pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
  };

  // Screen-space snap to closest front-facing REAL branch anchor (zero allocations per check!)
  const findBestBranchAnchorAtPointer = () => {
    const rect = renderer.domElement.getBoundingClientRect();
    const px = ((pointerNdc.x + 1) / 2) * rect.width;
    const py = ((-pointerNdc.y + 1) / 2) * rect.height;
    let best = null;
    let bestDist = window.matchMedia?.('(pointer: coarse)').matches ? 58 : 48; // slightly wider snap target on touch!

    for (const a of treeData.branchAnchors) {
      if (a.distFrac < 0.55) continue;
      tempVec.copy(a.pos).applyMatrix4(treePivot.matrixWorld);
      // Only snap to front-facing side relative to camera
      tempToCam.subVectors(tempVec, camera.position).normalize();
      tempWorldOut.copy(a.outDir).applyQuaternion(treePivot.quaternion);
      if (tempWorldOut.dot(tempToCam) > 0.25) continue;

      tempVec.project(camera);
      const sx = ((tempVec.x + 1) / 2) * rect.width;
      const sy = ((-tempVec.y + 1) / 2) * rect.height;
      const d = Math.hypot(sx - px, sy - py);
      if (d < bestDist) {
        bestDist = d;
        best = a;
      }
    }
    return best;
  };

  const pickPlacedOrnament = () => {
    raycaster.setFromCamera(pointerNdc, camera);
    const hits = raycaster.intersectObjects(ornamentsGroup.children, true);
    if (hits.length > 0) {
      let cur = hits[0].object;
      while (cur && !cur.userData?.ornamentId) cur = cur.parent;
      return cur?.userData?.ornamentId || null;
    }
    return null;
  };

  const onPointerDown = (e) => {
    if (e.button === 2) return; // handled by contextmenu
    updatePointerNdc(e);
    pointerDownX = lastPointerX = e.clientX;
    pointerDownY = e.clientY;
    didMove = false;

    const hitId = pickPlacedOrnament();
    if (hitId) {
      draggingOrnamentId = hitId;
      selectedId = hitId;
      updateSelectionRing();
      notifySelect(hitId);
      return;
    }
    isRotatingTree = true;
  };

  const onPointerMove = (e) => {
    updatePointerNdc(e);
    const moveDist = Math.hypot(e.clientX - pointerDownX, e.clientY - pointerDownY);
    if (moveDist > 4) didMove = true;

    if (draggingOrnamentId) {
      const snap = findBestBranchAnchorAtPointer();
      if (snap) {
        const dec = decorationData.find((d) => d.id === draggingOrnamentId);
        if (dec) {
          dec.tier = snap.tier;
          dec.angle = Math.atan2(snap.pos.z, snap.pos.x);
          dec.distFrac = snap.distFrac;
          const entry = ornamentMeshes.get(draggingOrnamentId);
          if (entry) {
            entry.group.position.copy(getOrnamentWorldAnchorPos(snap));
            entry.velZ = 0.7;
          }
          updateSelectionRing();
          notifySelect(draggingOrnamentId);
        }
      }
      return;
    }

    if (isRotatingTree) {
      const dx = e.clientX - lastPointerX;
      lastPointerX = e.clientX;
      targetRotationY += dx * 0.0065;
      return;
    }

    // Hover branch-snapping ghost preview
    if (activeTool && previewMesh) {
      const snap = findBestBranchAnchorAtPointer();
      hoveredAnchor = snap;
      if (snap) {
        previewMesh.visible = true;
        previewMesh.position.copy(getOrnamentWorldAnchorPos(snap));
        if (activeTool === 'velvet-bow') {
          previewMesh.rotation.y = Math.atan2(snap.outDir.x, snap.outDir.z);
        }
        renderer.domElement.style.cursor = 'pointer';
      } else {
        previewMesh.visible = false;
        renderer.domElement.style.cursor = 'grab';
      }
    } else {
      const hitId = pickPlacedOrnament();
      renderer.domElement.style.cursor = hitId ? 'grab' : 'default';
    }
  };

  const onPointerUp = (e) => {
    if (draggingOrnamentId) {
      if (didMove) {
        callbacks.onDecorationsChange?.(decorationData.map((d) => ({ ...d })));
      }
      draggingOrnamentId = null;
      return;
    }

    if (isRotatingTree && !didMove) {
      // It was a clean click or touch tap!
      if (e && typeof e.clientX === 'number') updatePointerNdc(e);
      const targetAnchor = activeTool ? hoveredAnchor || findBestBranchAnchorAtPointer() : null;
      if (activeTool && targetAnchor) {
        const newDec = {
          id: makeOrnamentId(),
          type: activeTool,
          color: activeColor,
          scale: activeScale,
          tier: targetAnchor.tier,
          angle: Math.atan2(targetAnchor.pos.z, targetAnchor.pos.x),
          distFrac: targetAnchor.distFrac,
          tiltZ: (Math.random() - 0.5) * 0.14,
          yaw: Math.random() * Math.PI * 2,
        };
        decorationData = [...decorationData, newDec];
        selectedId = newDec.id;
        rebuildOrnaments(newDec.id);
        callbacks.onPlaceSound?.();
        callbacks.onDecorationsChange?.(decorationData.map((d) => ({ ...d })));
        notifySelect(selectedId);
      } else {
        selectedId = null;
        updateSelectionRing();
        notifySelect(null);
      }
    }
    isRotatingTree = false;
  };

  const onContextMenu = (e) => {
    updatePointerNdc(e);
    const hitId = pickPlacedOrnament();
    if (hitId) {
      e.preventDefault();
      decorationData = decorationData.filter((d) => d.id !== hitId);
      if (selectedId === hitId) selectedId = null;
      rebuildOrnaments();
      callbacks.onDeleteSound?.();
      callbacks.onDecorationsChange?.(decorationData.map((d) => ({ ...d })));
      notifySelect(selectedId);
    }
  };

  const onContextLost = (e) => {
    e.preventDefault();
    cancelAnimationFrame(rafId);
    rafId = 0;
    callbacks.onContextLost?.();
  };
  const onContextRestored = () => {
    markShadowDirty();
    callbacks.onContextRestored?.();
    if (!document.hidden && !disposed) {
      lastTime = performance.now();
      rafId = requestAnimationFrame(renderFrame);
    }
  };

  renderer.domElement.addEventListener('pointerdown', onPointerDown);
  renderer.domElement.addEventListener('contextmenu', onContextMenu);
  renderer.domElement.addEventListener('webglcontextlost', onContextLost);
  renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);
  window.addEventListener('pointermove', onPointerMove);
  window.addEventListener('pointerup', onPointerUp);

  const onResize = () => {
    const w = Math.max(1, container.clientWidth);
    const h = Math.max(1, container.clientHeight);
    targetPanelShift = panelOpen && w >= 768 ? 1 : 0;
    currentPanelShift = targetPanelShift;
    updateResponsiveCamera(w / h, currentPanelShift);
    const dpr = Math.min(window.devicePixelRatio || 1, quality.dprCap);
    renderer.setPixelRatio(dpr);
    renderer.setSize(w, h);
    composer.setPixelRatio(dpr);
    composer.setSize(w, h);
    bloomPass.resolution.set(w, h);
    if (selectedId) notifySelect(selectedId);
  };
  window.addEventListener('resize', onResize);
  const resizeObserver =
    typeof ResizeObserver !== 'undefined' ? new ResizeObserver(onResize) : null;
  resizeObserver?.observe(container);

  const motionQuery =
    typeof window !== 'undefined' && window.matchMedia
      ? window.matchMedia('(prefers-reduced-motion: reduce)')
      : null;
  let prefersReducedMotion = Boolean(motionQuery?.matches);
  const onMotionChange = (e) => {
    prefersReducedMotion = e.matches;
    if (prefersReducedMotion) syncBulbPalette();
  };
  motionQuery?.addEventListener?.('change', onMotionChange);

  // Main render loop (pauses cleanly when tab is hidden!)
  let disposed = false;
  let didNotifyReady = false;
  let rafId = 0;
  let lastTime = performance.now();
  let lastBulbUpdate = 0;
  let elapsed = 0;
  const tempColor = new THREE.Color();

  const onVisibilityChange = () => {
    if (document.hidden) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    } else if (!disposed && !rafId) {
      lastTime = performance.now();
      rafId = requestAnimationFrame(renderFrame);
    }
  };
  document.addEventListener('visibilitychange', onVisibilityChange);

  const renderFrame = (now) => {
    if (disposed || document.hidden) {
      rafId = 0;
      return;
    }
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;
    elapsed += dt;

    // Smooth light switch fade
    const targetF = lightsOn ? 1 : 0;
    if (Math.abs(lightFactor - targetF) > 0.001) {
      lightFactor += (targetF - lightFactor) * Math.min(1, dt * 6.5);
      applyLighting(lightFactor);
      markShadowDirty();
    }

    // Gentle bulb animation modes (throttled to ~30 Hz for lower GPU upload cost!)
    if (lightFactor > 0.05 && !prefersReducedMotion) {
      treeData.interiorLights.forEach((pl, i) => {
        const flicker = 1 + Math.sin(elapsed * 1.4 + i * 2.1) * 0.04;
        pl.intensity = pl.userData.baseIntensity * lightFactor * lightBrightness * flicker;
      });
      if (lightMode !== 'steady' && now - lastBulbUpdate >= 33) {
        lastBulbUpdate = now;
        for (let i = 0; i < bulbBaseColors.length; i += 1) {
          let m = 1;
          if (lightMode === 'twinkle') {
            m = 0.62 + 0.38 * (0.5 + 0.5 * Math.sin(elapsed * 2.1 + i * 1.7));
          } else if (lightMode === 'wave') {
            m = 0.55 + 0.45 * (0.5 + 0.5 * Math.sin(elapsed * 1.8 - i * 0.18));
          } else if (lightMode === 'chase') {
            const phase = Math.floor(elapsed * 3.5 + i) % 4;
            m = phase === 0 ? 1.15 : 0.48;
          }
          tempColor.copy(bulbBaseColors[i]).multiplyScalar(m);
          treeData.bulbInst.setColorAt(i, tempColor);
        }
        if (treeData.bulbInst.instanceColor) treeData.bulbInst.instanceColor.needsUpdate = true;
      }
    }

    // Damped pendulum swing physics on ornaments
    let anyMoving = false;
    if (!prefersReducedMotion) {
      const k = 28; // spring stiffness
      const damping = 3.4;
      for (const entry of ornamentMeshes.values()) {
        if (
          Math.abs(entry.angleX) > 0.001 ||
          Math.abs(entry.angleZ) > 0.001 ||
          Math.abs(entry.velX) > 0.001 ||
          Math.abs(entry.velZ) > 0.001
        ) {
          anyMoving = true;
          entry.velX += (-k * entry.angleX - damping * entry.velX) * dt;
          entry.velZ += (-k * entry.angleZ - damping * entry.velZ) * dt;
          entry.angleX += entry.velX * dt;
          entry.angleZ += entry.velZ * dt;
          entry.group.rotation.x = entry.angleX;
          entry.group.rotation.z = entry.restZ + entry.angleZ;
        }
      }
    }

    // Smooth right-panel camera shift on desktop so tree & gifts stay centered in the open canvas
    const shiftDelta = targetPanelShift - currentPanelShift;
    if (Math.abs(shiftDelta) > 0.002) {
      currentPanelShift += shiftDelta * Math.min(1, dt * 8);
      updateResponsiveCamera(
        Math.max(1, container.clientWidth) / Math.max(1, container.clientHeight),
        currentPanelShift
      );
      anyMoving = true;
    }

    // Smooth tree rotation
    const rotDelta = targetRotationY - treePivot.rotation.y;
    if (Math.abs(rotDelta) > 0.0004) {
      treePivot.rotation.y += rotDelta * Math.min(1, dt * 7);
      anyMoving = true;
    }

    if (anyMoving) {
      markShadowDirty();
      if (selectedId) notifySelect(selectedId);
    }

    // Keep selection ring facing camera
    if (selectRing.visible) {
      selectRing.lookAt(camera.position);
    }

    // Falling snow outside window only
    if (!prefersReducedMotion) {
      room.updateSnow(dt, elapsed);
    }

    composer.render();
    if (!didNotifyReady) {
      didNotifyReady = true;
      callbacks.onReady?.();
    }
    rafId = requestAnimationFrame(renderFrame);
  };
  rafId = requestAnimationFrame(renderFrame);

  // --- Rebuild helper for species/quality changes ---
  const rebuildTree = () => {
    treePivot.remove(treeData.group);
    disposeObject3D(treeData.group);
    treeData = buildTree(currentSpecies, {
      snowDusting: currentSnowDusting,
      densityScale: quality.densityScale,
      castLeafShadows: quality.castLeafShadows,
    });
    treePivot.add(treeData.group);
    // Re-anchor ALL ornaments, garland, topper & bulbs onto the real branches!
    rebuildTopper();
    rebuildGarland();
    rebuildOrnaments();
    syncBulbPalette();
    applyLighting(lightFactor);
    markShadowDirty();
  };

  // --- Public Controller API ---
  const api = {
    setSpecies: (species, snowDusting = currentSnowDusting) => {
      if (species === currentSpecies && snowDusting === currentSnowDusting) return;
      currentSpecies = species;
      currentSnowDusting = snowDusting;
      rebuildTree();
    },
    setQualityTier: (tier) => {
      if (!QUALITY_PRESETS[tier] || tier === currentTier) return currentTier;
      currentTier = tier;
      quality = QUALITY_PRESETS[tier];
      windowLight.shadow.map?.dispose();
      windowLight.shadow.map = null;
      windowLight.shadow.mapSize.set(quality.shadowSize, quality.shadowSize);
      onResize();
      rebuildTree();
      return currentTier;
    },
    rotateBy: (deltaRad) => {
      targetRotationY += deltaRad;
    },
    setLightsOn: (on) => {
      lightsOn = !!on;
    },
    setLightPalette: (palId) => {
      lightPaletteId = palId;
      syncBulbPalette();
    },
    setLightMode: (mode) => {
      lightMode = mode;
      if (mode === 'steady') syncBulbPalette();
    },
    setLightBrightness: (val) => {
      lightBrightness = val;
      applyLighting(lightFactor);
    },
    setLightWarmth: (val) => {
      lightWarmth = THREE.MathUtils.clamp(val, 0, 1);
      syncBulbPalette();
    },
    setPanelOpen: (open, immediate = false) => {
      panelOpen = Boolean(open);
      const w = Math.max(1, container.clientWidth);
      targetPanelShift = panelOpen && w >= 768 ? 1 : 0;
      if (immediate) {
        currentPanelShift = targetPanelShift;
        updateResponsiveCamera(w / Math.max(1, container.clientHeight), currentPanelShift);
        if (selectedId) notifySelect(selectedId);
        composer.render();
      }
    },
    clearSelection: () => {
      selectedId = null;
      updateSelectionRing();
      notifySelect(null);
    },
    setTopper: (type, color = topperColor) => {
      topperType = type;
      topperColor = color;
      rebuildTopper();
    },
    setGarland: (style, color = garlandColor) => {
      garlandStyle = style;
      garlandColor = color;
      rebuildGarland();
    },
    setTool: (toolId, color = activeColor, scale = activeScale) => {
      activeTool = toolId;
      activeColor = color;
      activeScale = scale;
      hoveredAnchor = null;
      rebuildPreview();
      if (!toolId) renderer.domElement.style.cursor = 'default';
    },
    setDecorations: (nextList, swingId = null) => {
      decorationData = nextList.map((d) => ({ ...d }));
      if (selectedId && !decorationData.some((d) => d.id === selectedId)) {
        selectedId = null;
      }
      rebuildOrnaments(swingId);
      updateSelectionRing();
    },
    getDecorations: () => decorationData.map((d) => ({ ...d })),
    updateSelectedOrnament: (patch) => {
      if (!selectedId) return null;
      decorationData = decorationData.map((d) =>
        d.id === selectedId ? { ...d, ...patch } : d
      );
      rebuildOrnaments();
      notifySelect(selectedId);
      return decorationData.map((d) => ({ ...d }));
    },
    deleteSelectedOrnament: () => {
      if (!selectedId) return null;
      decorationData = decorationData.filter((d) => d.id !== selectedId);
      selectedId = null;
      rebuildOrnaments();
      notifySelect(null);
      return decorationData.map((d) => ({ ...d }));
    },
    decorateForMe: () => {
      const fresh = generateCuratedDecorations(treeData.branchAnchors, Math.random() * 6);
      decorationData = fresh;
      const garlands = ['beads', 'ribbon', 'tinsel'];
      garlandStyle = garlands[Math.floor(Math.random() * garlands.length)];
      garlandColor = garlandStyle === 'ribbon' ? '#6E1F25' : garlandStyle === 'beads' ? '#c9a65d' : '#ccd2d8';
      const toppers = ['bethlehem', 'star', 'angel', 'snowflake'];
      topperType = toppers[Math.floor(Math.random() * toppers.length)];
      topperColor = topperType === 'snowflake' ? '#d7e2ec' : '#b79147';
      lightsOn = true;
      selectedId = null;
      rebuildTopper();
      rebuildGarland();
      rebuildOrnaments();
      syncBulbPalette();
      return {
        decorations: fresh,
        garlandStyle,
        garlandColor,
        topperType,
        topperColor,
      };
    },
    clearDecorations: () => {
      const prev = decorationData.map((d) => ({ ...d }));
      decorationData = [];
      selectedId = null;
      rebuildOrnaments();
      notifySelect(null);
      return prev;
    },
    setWallColor: (hex) => room.setWallColor(hex),
    setShowGifts: (show) => {
      room.setShowGifts(show);
      markShadowDirty();
    },
    setSnowAmount: (amount) => room.setSnowOpacity(amount),
    getStats: () => ({
      species: currentSpecies,
      qualityTier: currentTier,
      needleCount: treeData.needleCount,
      bulbCount: treeData.bulbPositions.length,
      ornamentCount: decorationData.length,
      lightsOn,
    }),
    capturePhoto: () => {
      selectRing.visible = false;
      composer.render();
      const url = renderer.domElement.toDataURL('image/png');
      updateSelectionRing();
      return url;
    },
    dispose: () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      motionQuery?.removeEventListener?.('change', onMotionChange);
      window.removeEventListener('resize', onResize);
      resizeObserver?.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('contextmenu', onContextMenu);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);

      clearAndDisposeGroup(topperGroup);
      clearAndDisposeGroup(garlandsGroup);
      clearAndDisposeGroup(ornamentsGroup);
      clearAndDisposeGroup(previewGroup);
      disposeObject3D(treeData.group);
      disposeObject3D(selectRing);
      room.dispose?.();
      scene.environment?.dispose?.();
      windowLight.shadow.map?.dispose();
      bloomPass.dispose?.();
      composer.dispose?.();
      renderTarget.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    },
  };

  return api;
}
