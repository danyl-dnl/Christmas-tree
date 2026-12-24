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

// Create a single 3D fanned cluster of slender tapered pine needles
// Merging 4 needles into one instance gives 4x visual richness per draw instance!
function createNeedleClusterGeometry(length, width, spreadDeg, count = 4) {
  const positions = [];
  const normals = [];
  const indices = [];
  let vOffset = 0;

  const spread = (spreadDeg * Math.PI) / 180;
  const dummy = new THREE.Object3D();
  const n = new THREE.Vector3();
  const p = new THREE.Vector3();

  for (let i = 0; i < count; i += 1) {
    const yaw = (i - (count - 1) / 2) * spread * 0.72;
    const pitch = (i % 2 === 0 ? 1 : -1) * spread * 0.28 + 0.14;
    const lenVar = length * (0.86 + (i % 3) * 0.1);
    const w = width * 0.5;

    dummy.rotation.set(pitch, yaw, 0);
    dummy.updateMatrix();

    // Slightly arched slender blade (2 segments -> 5 verts)
    const localPts = [
      [-w, 0, 0],
      [w, 0, 0],
      [-w * 0.72, lenVar * 0.06, lenVar * 0.52],
      [w * 0.72, lenVar * 0.06, lenVar * 0.52],
      [0, -lenVar * 0.02, lenVar],
    ];
    const localNorm = [0, 1, 0];

    for (const pt of localPts) {
      p.set(pt[0], pt[1], pt[2]).applyMatrix4(dummy.matrix);
      positions.push(p.x, p.y, p.z);
      n.set(localNorm[0], localNorm[1], localNorm[2]).transformDirection(dummy.matrix);
      normals.push(n.x, n.y, n.z);
    }

    indices.push(
      vOffset + 0, vOffset + 1, vOffset + 3,
      vOffset + 0, vOffset + 3, vOffset + 2,
      vOffset + 2, vOffset + 3, vOffset + 4
    );
    vOffset += 5;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

const SPECIES_CONFIG = {
  fir: {
    height: 2.7,
    baseY: 0.34,
    maxRadius: 0.96,
    whorls: 20,
    branchesPerWhorl: [10, 5],
    droop: 0.16,
    tipCurl: 0.24,
    needleLen: 0.076,
    needleWidth: 0.014,
    needleSpread: 46,
    needleCountPerTwig: 22,
    baseColors: ['#0f241b', '#173327', '#1f3a2e', '#284a3a'],
    seed: 101,
    irregularity: 0.17,
    spiralTurns: 11.5,
  },
  spruce: {
    height: 2.86,
    baseY: 0.3,
    maxRadius: 1.0,
    whorls: 22,
    branchesPerWhorl: [10, 5],
    droop: 0.44,
    tipCurl: 0.4,
    needleLen: 0.064,
    needleWidth: 0.012,
    needleSpread: 40,
    needleCountPerTwig: 22,
    baseColors: ['#0d201a', '#162f26', '#1f4034', '#295042'],
    seed: 202,
    irregularity: 0.21,
    spiralTurns: 12.2,
  },
  pine: {
    height: 2.6,
    baseY: 0.48,
    maxRadius: 0.94,
    whorls: 13,
    branchesPerWhorl: [7, 4],
    droop: 0.12,
    tipCurl: 0.3,
    needleLen: 0.108,
    needleWidth: 0.011,
    needleSpread: 58,
    needleCountPerTwig: 18,
    baseColors: ['#172818', '#223822', '#2d492d', '#3a5936'],
    seed: 303,
    irregularity: 0.28,
    spiralTurns: 8.6,
  },
};

export function buildTree(species = 'fir', options = {}) {
  const cfg = SPECIES_CONFIG[species] || SPECIES_CONFIG.fir;
  const rand = mulberry32(cfg.seed);
  const group = new THREE.Group();
  group.name = `tree-${species}`;

  const barkTex = createBarkTextures();
  const barkMat = new THREE.MeshStandardMaterial({
    map: barkTex.map,
    bumpMap: barkTex.bumpMap,
    bumpScale: 0.015,
    color: '#6b4e38',
    roughness: 0.95,
    metalness: 0.0,
  });

  // Slightly irregular tapered trunk
  const trunkHeight = cfg.height + 0.12;
  const trunkCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.06, 0),
    new THREE.Vector3((rand() - 0.5) * 0.03, trunkHeight * 0.33, (rand() - 0.5) * 0.03),
    new THREE.Vector3((rand() - 0.5) * 0.04, trunkHeight * 0.68, (rand() - 0.5) * 0.04),
    new THREE.Vector3(0, trunkHeight, 0),
  ]);

  const trunkSegs = 28;
  const trunkRadSegs = 10;
  const trunkGeo = new THREE.TubeGeometry(trunkCurve, trunkSegs, 1, trunkRadSegs, false);
  const tPos = trunkGeo.attributes.position;
  for (let i = 0; i <= trunkSegs; i += 1) {
    const t = i / trunkSegs;
    const center = trunkCurve.getPointAt(t);
    const radius = THREE.MathUtils.lerp(0.056, 0.008, Math.pow(t, 0.85));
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

  // Collect woody branch geometry transforms + needle instance transforms + hook anchors
  const branchMeshes = new THREE.Group();
  const needleMatrices = [];
  const needleColors = [];
  const branchAnchors = [];
  const wireAnchors = [];

  const colorPalette = cfg.baseColors.map((h) => new THREE.Color(h));
  const tempColor = new THREE.Color();
  const dummy = new THREE.Object3D();
  const upVec = new THREE.Vector3(0, 1, 0);

  const unitBranchGeo = new THREE.CylinderGeometry(0.004, 0.011, 1, 5);
  unitBranchGeo.translate(0, 0.5, 0);
  const branchPositions = [];

  const addWoodSegment = (a, b, rStart, rEnd) => {
    const dir = new THREE.Vector3().subVectors(b, a);
    const len = dir.length();
    if (len < 0.01) return;
    branchPositions.push({ a: a.clone(), b: b.clone(), r: (rStart + rEnd) * 0.5 });
  };

  for (let w = 0; w < cfg.whorls; w += 1) {
    const t = w / (cfg.whorls - 1); // 0 bottom, 1 top
    const whorlY = THREE.MathUtils.lerp(cfg.baseY, cfg.height - 0.14, t) + (rand() - 0.5) * 0.06;
    const baseRadius =
      cfg.maxRadius * Math.pow(1 - t, species === 'spruce' ? 0.94 : species === 'pine' ? 0.78 : 0.88);
    const count = Math.max(
      3,
      Math.round(THREE.MathUtils.lerp(cfg.branchesPerWhorl[0], cfg.branchesPerWhorl[1], t))
    );
    const angleOffset = w * 2.39996 + (rand() - 0.5) * 0.45; // golden angle whorl stagger

    for (let b = 0; b < count; b += 1) {
      // Natural irregular gap occasionally on pine
      if (species === 'pine' && t > 0.25 && rand() < 0.14) continue;

      const angle = angleOffset + (b / count) * Math.PI * 2 + (rand() - 0.5) * 0.34;
      const len = Math.max(0.14, baseRadius * (1 - cfg.irregularity * 0.5 + rand() * cfg.irregularity));
      const trunkPt = trunkCurve.getPointAt(Math.min(0.99, whorlY / trunkHeight));
      const dir2d = new THREE.Vector3(Math.cos(angle), 0, Math.sin(angle));

      // Create realistic curving woody limb
      const p0 = trunkPt.clone();
      const midDrop = -len * cfg.droop * (1 - t * 0.55);
      const sideBend = (rand() - 0.5) * len * 0.18;
      const perp = new THREE.Vector3(-dir2d.z, 0, dir2d.x);

      const p1 = p0
        .clone()
        .addScaledVector(dir2d, len * 0.38)
        .add(new THREE.Vector3(0, midDrop * 0.55, 0))
        .addScaledVector(perp, sideBend * 0.5);
      const p2 = p0
        .clone()
        .addScaledVector(dir2d, len * 0.72)
        .add(new THREE.Vector3(0, midDrop + len * cfg.tipCurl * 0.12, 0))
        .addScaledVector(perp, sideBend);
      const p3 = p0
        .clone()
        .addScaledVector(dir2d, len)
        .add(new THREE.Vector3(0, midDrop * 0.68 + len * cfg.tipCurl * 0.46, 0))
        .addScaledVector(perp, sideBend * 0.65);

      const limbCurve = new THREE.CatmullRomCurve3([p0, p1, p2, p3]);
      addWoodSegment(p0, p1, 0.015 * (1 - t * 0.6), 0.01 * (1 - t * 0.6));
      addWoodSegment(p1, p2, 0.01 * (1 - t * 0.6), 0.006 * (1 - t * 0.6));
      addWoodSegment(p2, p3, 0.006 * (1 - t * 0.6), 0.003);

      // Record ornament/garland hooks along outer 45%-92% of branch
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

      // Record inner/mid wire wraps for realistic lights buried inside the tree
      if (b % 2 === 0 && t > 0.05 && t < 0.95) {
        const wireFrac = 0.56 + rand() * 0.24;
        wireAnchors.push({
          pos: limbCurve.getPointAt(wireFrac),
          angle,
          y: limbCurve.getPointAt(wireFrac).y,
          tier: t,
        });
      }

      // Generate secondary side twigs + instanced needle clusters (dense near trunk for core fullness)
      const twigPairs = Math.max(3, Math.floor(len / 0.115));
      for (let s = 0; s <= twigPairs; s += 1) {
        const sf = 0.08 + (s / (twigPairs + 0.4)) * 0.9;
        const basePt = limbCurve.getPointAt(Math.min(0.99, sf));
        const tangent = limbCurve.getTangentAt(Math.min(0.99, sf)).normalize();

        const sides = s === twigPairs ? [0] : [-1, 1];
        for (const side of sides) {
          const twigLen = Math.max(0.08, len * (1 - sf * 0.52) * (0.3 + rand() * 0.2));
          const sideAngle = side * (0.56 + rand() * 0.32);
          const twigDir = tangent
            .clone()
            .applyAxisAngle(upVec, sideAngle)
            .add(new THREE.Vector3(0, 0.06 + cfg.tipCurl * 0.12 - cfg.droop * 0.15, 0))
            .normalize();
          const twigTip = basePt.clone().addScaledVector(twigDir, twigLen);

          if (twigLen > 0.09) {
            addWoodSegment(basePt, twigTip, 0.0042, 0.0018);
          }

          // Scatter needle clusters organically along this twig
          const clusters = Math.max(
            6,
            Math.round(cfg.needleCountPerTwig * (species === 'pine' && sf < 0.36 ? 0.5 : 0.78 + sf * 0.3))
          );
          for (let k = 0; k < clusters; k += 1) {
            const kf = k / clusters;
            const nPos = basePt.clone().lerp(twigTip, kf);
            nPos.x += (rand() - 0.5) * 0.026;
            nPos.y += (rand() - 0.5) * 0.022;
            nPos.z += (rand() - 0.5) * 0.026;

            const nDir = twigDir
              .clone()
              .applyAxisAngle(upVec, (rand() - 0.5) * 1.25)
              .add(new THREE.Vector3(0, (rand() - 0.42) * 0.72, 0))
              .normalize();

            dummy.position.copy(nPos);
            dummy.lookAt(nPos.clone().add(nDir));
            dummy.rotateZ(rand() * Math.PI * 2);
            const scale = 0.82 + rand() * 0.46;
            dummy.scale.set(scale, scale, scale * (0.85 + rand() * 0.3));
            dummy.updateMatrix();
            needleMatrices.push(dummy.matrix.clone());

            // Darker near inner trunk for lush core depth, brighter on outer tips
            const radFrac = Math.min(1, sf * 0.85 + kf * 0.32);
            const baseCol = colorPalette[Math.floor(rand() * colorPalette.length)];
            tempColor.copy(baseCol);
            const lum = 0.44 + radFrac * 0.58 + (rand() - 0.5) * 0.12;
            tempColor.multiplyScalar(lum);
            if (options.snowDusting && radFrac > 0.64 && nDir.y > 0.02 && rand() > 0.58) {
              tempColor.lerp(new THREE.Color('#c8d0d6'), 0.48);
            }
            needleColors.push(tempColor.clone());
          }
        }
      }
    }
  }

  // Leader spire at the very top
  const spireStart = trunkCurve.getPointAt(0.92);
  const spireEnd = new THREE.Vector3(0, trunkHeight + 0.16, 0);
  for (let i = 0; i < 36; i += 1) {
    const f = i / 36;
    const nPos = spireStart.clone().lerp(spireEnd, f);
    const a = i * 2.4;
    const nDir = new THREE.Vector3(Math.cos(a) * (1 - f * 0.6), 0.7 + f * 0.5, Math.sin(a) * (1 - f * 0.6)).normalize();
    dummy.position.copy(nPos);
    dummy.lookAt(nPos.clone().add(nDir));
    dummy.scale.setScalar(0.6 + (1 - f) * 0.4);
    dummy.updateMatrix();
    needleMatrices.push(dummy.matrix.clone());
    tempColor.copy(colorPalette[2]).multiplyScalar(0.85 + f * 0.25);
    needleColors.push(tempColor.clone());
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

  // Instanced needle clusters (5 blades per fan cluster for dense natural canopy)
  const needleGeo = createNeedleClusterGeometry(cfg.needleLen, cfg.needleWidth, cfg.needleSpread, 5);
  const needleMat = new THREE.MeshStandardMaterial({
    color: '#ffffff',
    roughness: 0.74,
    metalness: 0.02,
    side: THREE.DoubleSide,
  });
  const needleInst = new THREE.InstancedMesh(needleGeo, needleMat, needleMatrices.length);
  needleInst.castShadow = true;
  needleInst.receiveShadow = true;
  for (let i = 0; i < needleMatrices.length; i += 1) {
    needleInst.setMatrixAt(i, needleMatrices[i]);
    needleInst.setColorAt(i, needleColors[i]);
  }
  needleInst.instanceMatrix.needsUpdate = true;
  if (needleInst.instanceColor) needleInst.instanceColor.needsUpdate = true;
  group.add(needleInst);

  // Visible dark insulated wire spiraling INSIDE and around the branches + tiny 2700K bulbs
  const spiralTurns = cfg.spiralTurns;
  const wirePoints = [];
  const bulbPositions = [];
  const numWireSamples = 310;
  for (let i = 0; i <= numWireSamples; i += 1) {
    const f = i / numWireSamples; // 0 bottom, 1 top
    const y = THREE.MathUtils.lerp(cfg.baseY + 0.08, cfg.height - 0.14, f);
    const angle = f * spiralTurns * Math.PI * 2;
    const treeR =
      cfg.maxRadius * Math.pow(1 - f, species === 'spruce' ? 0.94 : species === 'pine' ? 0.78 : 0.88);
    // Wind organically IN AND OUT between branches so bulbs sit INSIDE the canopy!
    const depthWave = 0.62 + 0.25 * Math.sin(angle * 2.9 + f * 11.0);
    const r = Math.max(0.055, treeR * depthWave);
    const sag = -0.026 * Math.abs(Math.sin(angle * 2.5));
    const pt = new THREE.Vector3(Math.cos(angle) * r, y + sag, Math.sin(angle) * r);
    wirePoints.push(pt);
    if (i > 2 && i < numWireSamples - 2 && i % 2 === 0) {
      bulbPositions.push(pt.clone());
    }
  }

  const wireCurve = new THREE.CatmullRomCurve3(wirePoints);
  const wireMesh = new THREE.Mesh(
    new THREE.TubeGeometry(wireCurve, 220, 0.0042, 5, false),
    new THREE.MeshStandardMaterial({ color: '#141a15', roughness: 0.78, metalness: 0.15 })
  );
  group.add(wireMesh);

  // Tiny warm bulbs (~2700K) with dark green sockets
  const socketGeo = new THREE.CylinderGeometry(0.0046, 0.0052, 0.012, 6);
  const socketMat = new THREE.MeshStandardMaterial({ color: '#172119', roughness: 0.82 });
  const socketInst = new THREE.InstancedMesh(socketGeo, socketMat, bulbPositions.length);

  const bulbGeo = new THREE.SphereGeometry(0.0105, 8, 8);
  bulbGeo.scale(0.85, 1.35, 0.85);
  const bulbMat = new THREE.MeshStandardMaterial({
    color: '#ffe2ba',
    emissive: new THREE.Color('#FFC98A'),
    emissiveIntensity: 4.2,
    roughness: 0.25,
    metalness: 0.0,
    toneMapped: false,
  });
  const bulbInst = new THREE.InstancedMesh(bulbGeo, bulbMat, bulbPositions.length);

  // Store bulb base colors so lighting palettes work cleanly
  const bulbBaseColors = bulbPositions.map(() => new THREE.Color('#FFC98A'));
  bulbPositions.forEach((p, idx) => {
    dummy.position.copy(p);
    dummy.rotation.set((rand() - 0.5) * 0.9, rand() * Math.PI * 2, (rand() - 0.5) * 0.9);
    dummy.scale.setScalar(1);
    dummy.updateMatrix();
    socketInst.setMatrixAt(idx, dummy.matrix);

    dummy.translateY(-0.011);
    dummy.updateMatrix();
    bulbInst.setMatrixAt(idx, dummy.matrix);
    bulbInst.setColorAt(idx, bulbBaseColors[idx]);
  });
  socketInst.instanceMatrix.needsUpdate = true;
  bulbInst.instanceMatrix.needsUpdate = true;
  if (bulbInst.instanceColor) bulbInst.instanceColor.needsUpdate = true;
  group.add(socketInst);
  group.add(bulbInst);

  // Real decaying warm PointLights nestled INSIDE the tree canopy
  const interiorLights = [];
  const lightLevels = [
    { y: 0.88, r: 0.34, angle: 0.6, intensity: 1.85 },
    { y: 1.05, r: 0.32, angle: 2.9, intensity: 1.5 },
    { y: 1.38, r: 0.28, angle: 4.7, intensity: 1.55 },
    { y: 1.72, r: 0.24, angle: 1.2, intensity: 1.4 },
    { y: 2.08, r: 0.16, angle: 3.8, intensity: 1.15 },
    { y: 2.42, r: 0.08, angle: 0.0, intensity: 0.85 },
  ];
  for (const cfgL of lightLevels) {
    const pl = new THREE.PointLight('#FFC98A', cfgL.intensity, 4.2, 1.8);
    pl.position.set(
      Math.cos(cfgL.angle) * cfgL.r,
      Math.min(cfg.height - 0.22, cfgL.y),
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
    needleCount: needleMatrices.length * 5,
    spireTop: new THREE.Vector3(0, trunkHeight + 0.14, 0),
    speciesHeight: cfg.height,
  };
}
