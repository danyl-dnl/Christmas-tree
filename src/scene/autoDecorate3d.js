let nextId = 1;
export function makeOrnamentId() {
  nextId += 1;
  return `orn-${Date.now().toString(36)}-${nextId}`;
}

/**
 * Finds the best real branch anchor on the active tree matching normalized (tier, angle, distFrac).
 * Guarantees ornaments ALWAYS hang from real branch tips even after switching fir / spruce / pine.
 */
export function findNearestAnchor(anchors, tier, angle, distFrac = 0.85, excludeIndices = null) {
  let bestIdx = 0;
  let bestScore = Infinity;

  for (let i = 0; i < anchors.length; i += 1) {
    if (excludeIndices && excludeIndices.has(i)) continue;
    const a = anchors[i];
    const aAngle = Math.atan2(a.pos.z, a.pos.x);
    let dA = Math.abs(aAngle - angle);
    if (dA > Math.PI) dA = Math.PI * 2 - dA;
    const dT = Math.abs(a.tier - tier);
    const dR = Math.abs(a.distFrac - distFrac);
    const score = dT * 2.4 + dA * 0.55 + dR * 0.9;
    if (score < bestScore) {
      bestScore = score;
      bestIdx = i;
    }
  }
  return bestIdx;
}

const HEIRLOOM_PALETTE = [
  '#6E1F25', // oxblood
  '#A8843F', // aged brass
  '#e4ddd0', // warm cream ceramic
  '#9c666b', // muted rose glass
  '#b5924a', // champagne brass
  '#1F3A2E', // deep pine ceramic
  '#aeb4ba', // antique silver mercury
];

/**
 * Generates a natural, non-uniformly clustered set of heirloom ornaments:
 * - Larger mercury glass & ceramic baubles hang LOWER and slightly DEEPER
 * - Smaller brass bells, felt stars, hearts and cones hang HIGHER and near branch tips
 * - Leaves organic breathing room & clusters of 2–3 like a real styled tree
 */
export function generateCuratedDecorations(anchors, seedOffset = 0) {
  if (!anchors || anchors.length === 0) return [];
  const used = new Set();
  const items = [];

  const targetCount = Math.min(62, Math.max(46, Math.floor(anchors.length * 0.44)));

  // Place 6 velvet bows organically across the front/sides
  const bowTargets = [
    { tier: 0.72, angle: 0.35 },
    { tier: 0.56, angle: 1.55 },
    { tier: 0.42, angle: -0.45 },
    { tier: 0.62, angle: -2.1 },
    { tier: 0.3, angle: 2.3 },
    { tier: 0.48, angle: 0.9 },
  ];
  for (const bt of bowTargets) {
    const idx = findNearestAnchor(anchors, bt.tier, bt.angle, 0.9, used);
    used.add(idx);
    const a = anchors[idx];
    items.push({
      id: makeOrnamentId(),
      type: 'velvet-bow',
      color: '#6E1F25',
      scale: 1.28 + Math.random() * 0.2,
      tier: a.tier,
      angle: Math.atan2(a.pos.z, a.pos.x),
      distFrac: a.distFrac,
      tiltZ: (Math.random() - 0.5) * 0.12,
      yaw: Math.random() * Math.PI * 2,
    });
  }

  // Organic cluster centers wrapping all 360° around the tree
  const clusterCount = 19;
  for (let c = 0; c < clusterCount; c += 1) {
    const baseAngle = (c * 2.39996 + seedOffset) % (Math.PI * 2) - Math.PI;
    const baseTier = 0.08 + (c / clusterCount) * 0.78;
    const clusterSize = c < 11 ? 3 : 2;

    for (let k = 0; k < clusterSize; k += 1) {
      if (items.length >= targetCount) break;
      const tier = Math.min(0.92, Math.max(0.06, baseTier + (Math.random() - 0.5) * 0.12));
      const angle = baseAngle + (Math.random() - 0.5) * 0.48;
      // Larger baubles tuck slightly deeper lower down; smaller ornaments sit nearer outer tips
      const desiredDist = tier < 0.42 && k === 0 ? 0.72 : 0.9;
      const idx = findNearestAnchor(anchors, tier, angle, desiredDist, used);
      used.add(idx);
      const a = anchors[idx];

      let type;
      let color;
      let scale;

      if (tier < 0.36) {
        const pool = ['glass-bauble', 'ceramic-bauble', 'glass-drop', 'wood-pinecone'];
        type = pool[(c + k) % pool.length];
        color =
          type === 'wood-pinecone'
            ? '#8a623c'
            : type === 'ceramic-bauble'
            ? '#e4ddd0'
            : HEIRLOOM_PALETTE[(c + k) % HEIRLOOM_PALETTE.length];
        scale = 1.35 + Math.random() * 0.34; // larger lower!
      } else if (tier < 0.68) {
        const pool = ['glass-bauble', 'brass-bell', 'felt-heart', 'glass-drop', 'candy-cane', 'ceramic-bauble'];
        type = pool[(c * 2 + k) % pool.length];
        color =
          type === 'brass-bell'
            ? '#c29b4d'
            : type === 'felt-heart'
            ? '#8c2830'
            : type === 'candy-cane'
            ? '#8c1e26'
            : HEIRLOOM_PALETTE[(c + k * 2) % HEIRLOOM_PALETTE.length];
        scale = 1.2 + Math.random() * 0.26;
      } else {
        const pool = ['felt-star', 'brass-bell', 'double-bell', 'glass-bauble', 'wood-pinecone'];
        type = pool[(c + k) % pool.length];
        color =
          type === 'felt-star'
            ? '#e4ddd0'
            : type === 'brass-bell' || type === 'double-bell'
            ? '#c29b4d'
            : type === 'wood-pinecone'
            ? '#9a7048'
            : '#d2af62';
        scale = 0.98 + Math.random() * 0.22; // delicately smaller higher!
      }

      items.push({
        id: makeOrnamentId(),
        type,
        color,
        scale: Number(scale.toFixed(2)),
        tier: a.tier,
        angle: Math.atan2(a.pos.z, a.pos.x),
        distFrac: a.distFrac,
        tiltZ: (Math.random() - 0.5) * 0.16,
        yaw: Math.random() * Math.PI * 2,
      });
    }
  }

  return items;
}
