import * as THREE from 'three';
import {
  createMercuryGlassTexture,
  createFeltTexture,
  createTurnedWoodTextures,
} from './textures';

let sharedTex = null;
function getSharedTextures() {
  if (!sharedTex) {
    sharedTex = {
      mercury: createMercuryGlassTexture(),
      felt: createFeltTexture(),
      wood: createTurnedWoodTextures(),
    };
  }
  return sharedTex;
}

const HOOK_GEO = (() => {
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, -0.022, 0),
    new THREE.Vector3(0, -0.01, 0),
    new THREE.Vector3(0.008, 0.001, 0),
    new THREE.Vector3(0, 0.009, 0),
    new THREE.Vector3(-0.007, 0.003, 0),
  ]);
  const geo = new THREE.TubeGeometry(curve, 14, 0.0014, 5, false);
  geo.userData.shared = true;
  return geo;
})();

const CAP_GEO = new THREE.CylinderGeometry(0.0095, 0.0115, 0.014, 12);
CAP_GEO.userData.shared = true;
const EYE_GEO = new THREE.TorusGeometry(0.0046, 0.0012, 6, 12);
EYE_GEO.userData.shared = true;

const BRASS_HOOK_MAT = new THREE.MeshStandardMaterial({
  color: '#A8843F',
  metalness: 0.92,
  roughness: 0.3,
});
BRASS_HOOK_MAT.userData.shared = true;

function addHookAndCap(parent, capY, includeCap = true) {
  const hook = new THREE.Mesh(HOOK_GEO, BRASS_HOOK_MAT);
  hook.position.set(0, 0, 0);
  parent.add(hook);

  if (includeCap) {
    const eye = new THREE.Mesh(EYE_GEO, BRASS_HOOK_MAT);
    eye.position.set(0, capY + 0.01, 0);
    parent.add(eye);

    const cap = new THREE.Mesh(CAP_GEO, BRASS_HOOK_MAT);
    cap.position.set(0, capY, 0);
    cap.castShadow = true;
    parent.add(cap);
  }
}

const candyCaneTexCache = new Map();
function makeCandyCaneTexture(stripeColor) {
  if (candyCaneTexCache.has(stripeColor)) return candyCaneTexCache.get(stripeColor);
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#ece6db';
  ctx.fillRect(0, 0, 128, 128);
  ctx.fillStyle = stripeColor;
  for (let i = -128; i < 256; i += 24) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i + 10, 0);
    ctx.lineTo(i + 138, 128);
    ctx.lineTo(i + 128, 128);
    ctx.closePath();
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 2.2);
  tex.userData.shared = true;
  candyCaneTexCache.set(stripeColor, tex);
  return tex;
}

