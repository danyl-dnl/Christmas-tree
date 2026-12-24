import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { createRoomEnvMap } from './textures';
import { buildRoom } from './buildRoom';
import { buildTree } from './buildTree';

export function createChristmasScene(container, initialOptions = {}) {
  const width = Math.max(1, container.clientWidth);
  const height = Math.max(1, container.clientHeight);

  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    powerPreference: 'high-performance',
    preserveDrawingBuffer: true,
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(width, height);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#0c1016');
  scene.environment = createRoomEnvMap(renderer);
  scene.environmentIntensity = 0.55;

  // Slightly elevated eye-level camera framed inside the living room corner
  const camera = new THREE.PerspectiveCamera(39, width / height, 0.1, 40);
  camera.position.set(1.32, 1.56, 4.72);
  const lookTarget = new THREE.Vector3(-0.22, 1.32, -0.05);
  camera.lookAt(lookTarget);

  // HDR EffectComposer so ONLY bulbs with emissive > 1.0 bloom softly
  const renderTarget = new THREE.WebGLRenderTarget(width, height, {
    type: THREE.HalfFloatType,
    samples: 4,
  });
  const composer = new EffectComposer(renderer, renderTarget);
  composer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  composer.setSize(width, height);

  const renderPass = new RenderPass(scene, camera);
  composer.addPass(renderPass);

  const bloomPass = new UnrealBloomPass(
    new THREE.Vector2(width, height),
    0.34, // restrained strength
    0.42, // tight soft halo
    1.15  // threshold strictly above regular scene values
  );
  composer.addPass(bloomPass);

  const outputPass = new OutputPass();
  composer.addPass(outputPass);

  // --- LIGHTING ---
  // Cool evening skylight angled gently through the window onto the tree & floor
  const windowLight = new THREE.SpotLight('#9ec0ea', 16.0, 14, Math.PI * 0.34, 0.85, 1.35);
  windowLight.position.set(-4.1, 2.75, 0.55);
  windowLight.target.position.set(0.15, 0.55, 0.1);
  windowLight.castShadow = true;
  windowLight.shadow.mapSize.set(2048, 2048);
  windowLight.shadow.camera.near = 1.0;
  windowLight.shadow.camera.far = 11.0;
  windowLight.shadow.bias = -0.0005;
  windowLight.shadow.normalBias = 0.022;
  windowLight.shadow.radius = 4.2;
  scene.add(windowLight);
  scene.add(windowLight.target);

  // Soft cool window bounce light inside the room so off-mode reads clearly as moonlit night
  const windowBounce = new THREE.PointLight('#8ab0db', 3.2, 8.5, 1.55);
  windowBounce.position.set(-1.62, 1.82, 0.12);
  scene.add(windowBounce);

  // Subtle ambient rim from the camera/window side when lights are off
  const roomMoonFill = new THREE.DirectionalLight('#7ea1c9', 0.42);
  roomMoonFill.position.set(-2.2, 2.0, 3.2);
  scene.add(roomMoonFill);

  // Subtle hemisphere ambient so dark shadows never crush to pure black
  const hemiLight = new THREE.HemisphereLight('#7a92b5', '#2b2016', 0.36);
  scene.add(hemiLight);

  // Warm ambient bounce inside the room when tree lights are ON
  const warmRoomFill = new THREE.PointLight('#FFC98A', 1.95, 8.5, 1.75);
  warmRoomFill.position.set(0.65, 1.4, 1.45);
  scene.add(warmRoomFill);

  // Soft warm glow cast onto the plaster wall behind the tree
  const wallWarmBounce = new THREE.PointLight('#ffb970', 1.25, 4.8, 1.95);
  wallWarmBounce.position.set(0.0, 1.35, -0.78);
  scene.add(wallWarmBounce);

  // Subtle warm foreground reflection across oak floorboards
  const floorFill = new THREE.DirectionalLight('#c4a987', 0.14);
  floorFill.position.set(2.4, 3.2, 3.8);
  scene.add(floorFill);

  // --- ROOM & TREE ---
  const room = buildRoom(scene);

  const treePivot = new THREE.Group();
  treePivot.name = 'tree-pivot';
  scene.add(treePivot);

  let currentSpecies = initialOptions.species || 'fir';
  let currentSnowDusting = initialOptions.snowDusting ?? false;
  let lightsOn = initialOptions.lightsOn ?? true;
  let treeData = buildTree(currentSpecies, { snowDusting: currentSnowDusting });
  treePivot.add(treeData.group);

  // Apply lights state (smooth transition target)
  let lightFactor = lightsOn ? 1 : 0;
  const applyLighting = (f) => {
    const t = Math.max(0, Math.min(1, f));
    // Tree interior warm bulbs
    treeData.interiorLights.forEach((pl) => {
      pl.intensity = pl.userData.baseIntensity * t;
    });
    treeData.bulbMat.emissiveIntensity = THREE.MathUtils.lerp(0.0, 4.1, t);
    treeData.bulbMat.color.set(t > 0.1 ? '#ffe8c4' : '#323832');

    // Warm room glow responds dramatically to tree lights
    warmRoomFill.intensity = 1.95 * t;
    wallWarmBounce.intensity = 1.25 * t;
    floorFill.intensity = THREE.MathUtils.lerp(0.04, 0.18, t);
    hemiLight.intensity = THREE.MathUtils.lerp(0.46, 0.34, t);
    hemiLight.groundColor.set(t > 0.5 ? '#3b2819' : '#1b222e');

    // Cool moonlight reads clearly when warm lights are off
    windowLight.intensity = THREE.MathUtils.lerp(24.0, 11.5, t);
    windowBounce.intensity = THREE.MathUtils.lerp(5.2, 2.1, t);
    roomMoonFill.intensity = THREE.MathUtils.lerp(0.68, 0.14, t);

    // Subtle exposure balance
    renderer.toneMappingExposure = THREE.MathUtils.lerp(1.06, 1.04, t);
    scene.environmentIntensity = THREE.MathUtils.lerp(0.52, 0.58, t);
    bloomPass.strength = THREE.MathUtils.lerp(0.0, 0.32, t);
  };
  applyLighting(lightFactor);

  // Gentle drag on empty space to rotate tree slightly
  let isDragging = false;
  let lastPointerX = 0;
  let targetRotationY = -0.18;
  treePivot.rotation.y = targetRotationY;

  const onPointerDown = (e) => {
    isDragging = true;
    lastPointerX = e.clientX;
  };
  const onPointerMove = (e) => {
    if (!isDragging) return;
    const dx = e.clientX - lastPointerX;
    lastPointerX = e.clientX;
    targetRotationY += dx * 0.0065;
  };
  const onPointerUp = () => {
    isDragging = false;
  };

  renderer.domElement.addEventListener('pointerdown', onPointerDown);
  window.addEventListener('pointermove', onPointerMove);
  window.addEventListener('pointerup', onPointerUp);

  const onResize = () => {
    const w = Math.max(1, container.clientWidth);
    const h = Math.max(1, container.clientHeight);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
    composer.setSize(w, h);
  };
  window.addEventListener('resize', onResize);

  const prefersReducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let rafId = 0;
  let lastTime = performance.now();
  let elapsed = 0;

  const renderFrame = (now) => {
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;
    elapsed += dt;

    // Smoothly interpolate light state
    const targetF = lightsOn ? 1 : 0;
    if (Math.abs(lightFactor - targetF) > 0.001) {
      lightFactor += (targetF - lightFactor) * Math.min(1, dt * 6.5);
      applyLighting(lightFactor);
    }

    // Subtle organic breathing on tree interior lights
    if (lightFactor > 0.05 && !prefersReducedMotion) {
      treeData.interiorLights.forEach((pl, i) => {
        const flicker = 1 + Math.sin(elapsed * 1.4 + i * 2.1) * 0.04;
        pl.intensity = pl.userData.baseIntensity * lightFactor * flicker;
      });
    }

    // Smooth tree rotation
    treePivot.rotation.y += (targetRotationY - treePivot.rotation.y) * Math.min(1, dt * 7);

    // Exterior snow outside window only
    if (!prefersReducedMotion) {
      room.updateSnow(dt, elapsed);
    }

    composer.render();
    rafId = requestAnimationFrame(renderFrame);
  };
  rafId = requestAnimationFrame(renderFrame);

  const setSpecies = (species, snowDusting = currentSnowDusting) => {
    if (species === currentSpecies && snowDusting === currentSnowDusting) return;
    currentSpecies = species;
    currentSnowDusting = snowDusting;
    treePivot.remove(treeData.group);
    treeData.group.traverse((obj) => {
      if (obj.geometry) obj.geometry.dispose();
    });
    treeData = buildTree(species, { snowDusting });
    treePivot.add(treeData.group);
    applyLighting(lightFactor);
  };

  const setLightsOn = (on) => {
    lightsOn = !!on;
  };

  const setCameraView = (px, py, pz, tx, ty, tz) => {
    camera.position.set(px, py, pz);
    camera.lookAt(tx, ty, tz);
    composer.render();
  };

  const api = {
    setSpecies,
    setLightsOn,
    setCameraView,
    snapLightingNow: () => {
      lightFactor = lightsOn ? 1 : 0;
      applyLighting(lightFactor);
      composer.render();
    },
    getStats: () => ({
      species: currentSpecies,
      needleCount: treeData.needleCount,
      bulbCount: treeData.bulbPositions.length,
      lightsOn,
    }),
    capturePhoto: () => {
      composer.render();
      return renderer.domElement.toDataURL('image/png');
    },
    dispose: () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderTarget.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    },
  };

  window.__sceneDebug = api;
  return api;
}
