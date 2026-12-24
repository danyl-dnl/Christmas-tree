import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {
  createPlasterTextures,
  createWoodFloorTextures,
  createLinenTextures,
  createWrappingPaperTextures,
  createExteriorNightTexture,
  createSoftSnowSprite,
} from './textures';

export function buildRoom(scene) {
  const roomGroup = new THREE.Group();
  roomGroup.name = 'living-room';

  const plasterTex = createPlasterTextures();
  const floorTex = createWoodFloorTextures();
  const linenTex = createLinenTextures('#8e8474', 8);
  const curtainTex = createLinenTextures('#ada393', 6);
  const extNightTex = createExteriorNightTexture();
  const snowSprite = createSoftSnowSprite();

  const plasterMat = new THREE.MeshStandardMaterial({
    color: '#ffffff',
    map: plasterTex.map,
    roughnessMap: plasterTex.roughnessMap,
    bumpMap: plasterTex.bumpMap,
    bumpScale: 0.008,
    roughness: 0.94,
    metalness: 0.0,
  });

  const trimMat = new THREE.MeshStandardMaterial({
    color: '#b8b0a2',
    roughness: 0.62,
    metalness: 0.02,
  });

  const darkBrassMat = new THREE.MeshStandardMaterial({
    color: '#8e6e35',
    roughness: 0.34,
    metalness: 0.88,
  });

  const floorMat = new THREE.MeshStandardMaterial({
    map: floorTex.map,
    roughnessMap: floorTex.roughnessMap,
    bumpMap: floorTex.bumpMap,
    bumpScale: 0.012,
    roughness: 0.56,
    metalness: 0.04,
  });

  const backZ = -1.55;
  const leftX = -2.15;
  const wallH = 4.4;
  const roomW = 9.0;
  const roomD = 8.5;

  // Floor
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(roomW, roomD), floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(1.2, 0, 1.5);
  floor.receiveShadow = true;
  roomGroup.add(floor);

  // Back plaster wall
  const backWall = new THREE.Mesh(new THREE.PlaneGeometry(roomW, wallH), plasterMat);
  backWall.position.set(leftX + roomW / 2, wallH / 2, backZ);
  backWall.receiveShadow = true;
  roomGroup.add(backWall);

  // Back baseboard with beveled top cap
  const baseH = 0.16;
  const backBase = new THREE.Mesh(new THREE.BoxGeometry(roomW, baseH, 0.032), trimMat);
  backBase.position.set(leftX + roomW / 2, baseH / 2, backZ + 0.016);
  backBase.receiveShadow = true;
  backBase.castShadow = true;
  roomGroup.add(backBase);

  const backBaseCap = new THREE.Mesh(new THREE.BoxGeometry(roomW, 0.028, 0.042), trimMat);
  backBaseCap.position.set(leftX + roomW / 2, baseH + 0.014, backZ + 0.021);
  roomGroup.add(backBaseCap);

  // Left wall with recessed window opening: z in [-0.88, 0.72], y in [0.68, 2.86]
  const winZ0 = -0.88;
  const winZ1 = 0.72;
  const winW = winZ1 - winZ0;
  const winCenterZ = (winZ0 + winZ1) / 2;
  const winY0 = 0.68;
  const winY1 = 2.86;
  const winH = winY1 - winY0;
  const winCenterY = (winY0 + winY1) / 2;
  const wallThick = 0.22;

  const leftWallGroup = new THREE.Group();
  const makeWallSeg = (depth, height, cz, cy) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(wallThick, height, depth), plasterMat);
    m.position.set(leftX - wallThick / 2, cy, cz);
    m.receiveShadow = true;
    // Do NOT cast hard rectangular shadow cutout across the back wall
    m.castShadow = false;
    leftWallGroup.add(m);
  };

  makeWallSeg(winZ0 - backZ, wallH, (backZ + winZ0) / 2, wallH / 2);
  const frontEnd = backZ + roomD;
  makeWallSeg(frontEnd - winZ1, wallH, (winZ1 + frontEnd) / 2, wallH / 2);
  makeWallSeg(winW, winY0, winCenterZ, winY0 / 2);
  makeWallSeg(winW, wallH - winY1, winCenterZ, (winY1 + wallH) / 2);
  roomGroup.add(leftWallGroup);

  // Left baseboard
  const leftBase = new THREE.Mesh(new THREE.BoxGeometry(0.032, baseH, roomD), trimMat);
  leftBase.position.set(leftX + 0.016, baseH / 2, backZ + roomD / 2);
  leftBase.receiveShadow = true;
  roomGroup.add(leftBase);

  const leftBaseCap = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.028, roomD), trimMat);
  leftBaseCap.position.set(leftX + 0.021, baseH + 0.014, backZ + roomD / 2);
  roomGroup.add(leftBaseCap);

  // Recessed outer casing & sill
  const casingThick = 0.048;
  const casingDepth = wallThick + 0.025;
  const sill = new THREE.Mesh(new THREE.BoxGeometry(wallThick + 0.09, 0.044, winW + 0.1), trimMat);
  sill.position.set(leftX - wallThick / 2 + 0.032, winY0 - 0.012, winCenterZ);
  sill.receiveShadow = true;
  roomGroup.add(sill);

  const header = new THREE.Mesh(new THREE.BoxGeometry(casingDepth, casingThick, winW + 0.12), trimMat);
  header.position.set(leftX - wallThick / 2 + 0.01, winY1 + 0.014, winCenterZ);
  roomGroup.add(header);

  const jambBack = new THREE.Mesh(new THREE.BoxGeometry(casingDepth, winH + 0.04, casingThick), trimMat);
  jambBack.position.set(leftX - wallThick / 2 + 0.01, winCenterY, winZ0 - 0.012);
  roomGroup.add(jambBack);

  const jambFront = new THREE.Mesh(new THREE.BoxGeometry(casingDepth, winH + 0.04, casingThick), trimMat);
  jambFront.position.set(leftX - wallThick / 2 + 0.01, winCenterY, winZ1 + 0.012);
  roomGroup.add(jambFront);

  // Inner sash frame — muntin bars terminate STRICTLY INSIDE these 4 rails!
  const sashX = leftX - wallThick + 0.065;
  const sashThick = 0.044;
  const sashDepth = 0.036;

  const sashTop = new THREE.Mesh(new THREE.BoxGeometry(sashDepth, sashThick, winW + 0.01), trimMat);
  sashTop.position.set(sashX, winY1 - sashThick / 2, winCenterZ);
  roomGroup.add(sashTop);

  const sashBot = new THREE.Mesh(new THREE.BoxGeometry(sashDepth, sashThick, winW + 0.01), trimMat);
  sashBot.position.set(sashX, winY0 + sashThick / 2, winCenterZ);
  roomGroup.add(sashBot);

  const sashLeft = new THREE.Mesh(new THREE.BoxGeometry(sashDepth, winH, sashThick), trimMat);
  sashLeft.position.set(sashX, winCenterY, winZ0 + sashThick / 2);
  roomGroup.add(sashLeft);

  const sashRight = new THREE.Mesh(new THREE.BoxGeometry(sashDepth, winH, sashThick), trimMat);
  sashRight.position.set(sashX, winCenterY, winZ1 - sashThick / 2);
  roomGroup.add(sashRight);

  // Interior muntin grid cleanly recessed inside the sash rails
  const innerSpanZ = winW - sashThick * 1.6;
  const innerSpanY = winH - sashThick * 1.6;
  const vMuntin = new THREE.Mesh(new THREE.BoxGeometry(0.022, innerSpanY, 0.024), trimMat);
  vMuntin.position.set(sashX, winCenterY, winCenterZ);
  roomGroup.add(vMuntin);

  [winY0 + winH * 0.34, winY0 + winH * 0.67].forEach((my) => {
    const hMuntin = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.022, innerSpanZ), trimMat);
    hMuntin.position.set(sashX, my, winCenterZ);
    roomGroup.add(hMuntin);
  });

  // Reflective window glass behind muntins
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: '#d8e6f5',
    transparent: true,
    opacity: 0.11,
    roughness: 0.08,
    metalness: 0.0,
    reflectivity: 0.9,
    clearcoat: 1.0,
    clearcoatRoughness: 0.06,
    side: THREE.DoubleSide,
  });
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(winW - 0.02, winH - 0.02), glassMat);
  glass.rotation.y = Math.PI / 2;
  glass.position.set(sashX - 0.015, winCenterY, winCenterZ);
  roomGroup.add(glass);

  // Exterior snowy winter night backdrop strictly outside the window
  const extBackdrop = new THREE.Mesh(
    new THREE.PlaneGeometry(winW + 1.8, winH + 1.6),
    new THREE.MeshBasicMaterial({ map: extNightTex })
  );
  extBackdrop.rotation.y = Math.PI / 2;
  extBackdrop.position.set(leftX - 1.65, winCenterY + 0.1, winCenterZ);
  roomGroup.add(extBackdrop);

  // Multi-depth falling snow strictly OUTSIDE the window (3 distinct size/opacity/speed layers!)
  const snowLayers = [];
  const layerConfigs = [
    { count: 130, xMin: -1.45, xMax: -1.1, size: 0.026, opacity: 0.36, speedMin: 0.12, speedMax: 0.18 },
    { count: 95, xMin: -1.05, xMax: -0.68, size: 0.048, opacity: 0.56, speedMin: 0.2, speedMax: 0.3 },
    { count: 55, xMin: -0.64, xMax: -0.36, size: 0.082, opacity: 0.42, speedMin: 0.32, speedMax: 0.46 },
  ];
  for (const lc of layerConfigs) {
    const pos = new Float32Array(lc.count * 3);
    const speeds = new Float32Array(lc.count);
    const phases = new Float32Array(lc.count);
    for (let i = 0; i < lc.count; i += 1) {
      pos[i * 3] = leftX + lc.xMin + Math.random() * (lc.xMax - lc.xMin);
      pos[i * 3 + 1] = winY0 - 0.1 + Math.random() * (winH + 0.5);
      pos[i * 3 + 2] = winZ0 - 0.3 + Math.random() * (winW + 0.6);
      speeds[i] = lc.speedMin + Math.random() * (lc.speedMax - lc.speedMin);
      phases[i] = Math.random() * Math.PI * 2;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const mat = new THREE.PointsMaterial({
      map: snowSprite,
      size: lc.size,
      transparent: true,
      opacity: lc.opacity,
      depthWrite: false,
      color: '#dce8f8',
    });
    const pts = new THREE.Points(geo, mat);
    roomGroup.add(pts);
    snowLayers.push({ geo, mat, speeds, phases, count: lc.count, baseOpacity: lc.opacity });
  }

  // Brass curtain rod with finials
  const rodY = winY1 + 0.16;
  const rodX = leftX + 0.155;
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.013, winW + 0.94, 12), darkBrassMat);
  rod.rotation.x = Math.PI / 2;
  rod.position.set(rodX, rodY, winCenterZ + 0.04);
  roomGroup.add(rod);

  const finialGeo = new THREE.SphereGeometry(0.024, 12, 10);
  [winZ0 - 0.43, winZ1 + 0.51].forEach((fz) => {
    const f = new THREE.Mesh(finialGeo, darkBrassMat);
    f.position.set(rodX, rodY, fz);
    roomGroup.add(f);
  });

  // Deeper, irregular gathered linen curtains touching & gently pooling at the floor
  const makeCurtainPanel = (cz, width, phaseSeed = 0) => {
    const height = rodY - 0.004; // goes all the way down to the oak floor!
    const cGeo = new THREE.PlaneGeometry(width, height, 40, 28);
    const pos = cGeo.attributes.position;
    for (let i = 0; i < pos.count; i += 1) {
      const u = pos.getX(i); // across width
      const v = pos.getY(i); // -height/2 (floor) .. +height/2 (rod)
      const normY = (v + height / 2) / height; // 0 floor .. 1 top

      // Combined irregular harmonic folds (deep organic pleats, not uniform ripples)
      const fold =
        Math.sin(u * 29 + phaseSeed) * 0.056 +
        Math.sin(u * 13 - phaseSeed * 1.4) * 0.032 +
        Math.cos(u * 47 + normY * 0.8 + phaseSeed) * 0.014;

      // Subtle gather pinch at top rings, relaxed & gently flared at floor
      const gatherScale = THREE.MathUtils.lerp(1.18, 0.88, normY);
      const bottomSpread = (1 - normY) * (1 - normY) * 0.06;
      const poolPush = normY < 0.04 ? (0.04 - normY) * 0.45 : 0;

      // Slight vertical hem sway so it feels naturally weighted
      const xU = u * gatherScale * (1 + bottomSpread);
      const zDepth = fold * (0.78 + (1 - normY) * 0.45) + poolPush;
      const yLift = normY < 0.01 ? -height / 2 + 0.004 : v;

      pos.setXYZ(i, xU, yLift, zDepth);
    }
    cGeo.computeVertexNormals();
    const mat = new THREE.MeshStandardMaterial({
      map: curtainTex.map,
      bumpMap: curtainTex.bumpMap,
      bumpScale: 0.01,
      roughness: 0.96,
      metalness: 0,
      side: THREE.DoubleSide,
    });
    const mesh = new THREE.Mesh(cGeo, mat);
    mesh.rotation.y = Math.PI / 2;
    mesh.position.set(rodX + 0.012, height / 2, cz);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    return mesh;
  };
  roomGroup.add(makeCurtainPanel(winZ0 - 0.24, 0.42, 0.5));
  roomGroup.add(makeCurtainPanel(winZ1 + 0.28, 0.48, 2.1));

  // Brass curtain rings
  const ringGeo = new THREE.TorusGeometry(0.02, 0.0032, 6, 14);
  const addRings = (cz, width, count) => {
    for (let i = 0; i < count; i += 1) {
      const f = count === 1 ? 0.5 : i / (count - 1);
      const r = new THREE.Mesh(ringGeo, darkBrassMat);
      r.position.set(rodX, rodY - 0.004, cz + (f - 0.5) * width * 0.84);
      roomGroup.add(r);
    }
  };
  addRings(winZ0 - 0.24, 0.42, 5);
  addRings(winZ1 + 0.28, 0.48, 6);

  // Subtle ceiling
  const ceiling = new THREE.Mesh(
    new THREE.PlaneGeometry(roomW, roomD),
    new THREE.MeshStandardMaterial({ color: '#6b655b', roughness: 0.96 })
  );
  ceiling.rotation.x = Math.PI / 2;
  ceiling.position.set(1.2, wallH, 1.5);
  roomGroup.add(ceiling);

  // Organic woven flax linen tree skirt with deep soft radial pleats & fabric weave
  const skirtDiscGeo = new THREE.RingGeometry(0.07, 0.88, 96, 16);
  const sp = skirtDiscGeo.attributes.position;
  for (let i = 0; i < sp.count; i += 1) {
    const x = sp.getX(i);
    const y = sp.getY(i);
    const r = Math.hypot(x, y);
    const theta = Math.atan2(y, x);
    const normR = r / 0.88;
    const pleatEnv = Math.sin(Math.min(1, normR) * Math.PI * 0.95);
    const fold =
      Math.sin(theta * 10 + 0.3) * 0.026 * pleatEnv +
      Math.cos(theta * 17 - 0.7) * 0.011 * pleatEnv +
      Math.sin(theta * 4 + 1.2) * 0.012;
    const edgeRuffle = normR > 0.78 ? Math.sin(theta * 9) * 0.028 + Math.cos(theta * 15) * 0.012 : 0;
    const nr = r + edgeRuffle;
    const baseDome = Math.pow(Math.max(0, 1 - normR), 1.45) * 0.068;
    sp.setXYZ(i, Math.cos(theta) * nr, Math.sin(theta) * nr, Math.max(0.005, baseDome + fold));
  }
  skirtDiscGeo.computeVertexNormals();

  const skirt = new THREE.Mesh(
    skirtDiscGeo,
    new THREE.MeshStandardMaterial({
      map: linenTex.map,
      bumpMap: linenTex.bumpMap,
      bumpScale: 0.022,
      roughness: 0.96,
      metalness: 0,
      side: THREE.DoubleSide,
    })
  );
  skirt.rotation.x = -Math.PI / 2;
  skirt.position.set(0, 0.005, 0);
  skirt.receiveShadow = true;
  roomGroup.add(skirt);

  // Cast-iron / aged brass stand collar
  const standBase = new THREE.Mesh(
    new THREE.CylinderGeometry(0.16, 0.21, 0.14, 24),
    new THREE.MeshStandardMaterial({ color: '#26231e', roughness: 0.52, metalness: 0.72 })
  );
  standBase.position.y = 0.07;
  standBase.castShadow = true;
  standBase.receiveShadow = true;
  roomGroup.add(standBase);

  const standRim = new THREE.Mesh(new THREE.TorusGeometry(0.165, 0.012, 10, 28), darkBrassMat);
  standRim.rotation.x = Math.PI / 2;
  standRim.position.y = 0.14;
  roomGroup.add(standRim);

  // --- GIFTS: rounded edges, creased paper texture, flat folded satin bows ---
  const giftsGroup = new THREE.Group();
  giftsGroup.name = 'gifts';

  const makeFlatRibbonBow = (ribbonMat, scale = 1) => {
    const bow = new THREE.Group();
    const ribWidth = 0.032 * scale;
    const ribThick = 0.0038 * scale;

    // 2 flat folded ribbon loops (left & right) using curved extruded/ribbon geometry
    [-1, 1].forEach((side) => {
      const shape = new THREE.Shape();
      shape.moveTo(0, 0);
      shape.bezierCurveTo(side * 0.035 * scale, 0.038 * scale, side * 0.095 * scale, 0.036 * scale, side * 0.092 * scale, 0.008 * scale);
      shape.bezierCurveTo(side * 0.088 * scale, -0.012 * scale, side * 0.03 * scale, -0.008 * scale, 0, 0);
      const loopGeo = new THREE.ExtrudeGeometry(shape, {
        depth: ribWidth,
        bevelEnabled: true,
        bevelThickness: 0.0015 * scale,
        bevelSize: 0.0015 * scale,
        bevelSegments: 2,
      });
      loopGeo.translate(0, 0, -ribWidth / 2);
      const mesh = new THREE.Mesh(loopGeo, ribbonMat);
      mesh.rotation.y = side * 0.16;
      mesh.rotation.z = side * -0.06;
      mesh.castShadow = true;
      bow.add(mesh);

      // Flat notched ribbon tail draped onto the lid
      const tailShape = new THREE.Shape();
      tailShape.moveTo(0, -ribWidth * 0.45);
      tailShape.lineTo(side * 0.095 * scale, -ribWidth * 0.45);
      tailShape.lineTo(side * 0.08 * scale, 0);
      tailShape.lineTo(side * 0.095 * scale, ribWidth * 0.45);
      tailShape.lineTo(0, ribWidth * 0.45);
      tailShape.closePath();
      const tailGeo = new THREE.ExtrudeGeometry(tailShape, { depth: ribThick, bevelEnabled: false });
      const tail = new THREE.Mesh(tailGeo, ribbonMat);
      tail.rotation.x = Math.PI / 2;
      tail.rotation.z = side * 0.42;
      tail.position.set(0, 0.004 * scale, 0);
      tail.castShadow = true;
      bow.add(tail);
    });

    // Neat flat center wrap knot
    const knot = new THREE.Mesh(
      new RoundedBoxGeometry(0.024 * scale, 0.018 * scale, ribWidth * 1.06, 2, 0.004 * scale),
      ribbonMat
    );
    knot.position.y = 0.009 * scale;
    knot.castShadow = true;
    bow.add(knot);
    return bow;
  };

  const makeGift = ({ w, h, d, x, z, rotY, paperHex, accentHex, ribbonHex, seed }) => {
    const g = new THREE.Group();
    const pTex = createWrappingPaperTextures(paperHex, accentHex, seed);
    const paperMat = new THREE.MeshStandardMaterial({
      map: pTex.map,
      bumpMap: pTex.bumpMap,
      bumpScale: 0.012,
      roughness: 0.84,
      metalness: 0.0,
    });
    const ribbonMat = new THREE.MeshStandardMaterial({
      color: ribbonHex,
      roughness: 0.44,
      metalness: 0.14,
    });

    // Softly rounded box corners (no harsh razor-sharp digital cubes!)
    const body = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, 0.014), paperMat);
    body.position.y = h / 2;
    body.castShadow = true;
    body.receiveShadow = true;
    g.add(body);

    const lidH = Math.max(0.036, h * 0.24);
    const lid = new THREE.Mesh(new RoundedBoxGeometry(w + 0.016, lidH, d + 0.016, 3, 0.012), paperMat);
    lid.position.y = h - lidH * 0.42 + 0.004;
    lid.castShadow = true;
    lid.receiveShadow = true;
    g.add(lid);

    // Satin fabric ribbon bands hugging the rounded lid
    const rw = Math.min(w, d) * 0.12;
    const ribA = new THREE.Mesh(
      new RoundedBoxGeometry(rw, h + 0.016, d + 0.022, 2, 0.004),
      ribbonMat
    );
    ribA.position.y = h / 2 + 0.004;
    ribA.castShadow = true;
    g.add(ribA);

    const ribB = new THREE.Mesh(
      new RoundedBoxGeometry(w + 0.022, h + 0.016, rw, 2, 0.004),
      ribbonMat
    );
    ribB.position.y = h / 2 + 0.004;
    ribB.castShadow = true;
    g.add(ribB);

    const bow = makeFlatRibbonBow(ribbonMat, Math.min(1.15, Math.max(0.75, rw / 0.028)));
    bow.position.y = h + 0.012;
    bow.rotation.y = 0.22;
    g.add(bow);

    g.position.set(x, 0.016, z);
    g.rotation.y = rotY;
    return g;
  };

  giftsGroup.add(
    makeGift({
      w: 0.36, h: 0.23, d: 0.3, x: -0.44, z: 0.44, rotY: 0.34,
      paperHex: '#6E1F25', accentHex: '#A8843F', ribbonHex: '#A8843F', seed: 12,
    }),
    makeGift({
      w: 0.26, h: 0.15, d: 0.22, x: -0.14, z: 0.61, rotY: -0.2,
      paperHex: '#d5cdc0', accentHex: '#1F3A2E', ribbonHex: '#1F3A2E', seed: 27,
    }),
    makeGift({
      w: 0.32, h: 0.26, d: 0.26, x: 0.42, z: 0.42, rotY: -0.42,
      paperHex: '#1F3A2E', accentHex: '#d4c39b', ribbonHex: '#A8843F', seed: 44,
    }),
    makeGift({
      w: 0.22, h: 0.13, d: 0.26, x: 0.2, z: 0.61, rotY: 0.16,
      paperHex: '#b49a7c', accentHex: '#6E1F25', ribbonHex: '#6E1F25', seed: 63,
    })
  );
  roomGroup.add(giftsGroup);

  scene.add(roomGroup);

  const updateSnow = (dt, time) => {
    let anySnowVisible = false;
    for (const layer of snowLayers) {
      if (layer.mat.opacity <= 0.004) continue;
      anySnowVisible = true;
      const posAttr = layer.geo.attributes.position;
      for (let i = 0; i < layer.count; i += 1) {
        let y = posAttr.getY(i) - layer.speeds[i] * dt;
        let z = posAttr.getZ(i) + Math.sin(time * 0.7 + layer.phases[i]) * 0.06 * dt;
        if (y < winY0 - 0.15) {
          y = winY1 + 0.35;
          z = winZ0 - 0.3 + Math.random() * (winW + 0.6);
        }
        posAttr.setY(i, y);
        posAttr.setZ(i, z);
      }
      posAttr.needsUpdate = true;
    }
    return anySnowVisible;
  };

  const dispose = () => {
    const texSet = new Set();
    roomGroup.traverse((obj) => {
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
  };

  return {
    roomGroup,
    giftsGroup,
    wallMat: plasterMat,
    floorMat,
    updateSnow,
    dispose,
    setWallColor: (hex) => plasterMat.color.set(hex),
    setShowGifts: (show) => {
      giftsGroup.visible = show;
    },
    setSnowOpacity: (mult) => {
      for (const l of snowLayers) {
        l.mat.opacity = l.baseOpacity * mult;
      }
    },
  };
}