function createStarShape(outerR, innerR, points = 5) {
  const shape = new THREE.Shape();
  for (let i = 0; i < points * 2; i += 1) {
    const r = i % 2 === 0 ? outerR : innerR;
    const a = (i * Math.PI) / points + Math.PI / 2;
    const x = Math.cos(a) * r;
    const y = Math.sin(a) * r;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();
  return shape;
}

function createHeartShape(s = 1) {
  const shape = new THREE.Shape();
  shape.moveTo(0, -0.03 * s);
  shape.bezierCurveTo(-0.044 * s, 0.004 * s, -0.048 * s, 0.038 * s, -0.02 * s, 0.04 * s);
  shape.bezierCurveTo(-0.006 * s, 0.041 * s, 0, 0.026 * s, 0, 0.026 * s);
  shape.bezierCurveTo(0, 0.026 * s, 0.006 * s, 0.041 * s, 0.02 * s, 0.04 * s);
  shape.bezierCurveTo(0.048 * s, 0.038 * s, 0.044 * s, 0.004 * s, 0, -0.03 * s);
  return shape;
}

function createMaterial(kind, colorHex) {
  const tex = getSharedTextures();
  const c = new THREE.Color(colorHex);
  switch (kind) {
    case 'mercury':
      return new THREE.MeshPhysicalMaterial({
        color: c,
        metalness: 0.9,
        roughness: 0.16,
        roughnessMap: tex.mercury.roughnessMap,
        bumpMap: tex.mercury.bumpMap,
        bumpScale: 0.0025,
        clearcoat: 1.0,
        clearcoatRoughness: 0.08,
        envMapIntensity: 1.45,
      });
    case 'ceramic':
      return new THREE.MeshStandardMaterial({
        color: c,
        metalness: 0.02,
        roughness: 0.72,
        bumpMap: tex.felt.bumpMap,
        bumpScale: 0.0012,
        envMapIntensity: 0.8,
      });
    case 'brass':
      return new THREE.MeshStandardMaterial({
        color: c,
        metalness: 0.92,
        roughness: 0.3,
        bumpMap: tex.mercury.bumpMap,
        bumpScale: 0.0012,
        envMapIntensity: 1.35,
      });
    case 'felt':
      return new THREE.MeshPhysicalMaterial({
        color: c,
        metalness: 0.0,
        roughness: 0.96,
        sheen: 0.65,
        sheenRoughness: 0.75,
        sheenColor: c.clone().lerp(new THREE.Color('#ffffff'), 0.25),
        bumpMap: tex.felt.bumpMap,
        bumpScale: 0.004,
      });
    case 'velvet':
      return new THREE.MeshPhysicalMaterial({
        color: c,
        metalness: 0.02,
        roughness: 0.86,
        sheen: 0.9,
        sheenRoughness: 0.55,
        sheenColor: c.clone().lerp(new THREE.Color('#ffe0c8'), 0.3),
        bumpMap: tex.felt.bumpMap,
        bumpScale: 0.002,
        side: THREE.DoubleSide,
      });
    case 'wood':
    default:
      return new THREE.MeshStandardMaterial({
        color: c.clone().lerp(new THREE.Color('#d9c2a5'), 0.22),
        map: tex.wood.map,
        bumpMap: tex.wood.bumpMap,
        bumpScale: 0.0035,
        roughness: 0.62,
        metalness: 0.0,
      });
  }
}

function makeBellGeometry() {
  const pts = [
    new THREE.Vector2(0.001, 0.044),
    new THREE.Vector2(0.012, 0.042),
    new THREE.Vector2(0.018, 0.032),
    new THREE.Vector2(0.021, 0.014),
    new THREE.Vector2(0.029, -0.012),
    new THREE.Vector2(0.034, -0.022),
    new THREE.Vector2(0.031, -0.024),
    new THREE.Vector2(0.025, -0.016),
  ];
  return new THREE.LatheGeometry(pts, 20);
}

const BELL_GEO = makeBellGeometry();

function makeFinialDropGeo() {
  const pts = [
    new THREE.Vector2(0.001, -0.068),
    new THREE.Vector2(0.004, -0.05),
    new THREE.Vector2(0.014, -0.032),
    new THREE.Vector2(0.029, -0.01),
    new THREE.Vector2(0.031, 0.008),
    new THREE.Vector2(0.021, 0.028),
    new THREE.Vector2(0.012, 0.04),
    new THREE.Vector2(0.009, 0.046),
  ];
  return new THREE.LatheGeometry(pts, 22);
}

const FINIAL_GEO = makeFinialDropGeo();

function makeTurnedConeGeo() {
  const pts = [
    new THREE.Vector2(0.001, -0.056),
    new THREE.Vector2(0.014, -0.04),
    new THREE.Vector2(0.01, -0.032),
    new THREE.Vector2(0.022, -0.02),
    new THREE.Vector2(0.015, -0.01),
    new THREE.Vector2(0.027, 0.004),
    new THREE.Vector2(0.017, 0.014),
    new THREE.Vector2(0.024, 0.028),
    new THREE.Vector2(0.012, 0.04),
    new THREE.Vector2(0.005, 0.046),
  ];
  return new THREE.LatheGeometry(pts, 18);
}

const CONE_GEO = makeTurnedConeGeo();

/**
 * Builds a realistic 3D ornament whose wire hook apex sits strictly at (0, 0, 0).
 * Swinging the returned group pivots naturally around the branch hook point!
 */
export function buildOrnamentMesh(type, colorHex = '#8d2b32', scale = 1, isGhost = false) {
  const group = new THREE.Group();
  group.name = `ornament-${type}`;

  const body = new THREE.Group();
  group.add(body);

  let meshAdded = false;

  switch (type) {
    case 'glass-drop': {
      addHookAndCap(body, -0.026, true);
      const mat = createMaterial('mercury', colorHex);
      const m = new THREE.Mesh(FINIAL_GEO, mat);
      m.position.y = -0.072;
      m.castShadow = !isGhost;
      m.receiveShadow = true;
      body.add(m);
      meshAdded = true;
      break;
    }
    case 'ceramic-bauble': {
      addHookAndCap(body, -0.026, true);
      const mat = createMaterial('ceramic', colorHex);
      const m = new THREE.Mesh(new THREE.SphereGeometry(0.044, 24, 18), mat);
      m.position.y = -0.072;
      m.castShadow = !isGhost;
      m.receiveShadow = true;
      body.add(m);
      meshAdded = true;
      break;
    }
    case 'brass-bell': {
      addHookAndCap(body, -0.022, false);
      const eye = new THREE.Mesh(EYE_GEO, BRASS_HOOK_MAT);
      eye.position.y = -0.022;
      body.add(eye);
      const mat = createMaterial('brass', colorHex);
      const bell = new THREE.Mesh(BELL_GEO, mat);
      bell.position.y = -0.068;
      bell.castShadow = !isGhost;
      bell.receiveShadow = true;
      body.add(bell);
      const clapper = new THREE.Mesh(new THREE.SphereGeometry(0.008, 10, 8), mat);
      clapper.position.y = -0.092;
      body.add(clapper);
      meshAdded = true;
      break;
    }
    case 'double-bell': {
      addHookAndCap(body, -0.02, false);
      const mat = createMaterial('brass', colorHex);
      [-1, 1].forEach((side) => {
        const b = new THREE.Mesh(BELL_GEO, mat);
        b.scale.setScalar(0.76);
        b.position.set(side * 0.022, -0.062, 0);
        b.rotation.z = side * 0.28;
        b.castShadow = !isGhost;
        body.add(b);
      });
      const bowMat = createMaterial('velvet', '#6E1F25');
      const knot = new THREE.Mesh(new THREE.SphereGeometry(0.011, 10, 8), bowMat);
      knot.position.y = -0.028;
      body.add(knot);
      [-1, 1].forEach((side) => {
        const loop = new THREE.Mesh(new THREE.TorusGeometry(0.016, 0.0055, 8, 14), bowMat);
        loop.position.set(side * 0.016, -0.024, 0.003);
        loop.scale.set(1.2, 0.72, 0.6);
        body.add(loop);
      });
      meshAdded = true;
      break;
    }
    case 'felt-heart': {
      addHookAndCap(body, -0.02, false);
      const mat = createMaterial('felt', colorHex);
      const geo = new THREE.ExtrudeGeometry(createHeartShape(0.95), {
        depth: 0.016,
        bevelEnabled: true,
        bevelThickness: 0.009,
        bevelSize: 0.008,
        bevelSegments: 3,
      });
      geo.center();
      const m = new THREE.Mesh(geo, mat);
      m.position.y = -0.062;
      m.castShadow = !isGhost;
      m.receiveShadow = true;
      body.add(m);
      meshAdded = true;
      break;
    }
    case 'felt-star': {
      addHookAndCap(body, -0.02, false);
      const mat = createMaterial('felt', colorHex);
      const geo = new THREE.ExtrudeGeometry(createStarShape(0.042, 0.019, 5), {
        depth: 0.014,
        bevelEnabled: true,
        bevelThickness: 0.008,
        bevelSize: 0.006,
        bevelSegments: 3,
      });
      geo.center();
      const m = new THREE.Mesh(geo, mat);
      m.position.y = -0.062;
      m.castShadow = !isGhost;
      m.receiveShadow = true;
      body.add(m);
      meshAdded = true;
      break;
    }
    case 'wood-pinecone': {
      addHookAndCap(body, -0.024, true);
      const mat = createMaterial('wood', colorHex);
      const m = new THREE.Mesh(CONE_GEO, mat);
      m.position.y = -0.072;
      m.castShadow = !isGhost;
      m.receiveShadow = true;
      body.add(m);
      meshAdded = true;
      break;
    }
    case 'velvet-bow': {
      const mat = createMaterial('velvet', colorHex);
      // Center knot clipped directly to branch
      const knot = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.02, 0.02), mat);
      knot.position.y = -0.016;
      knot.castShadow = !isGhost;
      body.add(knot);
      [-1, 1].forEach((side) => {
        const s = new THREE.Shape();
        s.moveTo(0, 0);
        s.bezierCurveTo(side * 0.02, 0.028, side * 0.068, 0.024, side * 0.064, -0.006);
        s.bezierCurveTo(side * 0.056, -0.026, side * 0.016, -0.016, 0, -0.008);
        const lg = new THREE.ExtrudeGeometry(s, {
          depth: 0.024,
          bevelEnabled: true,
          bevelThickness: 0.002,
          bevelSize: 0.002,
          bevelSegments: 2,
        });
        lg.translate(0, 0, -0.012);
        const lm = new THREE.Mesh(lg, mat);
        lm.position.y = -0.016;
        lm.rotation.y = side * 0.25;
        lm.castShadow = !isGhost;
        body.add(lm);

        // Soft hanging ribbon tail
        const tCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(side * 0.006, -0.02, 0.004),
          new THREE.Vector3(side * 0.024, -0.072, 0.014),
          new THREE.Vector3(side * 0.036, -0.125, 0.008),
        ]);
        const tail = new THREE.Mesh(new THREE.TubeGeometry(tCurve, 12, 0.0085, 6, false), mat);
        tail.scale.set(1.2, 1, 0.32);
        tail.castShadow = !isGhost;
        body.add(tail);
      });
      meshAdded = true;
      break;
    }
    case 'candy-cane': {
      addHookAndCap(body, -0.02, false);
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.012, -0.122, 0),
        new THREE.Vector3(0.012, -0.038, 0),
        new THREE.Vector3(0.006, -0.022, 0),
        new THREE.Vector3(-0.01, -0.02, 0),
        new THREE.Vector3(-0.02, -0.034, 0),
      ]);
      const caneMat = new THREE.MeshPhysicalMaterial({
        map: makeCandyCaneTexture(colorHex),
        roughness: 0.16,
        metalness: 0.0,
        clearcoat: 1.0,
        clearcoatRoughness: 0.1,
      });
      const cane = new THREE.Mesh(new THREE.TubeGeometry(curve, 24, 0.0085, 10, false), caneMat);
      cane.castShadow = !isGhost;
      cane.receiveShadow = true;
      body.add(cane);
      meshAdded = true;
      break;
    }
    case 'glass-bauble':
    default: {
      addHookAndCap(body, -0.026, true);
      const mat = createMaterial('mercury', colorHex);
      const m = new THREE.Mesh(new THREE.SphereGeometry(0.046, 24, 18), mat);
      m.position.y = -0.074;
      m.castShadow = !isGhost;
      m.receiveShadow = true;
      body.add(m);
      meshAdded = true;
      break;
    }
  }

  if (meshAdded && isGhost) {
    group.traverse((obj) => {
      if (obj.isMesh) {
        obj.material = obj.material.clone();
        obj.material.transparent = true;
        obj.material.opacity = 0.62;
        obj.material.depthWrite = false;
      }
    });
  }

  group.scale.setScalar(scale);
  return group;
}

