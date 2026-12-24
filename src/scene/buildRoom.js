import * as THREE from 'three';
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
  const linenTex = createLinenTextures('#8e8577');
  const curtainTex = createLinenTextures('#afa696');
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
    color: '#bdb6a8',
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

  // Room dimensions: tree sits at (0, 0, 0)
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

  // Left wall constructed around a recessed window opening
  // Window opening: z in [-0.88, 0.72], y in [0.68, 2.86]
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
    m.castShadow = true;
    leftWallGroup.add(m);
  };

  // Segment behind window (between backZ and winZ0)
  makeWallSeg(winZ0 - backZ, wallH, (backZ + winZ0) / 2, wallH / 2);
  // Segment in front of window (from winZ1 to backZ + roomD)
  const frontEnd = backZ + roomD;
  makeWallSeg(frontEnd - winZ1, wallH, (winZ1 + frontEnd) / 2, wallH / 2);
  // Below window
  makeWallSeg(winW, winY0, winCenterZ, winY0 / 2);
  // Above window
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

  // Window reveal casing & sill
  const casingThick = 0.045;
  const casingDepth = wallThick + 0.03;
  // Sill (tucked cleanly so it never clips the curtains)
  const sill = new THREE.Mesh(new THREE.BoxGeometry(wallThick + 0.09, 0.045, winW + 0.1), trimMat);
  sill.position.set(leftX - wallThick / 2 + 0.032, winY0 - 0.01, winCenterZ);
  sill.castShadow = false;
  sill.receiveShadow = true;
  roomGroup.add(sill);

  // Header & jamb frames
  const header = new THREE.Mesh(new THREE.BoxGeometry(casingDepth, casingThick, winW + 0.12), trimMat);
  header.position.set(leftX - wallThick / 2 + 0.01, winY1 + 0.012, winCenterZ);
  roomGroup.add(header);

  const jambBack = new THREE.Mesh(new THREE.BoxGeometry(casingDepth, winH + 0.04, casingThick), trimMat);
  jambBack.position.set(leftX - wallThick / 2 + 0.01, winCenterY, winZ0 - 0.01);
  roomGroup.add(jambBack);

  const jambFront = new THREE.Mesh(new THREE.BoxGeometry(casingDepth, winH + 0.04, casingThick), trimMat);
  jambFront.position.set(leftX - wallThick / 2 + 0.01, winCenterY, winZ1 + 0.01);
  roomGroup.add(jambFront);

  // Mullions / muntin bars (classic 2x3 sash grid; no harsh wall stripe shadow)
  const sashX = leftX - wallThick + 0.05;
  const vMuntin = new THREE.Mesh(new THREE.BoxGeometry(0.034, winH, 0.028), trimMat);
  vMuntin.position.set(sashX, winCenterY, winCenterZ);
  roomGroup.add(vMuntin);

  [winY0 + winH * 0.34, winY0 + winH * 0.67].forEach((my) => {
    const hMuntin = new THREE.Mesh(new THREE.BoxGeometry(0.034, 0.026, winW), trimMat);
    hMuntin.position.set(sashX, my, winCenterZ);
    roomGroup.add(hMuntin);
  });

  // Subtle reflective glass pane
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: '#d8e6f5',
    transparent: true,
    opacity: 0.12,
    roughness: 0.08,
    metalness: 0.0,
    reflectivity: 0.9,
    clearcoat: 1.0,
    clearcoatRoughness: 0.06,
    side: THREE.DoubleSide,
  });
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(winW, winH), glassMat);
  glass.rotation.y = Math.PI / 2;
  glass.position.set(sashX - 0.02, winCenterY, winCenterZ);
  roomGroup.add(glass);

  // Exterior snowy winter night backdrop strictly outside the window
  const extBackdrop = new THREE.Mesh(
    new THREE.PlaneGeometry(winW + 1.8, winH + 1.6),
    new THREE.MeshBasicMaterial({ map: extNightTex })
  );
  extBackdrop.rotation.y = Math.PI / 2;
  extBackdrop.position.set(leftX - 1.55, winCenterY + 0.1, winCenterZ);
  roomGroup.add(extBackdrop);

  // Soft falling snow strictly OUTSIDE the window (two depth layers for parallax softness)
  const snowCount = 210;
  const snowPositions = new Float32Array(snowCount * 3);
  const snowSpeeds = new Float32Array(snowCount);
  const snowPhases = new Float32Array(snowCount);
  for (let i = 0; i < snowCount; i += 1) {
    snowPositions[i * 3] = leftX - 0.38 - Math.random() * 1.1;
    snowPositions[i * 3 + 1] = winY0 - 0.1 + Math.random() * (winH + 0.5);
    snowPositions[i * 3 + 2] = winZ0 - 0.3 + Math.random() * (winW + 0.6);
    snowSpeeds[i] = 0.18 + Math.random() * 0.28;
    snowPhases[i] = Math.random() * Math.PI * 2;
  }
  const snowGeo = new THREE.BufferGeometry();
  snowGeo.setAttribute('position', new THREE.BufferAttribute(snowPositions, 3));
  const snowMat = new THREE.PointsMaterial({
    map: snowSprite,
    size: 0.056,
    transparent: true,
    opacity: 0.55,
    depthWrite: false,
    color: '#d4e4f7',
  });
  const exteriorSnow = new THREE.Points(snowGeo, snowMat);
  exteriorSnow.name = 'exterior-snow';
  roomGroup.add(exteriorSnow);

  // Pleated linen curtain hanging cleanly forward of the window sill
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, winW + 0.9, 12), darkBrassMat);
  rod.rotation.x = Math.PI / 2;
  rod.position.set(leftX + 0.145, winY1 + 0.14, winCenterZ + 0.04);
  roomGroup.add(rod);

  const finialGeo = new THREE.SphereGeometry(0.026, 12, 10);
  [winZ0 - 0.41, winZ1 + 0.49].forEach((fz) => {
    const f = new THREE.Mesh(finialGeo, darkBrassMat);
    f.position.set(leftX + 0.145, winY1 + 0.14, fz);
    roomGroup.add(f);
  });

  const makeCurtainPanel = (cz, width) => {
    const cGeo = new THREE.PlaneGeometry(width, winY1 + 0.12, 24, 18);
    const pos = cGeo.attributes.position;
    for (let i = 0; i < pos.count; i += 1) {
      const u = pos.getX(i);
      const v = pos.getY(i);
      const fold = Math.sin(u * 34) * 0.038 + Math.cos(u * 17) * 0.015;
      const drape = 1 + (0.5 - v / (winY1 + 0.12)) * 0.14;
      pos.setZ(i, fold * drape);
    }
    cGeo.computeVertexNormals();
    const mat = new THREE.MeshStandardMaterial({
      map: curtainTex.map,
      bumpMap: curtainTex.bumpMap,
      bumpScale: 0.008,
      roughness: 0.95,
      metalness: 0,
      side: THREE.DoubleSide,
    });
    const mesh = new THREE.Mesh(cGeo, mat);
    mesh.rotation.y = Math.PI / 2;
    mesh.position.set(leftX + 0.17, (winY1 + 0.12) / 2, cz);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    return mesh;
  };
  roomGroup.add(makeCurtainPanel(winZ0 - 0.23, 0.36));
  roomGroup.add(makeCurtainPanel(winZ1 + 0.26, 0.4));

  // Subtle ceiling corner shadow plane overhead
  const ceiling = new THREE.Mesh(
    new THREE.PlaneGeometry(roomW, roomD),
    new THREE.MeshStandardMaterial({ color: '#6b655b', roughness: 0.96 })
  );
  ceiling.rotation.x = Math.PI / 2;
  ceiling.position.set(1.2, wallH, 1.5);
  roomGroup.add(ceiling);

  // Subtle woven raw-flax tree skirt with organic ruffled edge & folds
  const skirtDiscGeo = new THREE.RingGeometry(0.06, 0.86, 72, 10);
  const sp = skirtDiscGeo.attributes.position;
  for (let i = 0; i < sp.count; i += 1) {
    const x = sp.getX(i);
    const y = sp.getY(i);
    const r = Math.hypot(x, y);
    const theta = Math.atan2(y, x);
    const fold =
      Math.sin(theta * 11 + 0.4) * 0.022 * Math.sin(Math.min(1, r / 0.82) * Math.PI) +
      Math.cos(theta * 5 - 0.8) * 0.012;
    const edgeWave = Math.sin(theta * 7) * 0.025 + Math.cos(theta * 13) * 0.01;
    const nr = r > 0.72 ? r + edgeWave : r;
    const lift = Math.max(0, 1 - r / 0.86) * 0.052 + fold;
    sp.setXYZ(i, Math.cos(theta) * nr, Math.sin(theta) * nr, Math.max(0.004, lift));
  }
  skirtDiscGeo.computeVertexNormals();

  const skirt = new THREE.Mesh(
    skirtDiscGeo,
    new THREE.MeshStandardMaterial({
      map: linenTex.map,
      bumpMap: linenTex.bumpMap,
      bumpScale: 0.016,
      roughness: 0.96,
      metalness: 0,
      side: THREE.DoubleSide,
    })
  );
  skirt.rotation.x = -Math.PI / 2;
  skirt.position.set(0, 0.004, 0);
  skirt.receiveShadow = true;
  skirt.castShadow = false;
  roomGroup.add(skirt);

  // Aged cast-iron / brass stand collar
  const standBase = new THREE.Mesh(
    new THREE.CylinderGeometry(0.16, 0.21, 0.14, 24),
    new THREE.MeshStandardMaterial({ color: '#26231e', roughness: 0.52, metalness: 0.72 })
  );
  standBase.position.y = 0.07;
  standBase.castShadow = true;
  standBase.receiveShadow = true;
  roomGroup.add(standBase);

  const standRim = new THREE.Mesh(
    new THREE.TorusGeometry(0.165, 0.012, 10, 28),
    darkBrassMat
  );
  standRim.rotation.x = Math.PI / 2;
  standRim.position.y = 0.14;
  roomGroup.add(standRim);

  // Realistic wrapped gifts with creased paper & fabric ribbons
  const giftsGroup = new THREE.Group();
  giftsGroup.name = 'gifts';

  const makeGift = ({ w, h, d, x, z, rotY, paperHex, accentHex, ribbonHex, seed }) => {
    const g = new THREE.Group();
    const pTex = createWrappingPaperTextures(paperHex, accentHex, seed);
    const paperMat = new THREE.MeshStandardMaterial({
      map: pTex.map,
      bumpMap: pTex.bumpMap,
      bumpScale: 0.008,
      roughness: 0.78,
      metalness: 0.02,
    });
    const ribbonMat = new THREE.MeshStandardMaterial({
      color: ribbonHex,
      roughness: 0.42,
      metalness: 0.12,
    });

    const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), paperMat);
    body.position.y = h / 2;
    body.castShadow = true;
    body.receiveShadow = true;
    g.add(body);

    // Subtle lid overhang
    const lid = new THREE.Mesh(new THREE.BoxGeometry(w + 0.018, h * 0.22, d + 0.018), paperMat);
    lid.position.y = h - h * 0.1 + 0.006;
    lid.castShadow = true;
    lid.receiveShadow = true;
    g.add(lid);

    // Ribbons
    const rw = Math.min(w, d) * 0.13;
    const ribA = new THREE.Mesh(new THREE.BoxGeometry(rw, h + 0.02, d + 0.026), ribbonMat);
    ribA.position.y = h / 2 + 0.004;
    ribA.castShadow = true;
    g.add(ribA);

    const ribB = new THREE.Mesh(new THREE.BoxGeometry(w + 0.026, h + 0.02, rw), ribbonMat);
    ribB.position.y = h / 2 + 0.004;
    ribB.castShadow = true;
    g.add(ribB);

    // Simple sculpted fabric bow loops on top
    const bowGroup = new THREE.Group();
    bowGroup.position.y = h + 0.018;
    const loopGeo = new THREE.TorusGeometry(rw * 1.15, rw * 0.24, 8, 18);
    for (let i = 0; i < 4; i += 1) {
      const loop = new THREE.Mesh(loopGeo, ribbonMat);
      loop.rotation.y = (i * Math.PI) / 2 + Math.PI / 4;
      loop.rotation.x = 0.55;
      loop.scale.set(1.25, 0.72, 0.7);
      loop.position.y = rw * 0.55;
      loop.castShadow = true;
      bowGroup.add(loop);
    }
    const knot = new THREE.Mesh(new THREE.SphereGeometry(rw * 0.42, 10, 8), ribbonMat);
    knot.scale.set(1, 0.65, 1);
    knot.position.y = rw * 0.22;
    bowGroup.add(knot);
    g.add(bowGroup);

    g.position.set(x, 0.018, z);
    g.rotation.y = rotY;
    return g;
  };

  giftsGroup.add(
    makeGift({
      w: 0.36, h: 0.24, d: 0.32, x: -0.44, z: 0.38, rotY: 0.36,
      paperHex: '#6E1F25', accentHex: '#A8843F', ribbonHex: '#A8843F', seed: 12,
    }),
    makeGift({
      w: 0.26, h: 0.16, d: 0.22, x: -0.14, z: 0.56, rotY: -0.22,
      paperHex: '#d5cdc0', accentHex: '#1F3A2E', ribbonHex: '#1F3A2E', seed: 27,
    }),
    makeGift({
      w: 0.32, h: 0.28, d: 0.26, x: 0.44, z: 0.34, rotY: -0.45,
      paperHex: '#1F3A2E', accentHex: '#d4c39b', ribbonHex: '#b79753', seed: 44,
    }),
    makeGift({
      w: 0.22, h: 0.14, d: 0.28, x: 0.22, z: 0.56, rotY: 0.18,
      paperHex: '#b89f82', accentHex: '#6E1F25', ribbonHex: '#6E1F25', seed: 63,
    })
  );
  roomGroup.add(giftsGroup);

  scene.add(roomGroup);

  const updateSnow = (dt, time) => {
    const posAttr = snowGeo.attributes.position;
    for (let i = 0; i < snowCount; i += 1) {
      let y = posAttr.getY(i) - snowSpeeds[i] * dt;
      let z = posAttr.getZ(i) + Math.sin(time * 0.8 + snowPhases[i]) * 0.08 * dt;
      if (y < winY0 - 0.15) {
        y = winY1 + 0.35;
        z = winZ0 - 0.3 + Math.random() * (winW + 0.6);
      }
      posAttr.setY(i, y);
      posAttr.setZ(i, z);
    }
    posAttr.needsUpdate = true;
  };

  return {
    roomGroup,
    giftsGroup,
    exteriorSnow,
    snowMat,
    wallMat: plasterMat,
    floorMat,
    updateSnow,
    setWallColor: (hex) => plasterMat.color.set(hex),
    setShowGifts: (show) => {
      giftsGroup.visible = show;
    },
  };
}
