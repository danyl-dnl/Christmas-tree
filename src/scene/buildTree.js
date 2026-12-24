import * as THREE from 'three';
import { createBarkTextures } from './textures';

function mulberry32(seed) {
  let a = seed >>> 0;
  return function rand() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Botanically inspired feathery evergreen sprig (pectinate flat spray of needles).
 * Needles emerge in paired side-rows along a short twig axis, angle forward,
 * and droop softly downward — eliminating stiff starburst/porcupine clusters.
 */
function createSprigGeometry(sprigLen, needleLen, needleWidth, pairsPerSide = 6, pineTuft = false) {
  const positions = [];
  const indices = [];
  let vOffset = 0;

  const dummy = new THREE.Object3D();
  const pt = new THREE.Vector3();

  // Add a single slender arched needle blade
  const addNeedle = (ox, oy, oz, yaw, pitch, len, w) => {
    dummy.position.set(ox, oy, oz);
    dummy.rotation.set(pitch, yaw, 0);
    dummy.updateMatrix();
    const hw = w * 0.5;
    // Gently arched & drooping 2-segment blade
    const localPts = [
      [-hw, 0, 0],
      [hw, 0, 0],
      [-hw * 0.65, len * 0.05, len * 0.48],
      [hw * 0.65, len * 0.05, len * 0.48],
      [0, -len * 0.07, len],
    ];
    for (const lp of localPts) {
      pt.set(lp[0], lp[1], lp[2]).applyMatrix4(dummy.matrix);
      positions.push(pt.x, pt.y, pt.z);
    }
    indices.push(
      vOffset + 0, vOffset + 1, vOffset + 3,
      vOffset + 0, vOffset + 3, vOffset + 2,
      vOffset + 2, vOffset + 3, vOffset + 4
    );
    vOffset += 5;
  };

  if (pineTuft) {
    // Longer tufted radiating needles for Scotch pine (clearly distinct from fir/spruce)
    const count = 11;
    for (let i = 0; i < count; i += 1) {
      const f = i / (count - 1);
      const yaw = (f - 0.5) * 1.45;
      const pitch = -0.08 - Math.abs(f - 0.5) * 0.24 + (i % 2 === 0 ? 0.16 : -0.05);
      addNeedle(0, 0, f * sprigLen * 0.25, yaw, pitch, needleLen * (0.85 + (i % 3) * 0.1), needleWidth);
    }
  } else {
    // Layered flat feathery spray for Noble Fir & Norway Spruce
    for (let i = 0; i < pairsPerSide; i += 1) {
      const f = i / Math.max(1, pairsPerSide - 1);
      const z = f * sprigLen;
      const taper = 1 - f * 0.34;
      const len = needleLen * taper;
      const fwdAngle = 0.72 + f * 0.38; // angle toward shoot tip
      const droop = -0.14 - (1 - f) * 0.08;

      // Left & right upper/lower soft overlapping comb rows
      addNeedle(-0.002, 0, z, fwdAngle, droop, len, needleWidth);
      addNeedle(0.002, 0, z, -fwdAngle, droop, len, needleWidth);
      if (i % 2 === 0) {
        addNeedle(-0.001, 0.002, z + 0.004, fwdAngle * 0.75, droop + 0.22, len * 0.82, needleWidth * 0.9);
        addNeedle(0.001, 0.002, z + 0.004, -fwdAngle * 0.75, droop + 0.22, len * 0.82, needleWidth * 0.9);
      }
    }
    // Terminal tip needle
    addNeedle(0, 0, sprigLen, 0, -0.08, needleLen * 0.72, needleWidth * 0.9);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

const SPECIES_CONFIG = {
  fir: {
    height: 2.7,
    baseY: 0.55,
    maxRadius: 0.96,
    whorls: 22,
    branchesPerWhorl: [10, 5],
    droop: 0.24,
    tipCurl: 0.16,
    sprigLen: 0.116,
    needleLen: 0.056,
    needleWidth: 0.0086,
    pairsPerSide: 6,
    pineTuft: false,
    sprigsPerTwig: 8,
    // Lush lifted true pine greens (no yellow-olive cast, clearly legible)
    baseColors: ['#16372b', '#1e4637', '#255543', '#2e614d'],
    seed: 101,
    irregularity: 0.17,
  },
  spruce: {
    height: 2.68,
    baseY: 0.56,
    maxRadius: 0.98,
    whorls: 23,
    branchesPerWhorl: [10, 5],
    droop: 0.42,
    tipCurl: 0.26,
    sprigLen: 0.11,
    needleLen: 0.049,
    needleWidth: 0.0078,
    pairsPerSide: 6,
    pineTuft: false,
    sprigsPerTwig: 9,
    // Lifted cool blue-spruce greens
    baseColors: ['#15332d', '#1c4139', '#234f45', '#2b5d52'],
    seed: 202,
    irregularity: 0.2,
  },
  pine: {
    height: 2.6,
    baseY: 0.56,
    maxRadius: 0.95,
    whorls: 15,
    branchesPerWhorl: [8, 4],
    droop: 0.16,
    tipCurl: 0.24,
    sprigLen: 0.106,
    needleLen: 0.076,
    needleWidth: 0.0076,
    pairsPerSide: 5,
    pineTuft: true,
    sprigsPerTwig: 8,
    // Lifted natural Scotch pine greens
    baseColors: ['#193a2b', '#224a36', '#2a5a42', '#34694d'],
    seed: 303,
    irregularity: 0.24,
  },
};

let sharedBarkTex = null;
function getBarkTextures() {
  if (!sharedBarkTex) {
    sharedBarkTex = createBarkTextures();
    Object.values(sharedBarkTex).forEach((t) => {
      if (t && t.isTexture) t.userData.shared = true;
    });
  }
  return sharedBarkTex;
}

export function buildTree(species = 'fir', options = {}) {
  const cfg = SPECIES_CONFIG[species] || SPECIES_CONFIG.fir;
  const densityScale = Math.max(0.45, Math.min(1.0, options.densityScale ?? 1.0));
  const castLeafShadows = options.castLeafShadows ?? true;
  const rand = mulberry32(cfg.seed);
  const group = new THREE.Group();
  group.name = `tree-${species}`;

  const barkTex = getBarkTextures();
  const barkMat = new THREE.MeshStandardMaterial({
    map: barkTex.map,
    bumpMap: barkTex.bumpMap,
    bumpScale: 0.015,
    color: '#5a4332',
    roughness: 0.96,
    metalness: 0.0,
  });

  // Slightly irregular tapered trunk
  const trunkHeight = cfg.height + 0.1;
  const trunkCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.06, 0),
    new THREE.Vector3((rand() - 0.5) * 0.025, trunkHeight * 0.34, (rand() - 0.5) * 0.025),
    new THREE.Vector3((rand() - 0.5) * 0.032, trunkHeight * 0.7, (rand() - 0.5) * 0.032),
    new THREE.Vector3(0, trunkHeight, 0),
  ]);

  const trunkSegs = 28;
  const trunkRadSegs = 10;
  const trunkGeo = new THREE.TubeGeometry(trunkCurve, trunkSegs, 1, trunkRadSegs, false);
  const tPos = trunkGeo.attributes.position;
  for (let i = 0; i <= trunkSegs; i += 1) {
    const t = i / trunkSegs;
    const center = trunkCurve.getPointAt(t);
    const radius = THREE.MathUtils.lerp(0.052, 0.007, Math.pow(t, 0.85));
    for (let j = 0; j <= trunkRadSegs; j += 1) {
      const idx = i * (trunkRadSegs + 1) + j;
      const vx = tPos.getX(idx) - center.x;
      const vy = tPos.getY(idx) - center.y;
      const vz = tPos.getZ(idx) - center.z;
      tPos.setXYZ(idx, center.x + vx * radius, center.y + vy * radius, center.z + vz * radius);
    }
  }
  trunkGeo.computeVertexNormals();
  const trunk = new THREE.Mesh(trunkGeo, barkMat);
  trunk.castShadow = true;
  trunk.receiveShadow = true;
  group.add(trunk);

  const branchMeshes = new THREE.Group();
  const sprigMatrices = [];
  const sprigColors = [];
  const branchAnchors = [];
  const branchPositions = [];

  const colorPalette = cfg.baseColors.map((h) => new THREE.Color(h));
  const tempColor = new THREE.Color();
  const dummy = new THREE.Object3D();
  const upVec = new THREE.Vector3(0, 1, 0);

  const unitBranchGeo = new THREE.CylinderGeometry(0.0038, 0.01, 1, 5);
  unitBranchGeo.translate(0, 0.5, 0);

  const addWoodSegment = (a, b, rStart, rEnd) => {
    const dir = new THREE.Vector3().subVectors(b, a);
    if (dir.length() < 0.01) return;
    branchPositions.push({ a: a.clone(), b: b.clone(), r: (rStart + rEnd) * 0.5 });
  };

  // Build one branch limb with layered feathery side shoots
  const buildLimb = (whorlY, t, angle, lengthScale, isFiller = false) => {
    const maxR =
      cfg.maxRadius * Math.pow(1 - t, species === 'spruce' ? 0.94 : species === 'pine' ? 0.78 : 0.88);
    const len = Math.max(
      0.12,
      maxR * lengthScale * (1 - cfg.irregularity * 0.5 + rand() * cfg.irregularity)
    );
    const trunkPt = trunkCurve.getPointAt(Math.min(0.99, whorlY / trunkHeight));
    const dir2d = new THREE.Vector3(Math.cos(angle), 0, Math.sin(angle));
    const perp = new THREE.Vector3(-dir2d.z, 0, dir2d.x);

    // Slight pitch jitter per branch breaks up flat horizontal whorls
    const pitchBias = (rand() - 0.5) * 0.14;
    const midDrop = -len * (cfg.droop + pitchBias * 0.4) * (1 - t * 0.52);
    const sideBend = (rand() - 0.5) * len * 0.18;

    const p0 = trunkPt.clone();
    const p1 = p0
      .clone()
      .addScaledVector(dir2d, len * 0.36)
      .add(new THREE.Vector3(0, midDrop * 0.52, 0))
      .addScaledVector(perp, sideBend * 0.5);
    const p2 = p0
      .clone()
      .addScaledVector(dir2d, len * 0.7)
      .add(new THREE.Vector3(0, midDrop + len * cfg.tipCurl * 0.08, 0))
      .addScaledVector(perp, sideBend);
    const p3 = p0
      .clone()
      .addScaledVector(dir2d, len)
      .add(new THREE.Vector3(0, midDrop * 0.76 + len * cfg.tipCurl * 0.38, 0))
      .addScaledVector(perp, sideBend * 0.65);

    const limbCurve = new THREE.CatmullRomCurve3([p0, p1, p2, p3]);
    addWoodSegment(p0, p1, 0.013 * (1 - t * 0.6), 0.0085 * (1 - t * 0.6));
    addWoodSegment(p1, p2, 0.0085 * (1 - t * 0.6), 0.005 * (1 - t * 0.6));
    addWoodSegment(p2, p3, 0.005 * (1 - t * 0.6), 0.0025);

    if (!isFiller) {
      [0.52, 0.74, 0.9].forEach((f) => {
        const pt = limbCurve.getPointAt(f);
        const tangent = limbCurve.getTangentAt(f);
        if (f >= 0.65 || rand() > 0.35) {
          branchAnchors.push({
            pos: pt.clone(),
            dir: tangent.clone(),
            outDir: dir2d.clone(),
            tier: t,
            radial: pt.distanceTo(new THREE.Vector3(0, pt.y, 0)),
            distFrac: f,
          });
        }
      });
    }

    // Layered lateral shoots along the entire bough from trunk to tip
    const twigPairs = isFiller ? Math.max(3, Math.floor(len / 0.12)) : Math.max(5, Math.floor(len / 0.095));

    // Also clothe the main limb spine directly so no bare brown sticks show through
    const spineSprigs = Math.max(3, Math.round((len / 0.11) * densityScale));
    for (let sp = 0; sp <= spineSprigs; sp += 1) {
      const spf = 0.04 + (sp / spineSprigs) * 0.94;
      const sPos = limbCurve.getPointAt(Math.min(0.99, spf));
      const sTan = limbCurve.getTangentAt(Math.min(0.99, spf)).normalize();
      const sDir = sTan
        .clone()
        .applyAxisAngle(upVec, (rand() - 0.5) * 0.36)
        .add(new THREE.Vector3(0, -0.14 - rand() * 0.18, 0))
        .normalize();
      dummy.position.copy(sPos);
      dummy.lookAt(sPos.clone().add(sDir));
      dummy.rotateZ((rand() - 0.5) * 0.55);
      const sScale = (isFiller ? 0.95 : 1.04) + rand() * 0.28;
      dummy.scale.set(sScale * 1.12, sScale, sScale);
      dummy.updateMatrix();
      sprigMatrices.push(dummy.matrix.clone());

      const baseCol = colorPalette[Math.floor(rand() * colorPalette.length)];
      tempColor.copy(baseCol).multiplyScalar(0.58 + spf * 0.4 + (rand() - 0.5) * 0.08);
      if (options.snowDusting && spf > 0.66 && rand() > 0.62) {
        tempColor.lerp(new THREE.Color('#c8d2d8'), 0.42);
      }
      sprigColors.push(tempColor.clone());
    }

    for (let s = 0; s <= twigPairs; s += 1) {
      const sf = 0.04 + (s / (twigPairs + 0.35)) * 0.93;
      const basePt = limbCurve.getPointAt(Math.min(0.99, sf));
      const tangent = limbCurve.getTangentAt(Math.min(0.99, sf)).normalize();

      const sides = s === twigPairs ? [0] : [-1, 1];
      for (const side of sides) {
        const twigLen = Math.max(0.08, len * (1 - sf * 0.45) * (0.3 + rand() * 0.17));
        const sideAngle = side * (0.56 + rand() * 0.28);
        const twigDir = tangent
          .clone()
          .applyAxisAngle(upVec, sideAngle)
          .add(new THREE.Vector3(0, -0.09 - cfg.droop * 0.24 + rand() * 0.08, 0))
          .normalize();
        const twigTip = basePt.clone().addScaledVector(twigDir, twigLen);

        if (twigLen > 0.1) {
          addWoodSegment(basePt, twigTip, 0.0034, 0.0014);
        }

        const count = Math.max(
          2,
          Math.round(
            (isFiller ? cfg.sprigsPerTwig * 0.72 : cfg.sprigsPerTwig) *
              (0.75 + sf * 0.32) *
              densityScale
          )
        );
        for (let k = 0; k <= count; k += 1) {
          const kf = k / count;
          const nPos = basePt.clone().lerp(twigTip, kf);
          nPos.x += (rand() - 0.5) * 0.018;
          nPos.y += (rand() - 0.5) * 0.016;
          nPos.z += (rand() - 0.5) * 0.018;

          // Keep sprig oriented outward & gently drooping (NOT random 360 roll -> no starburst!)
          const spreadYaw = side * 0.22 + (rand() - 0.5) * 0.48;
          const droopPitch = -0.14 - rand() * 0.22 - sf * 0.1;
          const nDir = twigDir
            .clone()
            .applyAxisAngle(upVec, spreadYaw)
            .add(new THREE.Vector3(0, droopPitch, 0))
            .normalize();

          dummy.position.copy(nPos);
          dummy.lookAt(nPos.clone().add(nDir));
          // Gentle horizontal banking so sprigs shingle naturally like real boughs
          dummy.rotateZ((rand() - 0.5) * (cfg.pineTuft ? 1.1 : 0.5));
          const scale = (isFiller ? 0.98 : 1.06) + rand() * 0.36;
          dummy.scale.set(scale * 1.06, scale, scale * (0.9 + rand() * 0.26));
          dummy.updateMatrix();
          sprigMatrices.push(dummy.matrix.clone());

          // Rich darker interior with lifted cool evergreen on outer boughs and upper crown
          const radFrac = Math.min(1, (isFiller ? 0.3 : sf * 0.78) + kf * 0.26);
          const baseCol = colorPalette[Math.floor(rand() * colorPalette.length)];
          tempColor.copy(baseCol);
          const crownLift = t > 0.65 ? (t - 0.65) * 0.52 : 0;
          const lum = 0.62 + radFrac * 0.44 + crownLift + (rand() - 0.5) * 0.1;
          tempColor.multiplyScalar(lum);
          if (options.snowDusting && radFrac > 0.68 && rand() > 0.62) {
            tempColor.lerp(new THREE.Color('#c8d2d8'), 0.42);
          }
          sprigColors.push(tempColor.clone());
        }
      }
    }
  };

  // Primary irregular whorls + shorter interior filler whorls in between to hide trunk pole
  for (let w = 0; w < cfg.whorls; w += 1) {
    const t = w / (cfg.whorls - 1);
    const whorlY = THREE.MathUtils.lerp(cfg.baseY, cfg.height - 0.12, t) + (rand() - 0.5) * 0.08;
    const count = Math.max(
      3,
      Math.round(THREE.MathUtils.lerp(cfg.branchesPerWhorl[0], cfg.branchesPerWhorl[1], t))
    );
    const angleOffset = w * 2.39996 + (rand() - 0.5) * 0.5;

    for (let b = 0; b < count; b += 1) {
      // Natural occasional small gap
      if (species === 'pine' && t > 0.22 && rand() < 0.12) continue;
      const yJit = whorlY + (rand() - 0.5) * 0.095; // breaks up flat horizontal tier rings!
      const angle = angleOffset + (b / count) * Math.PI * 2 + (rand() - 0.5) * 0.36;
      buildLimb(yJit, t, angle, 1.0, false);
    }

    // Shorter interior filler branches between whorls so trunk is naturally veiled
    if (w < cfg.whorls - 1) {
      const fillerY = whorlY + ((cfg.height - cfg.baseY) / cfg.whorls) * (0.45 + (rand() - 0.5) * 0.2);
      const ft = Math.min(0.98, (fillerY - cfg.baseY) / (cfg.height - cfg.baseY));
      const fillerCount = Math.max(3, Math.round(count * 0.65));
      for (let f = 0; f < fillerCount; f += 1) {
        const angle = angleOffset + Math.PI / count + (f / fillerCount) * Math.PI * 2 + (rand() - 0.5) * 0.42;
        buildLimb(fillerY, ft, angle, 0.48 + rand() * 0.22, true);
      }
    }
  }

  // Leader spire at top
  const spireStart = trunkCurve.getPointAt(0.9);
  const spireEnd = new THREE.Vector3(0, trunkHeight + 0.14, 0);
  for (let i = 0; i < 46; i += 1) {
    const f = i / 46;
    const nPos = spireStart.clone().lerp(spireEnd, f);
    const a = i * 2.399;
    const nDir = new THREE.Vector3(Math.cos(a) * (1 - f * 0.55), 0.55 + f * 0.6, Math.sin(a) * (1 - f * 0.55)).normalize();
    dummy.position.copy(nPos);
    dummy.lookAt(nPos.clone().add(nDir));
    dummy.rotateZ((rand() - 0.5) * 0.5);
    dummy.scale.setScalar(0.68 + (1 - f) * 0.42);
    dummy.updateMatrix();
    sprigMatrices.push(dummy.matrix.clone());
    tempColor.copy(colorPalette[2]).multiplyScalar(1.0 + f * 0.24);
    sprigColors.push(tempColor.clone());
  }

  // Instanced woody branches
  const branchInst = new THREE.InstancedMesh(unitBranchGeo, barkMat, branchPositions.length);
  branchInst.castShadow = true;
  branchInst.receiveShadow = true;
  const segDir = new THREE.Vector3();
  const q = new THREE.Quaternion();
  for (let i = 0; i < branchPositions.length; i += 1) {
    const s = branchPositions[i];
    segDir.subVectors(s.b, s.a);
    const len = segDir.length();
    q.setFromUnitVectors(upVec, segDir.clone().normalize());
    dummy.position.copy(s.a);
    dummy.quaternion.copy(q);
    dummy.scale.set(s.r / 0.008, len, s.r / 0.008);
    dummy.updateMatrix();
    branchInst.setMatrixAt(i, dummy.matrix);
  }
  branchInst.instanceMatrix.needsUpdate = true;
  branchMeshes.add(branchInst);
  group.add(branchMeshes);

  // Instanced feathery layered needle sprigs
  const sprigGeo = createSprigGeometry(
    cfg.sprigLen,
    cfg.needleLen,
    cfg.needleWidth,
    cfg.pairsPerSide,
    cfg.pineTuft
  );
  const sprigMat = new THREE.MeshStandardMaterial({
    color: '#ffffff',
    roughness: 0.78,
    metalness: 0.0,
    side: THREE.DoubleSide,
  });
  const sprigInst = new THREE.InstancedMesh(sprigGeo, sprigMat, sprigMatrices.length);
  sprigInst.castShadow = castLeafShadows;
  sprigInst.receiveShadow = true;
  for (let i = 0; i < sprigMatrices.length; i += 1) {
    sprigInst.setMatrixAt(i, sprigMatrices[i]);
    sprigInst.setColorAt(i, sprigColors[i]);
  }
  sprigInst.instanceMatrix.needsUpdate = true;
  if (sprigInst.instanceColor) sprigInst.instanceColor.needsUpdate = true;
  group.add(sprigInst);

  // --- LIGHTS: uneven arc-length spiral at varying depths so bottom is richly lit ---
  // Area-weighted progression: t = 1 - sqrt(1 - u) places denser wire & bulbs lower on wide boughs!
  const wirePoints = [];
  const totalSamples = 420;
  let angle = 0;
  for (let i = 0; i <= totalSamples; i += 1) {
    const u = i / totalSamples;
    const f = 1 - Math.sqrt(1 - u * 0.96); // more time spent in wider lower/mid tiers
    const treeR =
      cfg.maxRadius * Math.pow(1 - f, species === 'spruce' ? 0.94 : species === 'pine' ? 0.78 : 0.88);
    // Advance angle slower at wide bottom so physical spacing along wire stays natural
    angle += 0.24 / Math.max(0.28, treeR * 1.15);

    const waveY =
      Math.sin(angle * 1.65 + f * 7.5) * 0.068 * (1 - f * 0.5) +
      Math.cos(angle * 0.7 + f * 12) * 0.032;
    const y = THREE.MathUtils.clamp(
      THREE.MathUtils.lerp(cfg.baseY + 0.08, cfg.height - 0.14, f) + waveY,
      cfg.baseY + 0.04,
      cfg.height - 0.08
    );

    // Uneven depth weaving behind outer sprigs and peeking out crisply to tips
    const depthWave = 0.78 + 0.22 * Math.sin(angle * 2.3 + f * 13.0) + (rand() - 0.5) * 0.05;
    const r = Math.max(0.05, treeR * depthWave);
    wirePoints.push(new THREE.Vector3(Math.cos(angle) * r, y, Math.sin(angle) * r));
  }

  const wireCurve = new THREE.CatmullRomCurve3(wirePoints);
  const wireMesh = new THREE.Mesh(
    new THREE.TubeGeometry(wireCurve, 340, 0.0034, 5, false),
    new THREE.MeshStandardMaterial({ color: '#141a15', roughness: 0.85, metalness: 0.1 })
  );
  group.add(wireMesh);

  // Sample bulbs at uneven arc-length intervals along the wire + extra crown micro-bulbs
  const targetBulbs = 172;
  const bulbPositions = [];
  for (let b = 0; b < targetBulbs; b += 1) {
    const baseT = (b + 0.5) / targetBulbs;
    const jitterT = THREE.MathUtils.clamp(baseT + (rand() - 0.5) * (0.45 / targetBulbs), 0.01, 0.99);
    bulbPositions.push(wireCurve.getPointAt(jitterT));
  }
  // Extra delicate warm bulbs tucked around the upper crown & leader base so top sparkles evenly
  const crownBulbs = 14;
  for (let c = 0; c < crownBulbs; c += 1) {
    const f = 0.76 + (c / Math.max(1, crownBulbs - 1)) * 0.22;
    const a = c * 2.39996 + 0.4;
    const treeR =
      cfg.maxRadius * Math.pow(1 - f, species === 'spruce' ? 0.94 : species === 'pine' ? 0.78 : 0.88);
    const r = Math.max(0.06, treeR * (0.94 + (rand() - 0.5) * 0.14));
    const y = THREE.MathUtils.lerp(cfg.baseY + 0.08, cfg.height - 0.06, f);
    bulbPositions.push(new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r));
  }

  const socketGeo = new THREE.CylinderGeometry(0.004, 0.0046, 0.01, 6);
  const socketMat = new THREE.MeshStandardMaterial({ color: '#172119', roughness: 0.85 });
  const socketInst = new THREE.InstancedMesh(socketGeo, socketMat, bulbPositions.length);

  // Tiny warm ~2700K glass filament bulbs (moderate emissive so each stays crisp, no blown blob!)
  const bulbGeo = new THREE.SphereGeometry(0.0092, 8, 8);
  bulbGeo.scale(0.84, 1.38, 0.84);
  const bulbMat = new THREE.MeshStandardMaterial({
    color: '#ffe8cc',
    emissive: new THREE.Color('#FFC98A'),
    emissiveIntensity: 2.35,
    roughness: 0.22,
    metalness: 0.0,
    toneMapped: false,
  });
  const bulbInst = new THREE.InstancedMesh(bulbGeo, bulbMat, bulbPositions.length);

  const bulbBaseColors = bulbPositions.map(() => new THREE.Color('#FFC98A'));
  bulbPositions.forEach((p, idx) => {
    dummy.position.copy(p);
    dummy.rotation.set((rand() - 0.5) * 1.1, rand() * Math.PI * 2, (rand() - 0.5) * 1.1);
    dummy.scale.setScalar(0.92 + rand() * 0.2);
    dummy.updateMatrix();
    socketInst.setMatrixAt(idx, dummy.matrix);

    dummy.translateY(-0.009);
    dummy.updateMatrix();
    bulbInst.setMatrixAt(idx, dummy.matrix);
    bulbInst.setColorAt(idx, bulbBaseColors[idx]);
  });
  socketInst.instanceMatrix.needsUpdate = true;
  bulbInst.instanceMatrix.needsUpdate = true;
  if (bulbInst.instanceColor) bulbInst.instanceColor.needsUpdate = true;
  group.add(socketInst);
  group.add(bulbInst);

  // Soft, wide-spread decaying warm PointLights inside the tree (no bright hotspot patches!)
  const interiorLights = [];
  const lightLevels = [
    { y: 0.65, r: 0.48, angle: 0.4, intensity: 0.72 },
    { y: 0.75, r: 0.44, angle: 2.6, intensity: 0.68 },
    { y: 1.05, r: 0.36, angle: 4.5, intensity: 0.62 },
    { y: 1.38, r: 0.28, angle: 1.1, intensity: 0.52 },
    { y: 1.72, r: 0.2, angle: 3.4, intensity: 0.44 },
    { y: 2.08, r: 0.14, angle: 5.5, intensity: 0.36 },
    { y: 2.34, r: 0.14, angle: 1.8, intensity: 0.42 },
    { y: 2.52, r: 0.16, angle: 3.9, intensity: 0.42 },
    { y: 2.66, r: 0.18, angle: 0.5, intensity: 0.36 },
  ];
  for (const cfgL of lightLevels) {
    const pl = new THREE.PointLight('#FFC98A', cfgL.intensity, 4.4, 1.65);
    pl.position.set(
      Math.cos(cfgL.angle) * cfgL.r,
      Math.min(cfg.height + 0.04, cfgL.y),
      Math.sin(cfgL.angle) * cfgL.r
    );
    pl.userData.baseIntensity = cfgL.intensity;
    group.add(pl);
    interiorLights.push(pl);
  }

  return {
    group,
    branchAnchors,
    bulbInst,
    bulbMat,
    bulbPositions,
    interiorLights,
    needleCount: sprigMatrices.length * (cfg.pineTuft ? 11 : cfg.pairsPerSide * 3 + 1),
    spireTop: new THREE.Vector3(0, trunkHeight + 0.14, 0),
    speciesHeight: cfg.height,
  };
}