export function buildTopperMesh(type = 'bethlehem', colorHex = '#b79147') {
  const g = new THREE.Group();
  g.name = `topper-${type}`;

  // Brass spiral base cone that slips over the tree leader
  const holder = new THREE.Mesh(
    new THREE.ConeGeometry(0.032, 0.11, 14, 1, true),
    createMaterial('brass', '#A8843F')
  );
  holder.position.y = -0.01;
  g.add(holder);

  const starMat = createMaterial(type === 'snowflake' ? 'mercury' : 'brass', colorHex);

  if (type === 'bethlehem') {
    const geo = new THREE.ExtrudeGeometry(createStarShape(0.105, 0.029, 8), {
      depth: 0.011,
      bevelEnabled: true,
      bevelThickness: 0.008,
      bevelSize: 0.004,
      bevelSegments: 2,
    });
    geo.center();
    const star = new THREE.Mesh(geo, starMat);
    star.position.y = 0.088;
    star.scale.set(0.95, 1.12, 0.85);
    star.castShadow = true;
    g.add(star);
  } else if (type === 'snowflake') {
    const barGeo = new THREE.BoxGeometry(0.012, 0.19, 0.009);
    for (let i = 0; i < 4; i += 1) {
      const b = new THREE.Mesh(barGeo, starMat);
      b.position.y = 0.088;
      b.rotation.z = (i * Math.PI) / 4;
      b.castShadow = true;
      g.add(b);
    }
    const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.032, 0), starMat);
    core.position.y = 0.088;
    g.add(core);
  } else if (type === 'angel') {
    const gown = new THREE.Mesh(new THREE.ConeGeometry(0.062, 0.16, 16), createMaterial('ceramic', colorHex));
    gown.position.y = 0.065;
    gown.castShadow = true;
    g.add(gown);
    const head = new THREE.Mesh(
      new THREE.SphereGeometry(0.024, 16, 12),
      new THREE.MeshStandardMaterial({ color: '#e6cab2', roughness: 0.72 })
    );
    head.position.y = 0.16;
    g.add(head);
    const halo = new THREE.Mesh(new THREE.TorusGeometry(0.028, 0.0034, 8, 18), BRASS_HOOK_MAT);
    halo.rotation.x = Math.PI / 2 - 0.18;
    halo.position.y = 0.195;
    g.add(halo);
    [-1, 1].forEach((side) => {
      const w = new THREE.Mesh(
        new THREE.ConeGeometry(0.038, 0.12, 8),
        new THREE.MeshStandardMaterial({ color: '#f0ece2', roughness: 0.8 })
      );
      w.position.set(side * 0.048, 0.12, -0.02);
      w.rotation.z = side * -1.05;
      w.scale.set(0.4, 1, 1);
      g.add(w);
    });
  } else {
    const geo = new THREE.ExtrudeGeometry(createStarShape(0.1, 0.04, 5), {
      depth: 0.012,
      bevelEnabled: true,
      bevelThickness: 0.011,
      bevelSize: 0.005,
      bevelSegments: 2,
    });
    geo.center();
    const star = new THREE.Mesh(geo, starMat);
    star.position.y = 0.088;
    star.castShadow = true;
    g.add(star);
  }

  return g;
}
