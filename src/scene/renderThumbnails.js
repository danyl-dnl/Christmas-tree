import * as THREE from 'three';
import { buildOrnamentMesh } from './buildOrnaments';
import { buildTree } from './buildTree';
import { createRoomEnvMap } from './textures';
import { ORNAMENT_CATALOG, TREE_SPECIES } from './catalog3d';

let cachedThumbnails = null;

function disposeBranch(root) {
  const texSet = new Set();
  root.traverse((obj) => {
    if (obj.geometry && !obj.geometry.userData?.shared) obj.geometry.dispose();
    const mats = Array.isArray(obj.material) ? obj.material : obj.material ? [obj.material] : [];
    for (const m of mats) {
      if (m.userData?.shared) continue;
      for (const k of ['map', 'roughnessMap', 'bumpMap', 'normalMap']) {
        if (m[k] && !m[k].userData?.shared) texSet.add(m[k]);
      }
      m.dispose();
    }
  });
  texSet.forEach((t) => t.dispose());
}

/**
 * Renders crisp studio 3D thumbnails for all ornaments and tree species once offscreen.
 * The temporary WebGLRenderer is disposed immediately so it frees GPU memory.
 */
export function renderCatalogThumbnails() {
  if (cachedThumbnails) return cachedThumbnails;

  const ornaments = {};
  const trees = {};

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, preserveDrawingBuffer: true });
  } catch {
    return { ornaments, trees };
  }

  renderer.setPixelRatio(1);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;

  const envMap = createRoomEnvMap(renderer);

  // --- Ornaments (128x128 warm plaster card studio) ---
  renderer.setSize(128, 128);
  const ornScene = new THREE.Scene();
  ornScene.background = new THREE.Color('#dad6cb');
  ornScene.environment = envMap;
  ornScene.environmentIntensity = 0.85;

  const ornCam = new THREE.PerspectiveCamera(30, 1, 0.05, 5);
  const key = new THREE.DirectionalLight('#fff1dc', 2.4);
  key.position.set(1.6, 2.2, 2.6);
  ornScene.add(key);

  const rim = new THREE.DirectionalLight('#c4d6ec', 0.9);
  rim.position.set(-1.8, 1.0, -1.2);
  ornScene.add(rim);

  const amb = new THREE.AmbientLight('#f2ece2', 0.65);
  ornScene.add(amb);

  const box = new THREE.Box3();
  const size = new THREE.Vector3();
  const center = new THREE.Vector3();

  for (const item of ORNAMENT_CATALOG) {
    const mesh = buildOrnamentMesh(item.id, item.defaultColor, 1.0, false);
    if (item.id !== 'velvet-bow') {
      mesh.rotation.y = 0.35;
    }
    ornScene.add(mesh);
    mesh.updateMatrixWorld(true);
    box.setFromObject(mesh);
    box.getSize(size);
    box.getCenter(center);

    const maxDim = Math.max(size.x, size.y, size.z, 0.06);
    const dist = (maxDim / (2 * Math.tan(THREE.MathUtils.degToRad(15)))) * 1.48;
    ornCam.position.set(center.x + dist * 0.14, center.y + dist * 0.08, center.z + dist);
    ornCam.lookAt(center);

    renderer.render(ornScene, ornCam);
    ornaments[item.id] = renderer.domElement.toDataURL('image/png');

    ornScene.remove(mesh);
    disposeBranch(mesh);
  }

  // --- Tree species cards (180x220 soft plaster backdrop) ---
  renderer.setSize(180, 220);
  const treeScene = new THREE.Scene();
  treeScene.background = new THREE.Color('#d9d5ca');
  treeScene.environment = envMap;
  treeScene.environmentIntensity = 0.62;

  const treeCam = new THREE.PerspectiveCamera(34, 180 / 220, 0.1, 20);
  treeCam.position.set(0.35, 1.5, 4.95);
  treeCam.lookAt(0, 1.38, 0);

  const tKey = new THREE.DirectionalLight('#fff2de', 2.2);
  tKey.position.set(2.4, 3.6, 3.8);
  treeScene.add(tKey);

  const tFill = new THREE.DirectionalLight('#bfd3ea', 0.9);
  tFill.position.set(-2.8, 2.0, 2.4);
  treeScene.add(tFill);

  const tHemi = new THREE.HemisphereLight('#dce4ef', '#5d5244', 0.72);
  treeScene.add(tHemi);

  for (const sp of TREE_SPECIES) {
    const td = buildTree(sp.id, { densityScale: 0.62, castLeafShadows: false });
    td.bulbMat.emissiveIntensity = 1.6;
    td.interiorLights.forEach((l) => {
      l.intensity = l.userData.baseIntensity * 0.45;
    });
    treeScene.add(td.group);
    renderer.render(treeScene, treeCam);
    trees[sp.id] = renderer.domElement.toDataURL('image/png');
    treeScene.remove(td.group);
    disposeBranch(td.group);
  }

  envMap.dispose();
  renderer.dispose();

  cachedThumbnails = { ornaments, trees };
  return cachedThumbnails;
}
