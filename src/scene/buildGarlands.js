import * as THREE from 'three';

/**
 * Generates gravity-draped garland geometry wrapping around actual outer branch tips
 * with authentic catenary swags (never flat rings or floating red tubes).
 */
export function buildGarlandMesh(style, colorHex, treeData) {
  const group = new THREE.Group();
  group.name = `garland-${style}`;
  if (!style || style === 'none' || !treeData?.branchAnchors?.length) {
    return group;
  }

  // Pick outer branch anchors grouped roughly by tier band
  const outer = treeData.branchAnchors.filter((a) => a.distFrac >= 0.72);
  const maxH = treeData.speciesHeight;

  // Build 4–5 uneven spiraling swags wrapping across actual branch positions
  const turns = 5.4;
  const totalWaypoints = 58;
  const swagPoints = [];

  for (let i = 0; i <= totalWaypoints; i += 1) {
    const u = i / totalWaypoints;
    const heightFrac = THREE.MathUtils.lerp(0.11, 0.86, u);
    const targetY = heightFrac * maxH;
    const angle = u * turns * Math.PI * 2 + 0.4;

    // Snap loosely to nearest outer branch radius around this angle & height
    let bestR = 0;
    let bestDist = Infinity;
    for (const a of outer) {
      const aAngle = Math.atan2(a.pos.z, a.pos.x);
      let dA = Math.abs(aAngle - (angle % (Math.PI * 2)));
      if (dA > Math.PI) dA = Math.PI * 2 - dA;
      const dY = Math.abs(a.pos.y - targetY);
      const score = dY * 2.2 + dA * 0.25;
      if (score < bestDist) {
        bestDist = score;
        bestR = a.radial;
      }
    }
    const r = Math.max(0.08, (bestR || (1 - heightFrac) * 0.92) * 0.94);

    // Authentic gravity catenary dip between attachment points (every 4th point stays pinned!)
    const segPhase = (i % 4) / 4;
    const sagAmount = Math.sin(segPhase * Math.PI) * 0.085 * (1 - heightFrac * 0.45);
    const y = targetY - sagAmount;

    swagPoints.push(new THREE.Vector3(Math.cos(angle) * r, y, Math.sin(angle) * r));
  }

  const curve = new THREE.CatmullRomCurve3(swagPoints);
  const color = new THREE.Color(colorHex);

  if (style === 'ribbon') {
    // Flat velvet fabric ribbon strip draped gently with gravity (rich matte sheen, never blown out!)
    const segs = 260;
    const halfW = 0.017;
    const positions = [];
    const normals = [];
    const uvs = [];
    const indices = [];

    const p = new THREE.Vector3();
    const out = new THREE.Vector3();
    const tan = new THREE.Vector3();
    const side = new THREE.Vector3();

    for (let i = 0; i <= segs; i += 1) {
      const t = i / segs;
      curve.getPointAt(t, p);
      curve.getTangentAt(t, tan);
      out.set(p.x, 0, p.z).normalize();
      side.crossVectors(tan, out).normalize();

      // Subtle natural ribbon twist along the drape
      const twist = Math.sin(t * 26) * 0.24;
      side.applyAxisAngle(tan, twist);

      const top = p.clone().addScaledVector(side, halfW);
      const bot = p.clone().addScaledVector(side, -halfW);
      positions.push(top.x, top.y, top.z, bot.x, bot.y, bot.z);
      normals.push(out.x, out.y, out.z, out.x, out.y, out.z);
      uvs.push(t * 18, 0, t * 18, 1);

      if (i < segs) {
        const k = i * 2;
        // Outward-facing CCW winding so normals face the room, not the interior bulbs
        indices.push(k, k + 2, k + 1, k + 1, k + 2, k + 3);
      }
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(indices);

    const mat = new THREE.MeshPhysicalMaterial({
      color: color.clone().multiplyScalar(0.85),
      roughness: 0.88,
      metalness: 0.0,
      sheen: 0.65,
      sheenRoughness: 0.62,
      sheenColor: color.clone().lerp(new THREE.Color('#ffe0c8'), 0.22),
      envMapIntensity: 0.45,
      side: THREE.DoubleSide,
    });
    const ribbon = new THREE.Mesh(geo, mat);
    ribbon.castShadow = true;
    ribbon.receiveShadow = true;
    group.add(ribbon);
  } else if (style === 'beads') {
    // Thin dark cord + instanced luminous glass/brass beads
    const cord = new THREE.Mesh(
      new THREE.TubeGeometry(curve, 220, 0.0018, 4, false),
      new THREE.MeshStandardMaterial({ color: '#3b3326', roughness: 0.8 })
    );
    group.add(cord);

    const beadCount = 310;
    const beadGeo = new THREE.SphereGeometry(0.0105, 8, 8);
    const beadMat = new THREE.MeshStandardMaterial({
      color,
      metalness: 0.84,
      roughness: 0.22,
      envMapIntensity: 1.35,
    });
    const inst = new THREE.InstancedMesh(beadGeo, beadMat, beadCount);
    const dummy = new THREE.Object3D();
    for (let i = 0; i < beadCount; i += 1) {
      const pt = curve.getPointAt(i / (beadCount - 1));
      dummy.position.copy(pt);
      // Alternating larger & smaller pearl/brass beads
      dummy.scale.setScalar(i % 4 === 0 ? 1.2 : 0.78);
      dummy.updateMatrix();
      inst.setMatrixAt(i, dummy.matrix);
    }
    inst.instanceMatrix.needsUpdate = true;
    inst.castShadow = true;
    group.add(inst);
  } else if (style === 'tinsel') {
    const core = new THREE.Mesh(
      new THREE.TubeGeometry(curve, 220, 0.0028, 5, false),
      new THREE.MeshStandardMaterial({
        color,
        metalness: 0.94,
        roughness: 0.2,
      })
    );
    group.add(core);

    const bristleCount = 520;
    const bristleGeo = new THREE.BoxGeometry(0.0018, 0.022, 0.0018);
    const bristleMat = new THREE.MeshStandardMaterial({
      color,
      metalness: 0.96,
      roughness: 0.16,
      envMapIntensity: 1.4,
    });
    const inst = new THREE.InstancedMesh(bristleGeo, bristleMat, bristleCount);
    const dummy = new THREE.Object3D();
    for (let i = 0; i < bristleCount; i += 1) {
      const t = i / (bristleCount - 1);
      const pt = curve.getPointAt(t);
      dummy.position.copy(pt);
      dummy.rotation.set(Math.sin(i * 3.1) * 1.1, i * 1.7, Math.cos(i * 2.3) * 1.1);
      dummy.scale.setScalar(0.8 + (i % 3) * 0.22);
      dummy.updateMatrix();
      inst.setMatrixAt(i, dummy.matrix);
    }
    inst.instanceMatrix.needsUpdate = true;
    group.add(inst);
  }

  return group;
}
