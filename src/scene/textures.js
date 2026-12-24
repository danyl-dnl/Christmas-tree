import * as THREE from 'three';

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

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

function periodicNoise2D(w, h, cellsX, cellsY, seed) {
  const rand = mulberry32(seed);
  const grid = new Float32Array(cellsX * cellsY);
  for (let i = 0; i < grid.length; i += 1) grid[i] = rand();

  const out = new Float32Array(w * h);
  for (let y = 0; y < h; y += 1) {
    const fy = (y / h) * cellsY;
    const iy0 = Math.floor(fy) % cellsY;
    const iy1 = (iy0 + 1) % cellsY;
    const ty = fy - Math.floor(fy);
    const sy = ty * ty * (3 - 2 * ty);
    for (let x = 0; x < w; x += 1) {
      const fx = (x / w) * cellsX;
      const ix0 = Math.floor(fx) % cellsX;
      const ix1 = (ix0 + 1) % cellsX;
      const tx = fx - Math.floor(fx);
      const sx = tx * tx * (3 - 2 * tx);
      const a = grid[iy0 * cellsX + ix0];
      const b = grid[iy0 * cellsX + ix1];
      const c = grid[iy1 * cellsX + ix0];
      const d = grid[iy1 * cellsX + ix1];
      const top = a + (b - a) * sx;
      const bot = c + (d - c) * sx;
      out[y * w + x] = top + (bot - top) * sy;
    }
  }
  return out;
}

export function createPlasterTextures() {
  const size = 512;
  const cMap = makeCanvas(size, size);
  const cRough = makeCanvas(size, size);
  const cBump = makeCanvas(size, size);
  const ctxM = cMap.getContext('2d');
  const ctxR = cRough.getContext('2d');
  const ctxB = cBump.getContext('2d');

  // Fully periodic noise — zero tile seams
  const n1 = periodicNoise2D(size, size, 5, 5, 11);
  const n2 = periodicNoise2D(size, size, 14, 14, 23);
  const n3 = periodicNoise2D(size, size, 48, 48, 41);

  const imgM = ctxM.createImageData(size, size);
  const imgR = ctxR.createImageData(size, size);
  const imgB = ctxB.createImageData(size, size);

  // Subtle limewash plaster #8C8577 (140, 133, 119)
  for (let i = 0; i < size * size; i += 1) {
    const v = n1[i] * 0.52 + n2[i] * 0.3 + n3[i] * 0.18;
    const delta = (v - 0.5) * 18;
    const grain = (n3[i] - 0.5) * 5;
    const r = Math.min(255, Math.max(0, 140 + delta + grain));
    const g = Math.min(255, Math.max(0, 133 + delta * 0.96 + grain));
    const b = Math.min(255, Math.max(0, 119 + delta * 0.92 + grain));
    const p = i * 4;
    imgM.data[p] = r;
    imgM.data[p + 1] = g;
    imgM.data[p + 2] = b;
    imgM.data[p + 3] = 255;

    const rough = Math.min(255, Math.max(0, 228 + (v - 0.5) * 26));
    imgR.data[p] = imgR.data[p + 1] = imgR.data[p + 2] = rough;
    imgR.data[p + 3] = 255;

    const bump = Math.min(255, Math.max(0, 128 + (n2[i] - 0.5) * 34 + (n3[i] - 0.5) * 38));
    imgB.data[p] = imgB.data[p + 1] = imgB.data[p + 2] = bump;
    imgB.data[p + 3] = 255;
  }

  ctxM.putImageData(imgM, 0, 0);
  ctxR.putImageData(imgR, 0, 0);
  ctxB.putImageData(imgB, 0, 0);

  const map = new THREE.CanvasTexture(cMap);
  const roughnessMap = new THREE.CanvasTexture(cRough);
  const bumpMap = new THREE.CanvasTexture(cBump);
  map.colorSpace = THREE.SRGBColorSpace;
  [map, roughnessMap, bumpMap].forEach((t) => {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(1.6, 1.1);
    t.anisotropy = 4;
  });
  return { map, roughnessMap, bumpMap };
}

export function createWoodFloorTextures() {
  const size = 1024;
  const cMap = makeCanvas(size, size);
  const cRough = makeCanvas(size, size);
  const cBump = makeCanvas(size, size);
  const ctxM = cMap.getContext('2d');
  const ctxR = cRough.getContext('2d');
  const ctxB = cBump.getContext('2d');

  const rand = mulberry32(2026);
  const plankCount = 8;
  const plankH = size / plankCount;

  ctxM.fillStyle = '#38271b';
  ctxM.fillRect(0, 0, size, size);
  ctxR.fillStyle = '#d0d0d0';
  ctxR.fillRect(0, 0, size, size);
  ctxB.fillStyle = '#202020';
  ctxB.fillRect(0, 0, size, size);

  for (let row = 0; row < plankCount; row += 1) {
    const y = row * plankH;
    const joint = Math.floor((0.18 + rand() * 0.64) * size);
    const segments = [
      { x: 0, w: joint },
      { x: joint, w: size - joint },
    ];

    for (const seg of segments) {
      // Rich warm aged oak tones
      const toneShift = (rand() - 0.5) * 26;
      const baseR = Math.round(92 + toneShift);
      const baseG = Math.round(67 + toneShift * 0.78);
      const baseB = Math.round(45 + toneShift * 0.58);

      ctxM.save();
      ctxM.beginPath();
      ctxM.rect(seg.x + 1.5, y + 1.5, seg.w - 3, plankH - 3);
      ctxM.clip();

      ctxM.fillStyle = `rgb(${baseR},${baseG},${baseB})`;
      ctxM.fillRect(seg.x, y, seg.w, plankH);

      // Grain streaks
      const streakCount = 46;
      for (let s = 0; s < streakCount; s += 1) {
        const sy = y + rand() * plankH;
        const dark = rand() > 0.32;
        ctxM.strokeStyle = dark
          ? `rgba(38, 24, 15, ${0.08 + rand() * 0.22})`
          : `rgba(148, 114, 78, ${0.06 + rand() * 0.14})`;
        ctxM.lineWidth = 0.8 + rand() * 2.8;
        ctxM.beginPath();
        ctxM.moveTo(seg.x, sy);
        const wave = (rand() - 0.5) * 14;
        ctxM.bezierCurveTo(
          seg.x + seg.w * 0.33,
          sy + wave,
          seg.x + seg.w * 0.66,
          sy - wave * 0.6,
          seg.x + seg.w,
          sy + (rand() - 0.5) * 8
        );
        ctxM.stroke();
      }

      // Occasional knot
      if (rand() > 0.6) {
        const kx = seg.x + 40 + rand() * (seg.w - 80);
        const ky = y + 20 + rand() * (plankH - 40);
        const kr = 5 + rand() * 9;
        const grad = ctxM.createRadialGradient(kx, ky, 1, kx, ky, kr * 2);
        grad.addColorStop(0, 'rgba(28, 17, 10, 0.72)');
        grad.addColorStop(0.5, 'rgba(54, 34, 20, 0.38)');
        grad.addColorStop(1, 'rgba(54, 34, 20, 0)');
        ctxM.fillStyle = grad;
        ctxM.beginPath();
        ctxM.ellipse(kx, ky, kr * 2.2, kr * 0.9, (rand() - 0.5) * 0.15, 0, Math.PI * 2);
        ctxM.fill();
      }

      // Subtle bevel edge shadow
      ctxM.strokeStyle = 'rgba(18, 11, 7, 0.45)';
      ctxM.lineWidth = 3;
      ctxM.strokeRect(seg.x + 1.5, y + 1.5, seg.w - 3, plankH - 3);
      ctxM.restore();

      // Satin roughness per plank (0.34–0.54 range)
      const rVal = Math.round(92 + rand() * 44);
      ctxR.fillStyle = `rgb(${rVal},${rVal},${rVal})`;
      ctxR.fillRect(seg.x + 2, y + 2, seg.w - 4, plankH - 4);
      // Slightly rougher grain lines
      ctxR.strokeStyle = 'rgba(185,185,185,0.22)';
      ctxR.lineWidth = 1.5;
      for (let g = 0; g < 18; g += 1) {
        const gy = y + 4 + rand() * (plankH - 8);
        ctxR.beginPath();
        ctxR.moveTo(seg.x, gy);
        ctxR.lineTo(seg.x + seg.w, gy + (rand() - 0.5) * 6);
        ctxR.stroke();
      }

      // Raised plank surface in bump map
      ctxB.fillStyle = '#c8c8c8';
      ctxB.fillRect(seg.x + 2, y + 2, seg.w - 4, plankH - 4);
    }
  }

  const map = new THREE.CanvasTexture(cMap);
  const roughnessMap = new THREE.CanvasTexture(cRough);
  const bumpMap = new THREE.CanvasTexture(cBump);
  map.colorSpace = THREE.SRGBColorSpace;
  [map, roughnessMap, bumpMap].forEach((t) => {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(3.2, 3.2);
    t.anisotropy = 8;
  });
  return { map, roughnessMap, bumpMap };
}

export function createBarkTextures() {
  const w = 256;
  const h = 512;
  const cMap = makeCanvas(w, h);
  const cBump = makeCanvas(w, h);
  const ctxM = cMap.getContext('2d');
  const ctxB = cBump.getContext('2d');
  const rand = mulberry32(414);

  ctxM.fillStyle = '#38251a';
  ctxM.fillRect(0, 0, w, h);
  ctxB.fillStyle = '#505050';
  ctxB.fillRect(0, 0, w, h);

  for (let i = 0; i < 240; i += 1) {
    const x = rand() * w;
    const y = rand() * h;
    const len = 30 + rand() * 140;
    const thick = 2 + rand() * 7;
    const dark = rand() > 0.4;
    ctxM.strokeStyle = dark
      ? `rgba(22, 13, 8, ${0.35 + rand() * 0.45})`
      : `rgba(88, 60, 42, ${0.25 + rand() * 0.35})`;
    ctxM.lineWidth = thick;
    ctxM.beginPath();
    ctxM.moveTo(x, y);
    ctxM.quadraticCurveTo(x + (rand() - 0.5) * 14, y + len * 0.5, x + (rand() - 0.5) * 10, y + len);
    ctxM.stroke();

    ctxB.strokeStyle = dark ? '#202020' : '#d8d8d8';
    ctxB.lineWidth = thick * 0.85;
    ctxB.beginPath();
    ctxB.moveTo(x, y);
    ctxB.quadraticCurveTo(x + (rand() - 0.5) * 14, y + len * 0.5, x + (rand() - 0.5) * 10, y + len);
    ctxB.stroke();
  }

  const map = new THREE.CanvasTexture(cMap);
  const bumpMap = new THREE.CanvasTexture(cBump);
  map.colorSpace = THREE.SRGBColorSpace;
  [map, bumpMap].forEach((t) => {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(2, 4);
    t.anisotropy = 4;
  });
  return { map, bumpMap };
}

export function createLinenTextures(baseHex = '#cfc7b8', repeat = 6) {
  const size = 512;
  const cMap = makeCanvas(size, size);
  const cBump = makeCanvas(size, size);
  const ctxM = cMap.getContext('2d');
  const ctxB = cBump.getContext('2d');
  const rand = mulberry32(77);

  ctxM.fillStyle = baseHex;
  ctxM.fillRect(0, 0, size, size);
  ctxB.fillStyle = '#808080';
  ctxB.fillRect(0, 0, size, size);

  // Authentic warp & weft woven linen threads
  for (let i = 0; i < size; i += 4) {
    const shadeW = rand() * 0.12 + 0.04;
    ctxM.fillStyle = i % 8 === 0 ? `rgba(255,248,236,${shadeW})` : `rgba(42,36,28,${shadeW})`;
    ctxM.fillRect(0, i, size, 2);
    const shadeH = rand() * 0.11 + 0.04;
    ctxM.fillStyle = i % 8 === 0 ? `rgba(255,248,236,${shadeH})` : `rgba(42,36,28,${shadeH})`;
    ctxM.fillRect(i, 0, 2, size);

    // Basket-weave bump height variation
    ctxB.fillStyle = i % 8 === 0 ? '#b8b8b8' : '#585858';
    ctxB.fillRect(0, i, size, 2);
    ctxB.fillStyle = i % 8 === 0 ? '#5a5a5a' : '#b2b2b2';
    ctxB.fillRect(i, 0, 2, size);
  }

  // Subtle organic slubs
  for (let s = 0; s < 160; s += 1) {
    const horiz = rand() > 0.5;
    const x = rand() * size;
    const y = rand() * size;
    const len = 14 + rand() * 48;
    ctxM.fillStyle = rand() > 0.5 ? 'rgba(255,250,240,0.08)' : 'rgba(50,42,32,0.09)';
    if (horiz) ctxM.fillRect(x, y, len, 1.5);
    else ctxM.fillRect(x, y, 1.5, len);
  }

  const map = new THREE.CanvasTexture(cMap);
  const bumpMap = new THREE.CanvasTexture(cBump);
  map.colorSpace = THREE.SRGBColorSpace;
  [map, bumpMap].forEach((t) => {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(repeat, repeat);
    t.anisotropy = 4;
  });
  return { map, bumpMap };
}

export function createWrappingPaperTextures(baseHex, accentHex, seed = 1) {
  const size = 512;
  const cMap = makeCanvas(size, size);
  const cBump = makeCanvas(size, size);
  const ctxM = cMap.getContext('2d');
  const ctxB = cBump.getContext('2d');
  const rand = mulberry32(seed);

  ctxM.fillStyle = baseHex;
  ctxM.fillRect(0, 0, size, size);
  ctxB.fillStyle = '#808080';
  ctxB.fillRect(0, 0, size, size);

  // Subtle matte paper tooth & cotton fibers
  for (let i = 0; i < 2400; i += 1) {
    const x = rand() * size;
    const y = rand() * size;
    ctxM.fillStyle = rand() > 0.5 ? 'rgba(255,250,240,0.055)' : 'rgba(0,0,0,0.065)';
    ctxM.fillRect(x, y, 1 + rand() * 2.5, 1);
    ctxB.fillStyle = rand() > 0.5 ? '#969696' : '#6c6c6c';
    ctxB.fillRect(x, y, 2, 1);
  }

  // Folded-edge corner crease shadows around border
  const border = ctxM.createLinearGradient(0, 0, 0, 32);
  border.addColorStop(0, 'rgba(0,0,0,0.18)');
  border.addColorStop(1, 'rgba(0,0,0,0)');
  ctxM.fillStyle = border;
  ctxM.fillRect(0, 0, size, 32);

  // Crisp realistic wrapping creases & subtle wrinkles
  for (let i = 0; i < 20; i += 1) {
    const x1 = rand() * size;
    const y1 = rand() * size;
    const x2 = x1 + (rand() - 0.5) * 180;
    const y2 = y1 + (rand() - 0.5) * 180;
    // Highlight + shadow pair sells real paper crease!
    ctxM.strokeStyle = 'rgba(0,0,0,0.1)';
    ctxM.lineWidth = 1.6;
    ctxM.beginPath();
    ctxM.moveTo(x1, y1);
    ctxM.lineTo(x2, y2);
    ctxM.stroke();

    ctxM.strokeStyle = 'rgba(255,250,240,0.07)';
    ctxM.lineWidth = 1.2;
    ctxM.beginPath();
    ctxM.moveTo(x1 + 1.5, y1 + 1.5);
    ctxM.lineTo(x2 + 1.5, y2 + 1.5);
    ctxM.stroke();

    ctxB.strokeStyle = '#4f4f4f';
    ctxB.lineWidth = 2.2;
    ctxB.beginPath();
    ctxB.moveTo(x1, y1);
    ctxB.lineTo(x2, y2);
    ctxB.stroke();
    ctxB.strokeStyle = '#a8a8a8';
    ctxB.lineWidth = 1.2;
    ctxB.beginPath();
    ctxB.moveTo(x1 + 2, y1 + 2);
    ctxB.lineTo(x2 + 2, y2 + 2);
    ctxB.stroke();
  }

  // Understated woven pinstripe / herringbone print
  if (accentHex) {
    ctxM.strokeStyle = accentHex;
    ctxM.globalAlpha = 0.2;
    ctxM.lineWidth = 1.5;
    for (let x = -size; x < size * 2; x += 26) {
      ctxM.beginPath();
      ctxM.moveTo(x, 0);
      ctxM.lineTo(x + size, size);
      ctxM.stroke();
    }
    ctxM.globalAlpha = 0.08;
    for (let x = -size; x < size * 2; x += 52) {
      ctxM.beginPath();
      ctxM.moveTo(x, size);
      ctxM.lineTo(x + size, 0);
      ctxM.stroke();
    }
    ctxM.globalAlpha = 1;
  }

  const map = new THREE.CanvasTexture(cMap);
  const bumpMap = new THREE.CanvasTexture(cBump);
  map.colorSpace = THREE.SRGBColorSpace;
  [map, bumpMap].forEach((t) => {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.anisotropy = 4;
  });
  return { map, bumpMap };
}

export function createExteriorNightTexture() {
  const w = 512;
  const h = 768;
  const c = makeCanvas(w, h);
  const ctx = c.getContext('2d');
  const rand = mulberry32(31415);

  // Soft overcast winter night sky
  const sky = ctx.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, '#07101e');
  sky.addColorStop(0.38, '#132238');
  sky.addColorStop(0.68, '#203551');
  sky.addColorStop(1, '#19293f');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);

  // Soft diffused moon glow behind winter clouds
  const moonGlow = ctx.createRadialGradient(w * 0.4, h * 0.24, 18, w * 0.4, h * 0.24, 240);
  moonGlow.addColorStop(0, 'rgba(220, 234, 255, 0.24)');
  moonGlow.addColorStop(0.5, 'rgba(135, 170, 215, 0.1)');
  moonGlow.addColorStop(1, 'rgba(18, 32, 54, 0)');
  ctx.fillStyle = moonGlow;
  ctx.fillRect(0, 0, w, h);

  // Soft drifting overcast cloud bands
  ctx.filter = 'blur(14px)';
  ctx.fillStyle = 'rgba(162, 188, 224, 0.09)';
  for (let i = 0; i < 6; i += 1) {
    ctx.beginPath();
    ctx.ellipse(rand() * w, h * (0.12 + i * 0.08), 110 + rand() * 140, 22 + rand() * 24, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.filter = 'none';

  // Far hazy hillside
  ctx.fillStyle = '#1e314b';
  ctx.beginPath();
  ctx.moveTo(0, h * 0.56);
  ctx.quadraticCurveTo(w * 0.3, h * 0.48, w * 0.62, h * 0.55);
  ctx.quadraticCurveTo(w * 0.85, h * 0.58, w, h * 0.52);
  ctx.lineTo(w, h);
  ctx.lineTo(0, h);
  ctx.closePath();
  ctx.fill();

  // Far softly blurred tree line for atmospheric depth
  ctx.filter = 'blur(4px)';
  for (let i = 0; i < 24; i += 1) {
    const tx = rand() * w;
    const baseY = h * (0.58 + rand() * 0.1);
    const th = 70 + rand() * 125;
    const tw = 26 + rand() * 38;
    ctx.fillStyle = `rgba(14, 24, 39, ${0.42 + rand() * 0.3})`;
    ctx.beginPath();
    ctx.moveTo(tx, baseY - th);
    ctx.lineTo(tx - tw * 0.5, baseY);
    ctx.lineTo(tx + tw * 0.5, baseY);
    ctx.closePath();
    ctx.fill();
  }
  ctx.filter = 'none';

  // Low winter mist ribbon separating far and mid trees
  const mist = ctx.createLinearGradient(0, h * 0.52, 0, h * 0.72);
  mist.addColorStop(0, 'rgba(130, 160, 200, 0)');
  mist.addColorStop(0.55, 'rgba(145, 175, 214, 0.14)');
  mist.addColorStop(1, 'rgba(130, 160, 200, 0)');
  ctx.fillStyle = mist;
  ctx.fillRect(0, h * 0.52, w, h * 0.22);

  // Midground snow-laden pine silhouettes (soft out-of-focus edges)
  ctx.filter = 'blur(2.2px)';
  for (let i = 0; i < 14; i += 1) {
    const tx = rand() * w;
    const baseY = h * (0.64 + rand() * 0.1);
    const th = 115 + rand() * 155;
    const tw = 44 + rand() * 52;
    ctx.fillStyle = `rgba(9, 18, 30, ${0.65 + rand() * 0.25})`;
    for (let tier = 0; tier < 5; tier += 1) {
      const ty = baseY - th * (0.14 + tier * 0.17);
      const cw = tw * (1 - tier * 0.16);
      ctx.beginPath();
      ctx.moveTo(tx, ty - th * 0.22);
      ctx.lineTo(tx - cw * 0.52, ty + 14);
      ctx.lineTo(tx + cw * 0.52, ty + 14);
      ctx.closePath();
      ctx.fill();
    }
    // Faint blue snow frosting on upper tier edges
    ctx.fillStyle = 'rgba(165, 194, 228, 0.18)';
    for (let tier = 1; tier < 5; tier += 1) {
      const ty = baseY - th * (0.14 + tier * 0.17);
      const cw = tw * (1 - tier * 0.16) * 0.65;
      ctx.beginPath();
      ctx.moveTo(tx, ty - th * 0.22);
      ctx.lineTo(tx - cw * 0.5, ty - 4);
      ctx.lineTo(tx + cw * 0.5, ty - 4);
      ctx.closePath();
      ctx.fill();
    }
  }
  ctx.filter = 'none';

  // Foreground snow bank
  const snowGrad = ctx.createLinearGradient(0, h * 0.7, 0, h);
  snowGrad.addColorStop(0, '#364f70');
  snowGrad.addColorStop(1, '#1c2b40');
  ctx.fillStyle = snowGrad;
  ctx.beginPath();
  ctx.moveTo(0, h * 0.74);
  ctx.quadraticCurveTo(w * 0.45, h * 0.67, w, h * 0.76);
  ctx.lineTo(w, h);
  ctx.lineTo(0, h);
  ctx.closePath();
  ctx.fill();

  // Subtle soft distant neighbor window bokeh
  const lights = [
    { x: w * 0.66, y: h * 0.63, r: 8 },
    { x: w * 0.71, y: h * 0.64, r: 4.5 },
    { x: w * 0.22, y: h * 0.65, r: 6 },
  ];
  for (const l of lights) {
    const g = ctx.createRadialGradient(l.x, l.y, 1, l.x, l.y, l.r * 3.8);
    g.addColorStop(0, 'rgba(255, 204, 134, 0.54)');
    g.addColorStop(0.45, 'rgba(255, 180, 102, 0.16)');
    g.addColorStop(1, 'rgba(255, 180, 102, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(l.x, l.y, l.r * 3.8, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createSoftSnowSprite() {
  const s = 64;
  const c = makeCanvas(s, s);
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(s / 2, s / 2, 1, s / 2, s / 2, s / 2);
  g.addColorStop(0, 'rgba(235, 244, 255, 0.92)');
  g.addColorStop(0.45, 'rgba(210, 226, 248, 0.45)');
  g.addColorStop(1, 'rgba(200, 220, 245, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, s, s);
  return new THREE.CanvasTexture(c);
}

export function createRoomEnvMap(renderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color('#181a1c');

  // Ceiling bounce
  const ceil = new THREE.Mesh(
    new THREE.PlaneGeometry(10, 10),
    new THREE.MeshBasicMaterial({ color: '#38342e', side: THREE.DoubleSide })
  );
  ceil.position.y = 4;
  ceil.rotation.x = Math.PI / 2;
  envScene.add(ceil);

  // Warm floor bounce
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(10, 10),
    new THREE.MeshBasicMaterial({ color: '#2b1e14', side: THREE.DoubleSide })
  );
  floor.position.y = -2;
  floor.rotation.x = -Math.PI / 2;
  envScene.add(floor);

  // Cool evening window light panel (left)
  const win = new THREE.Mesh(
    new THREE.PlaneGeometry(3, 4.2),
    new THREE.MeshBasicMaterial({ color: '#a8c6ed', side: THREE.DoubleSide })
  );
  win.position.set(-4.5, 1.3, -1);
  win.rotation.y = Math.PI / 2;
  envScene.add(win);

  // Warm lamp / tree interior glow cues
  const warmA = new THREE.Mesh(
    new THREE.SphereGeometry(0.4, 8, 8),
    new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffcb8a').multiplyScalar(2.2) })
  );
  warmA.position.set(1.5, 1.5, 2.5);
  envScene.add(warmA);

  const warmB = new THREE.Mesh(
    new THREE.SphereGeometry(0.35, 8, 8),
    new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffbe73').multiplyScalar(1.8) })
  );
  warmB.position.set(-0.8, 0.8, 3);
  envScene.add(warmB);

  const rt = pmrem.fromScene(envScene, 0.04);
  pmrem.dispose();
  return rt.texture;
}

export function createMercuryGlassTexture() {
  const size = 256;
  const cRough = makeCanvas(size, size);
  const cBump = makeCanvas(size, size);
  const ctxR = cRough.getContext('2d');
  const ctxB = cBump.getContext('2d');
  const rand = mulberry32(808);

  // Glossy glass base with antique speckled silvering patina
  ctxR.fillStyle = '#242424';
  ctxR.fillRect(0, 0, size, size);
  ctxB.fillStyle = '#808080';
  ctxB.fillRect(0, 0, size, size);

  for (let i = 0; i < 650; i += 1) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 1 + rand() * 5.5;
    const alpha = 0.08 + rand() * 0.25;
    ctxR.fillStyle = `rgba(180,180,180,${alpha})`;
    ctxR.beginPath();
    ctxR.arc(x, y, r, 0, Math.PI * 2);
    ctxR.fill();

    ctxB.fillStyle = `rgba(160,160,160,${alpha * 0.6})`;
    ctxB.beginPath();
    ctxB.arc(x, y, r * 0.8, 0, Math.PI * 2);
    ctxB.fill();
  }

  const roughnessMap = new THREE.CanvasTexture(cRough);
  const bumpMap = new THREE.CanvasTexture(cBump);
  [roughnessMap, bumpMap].forEach((t) => {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
  });
  return { roughnessMap, bumpMap };
}

export function createFeltTexture() {
  const size = 256;
  const cBump = makeCanvas(size, size);
  const ctx = cBump.getContext('2d');
  const rand = mulberry32(515);

  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, size, size);
  for (let i = 0; i < 3000; i += 1) {
    const x = rand() * size;
    const y = rand() * size;
    const lum = Math.round(90 + rand() * 90);
    ctx.strokeStyle = `rgb(${lum},${lum},${lum})`;
    ctx.lineWidth = 0.8 + rand() * 0.8;
    const a = rand() * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(a) * 6, y + Math.sin(a) * 6);
    ctx.stroke();
  }
  const bumpMap = new THREE.CanvasTexture(cBump);
  bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(2, 2);
  return { bumpMap };
}

export function createTurnedWoodTextures() {
  const size = 256;
  const cMap = makeCanvas(size, size);
  const cBump = makeCanvas(size, size);
  const ctxM = cMap.getContext('2d');
  const ctxB = cBump.getContext('2d');
  const rand = mulberry32(919);

  ctxM.fillStyle = '#a07852';
  ctxM.fillRect(0, 0, size, size);
  ctxB.fillStyle = '#808080';
  ctxB.fillRect(0, 0, size, size);

  for (let y = 0; y < size; y += 2) {
    const wave = Math.sin(y * 0.14) * 14 + (rand() - 0.5) * 6;
    const shade = Math.round(145 + wave);
    ctxM.fillStyle = `rgb(${shade},${Math.round(shade * 0.72)},${Math.round(shade * 0.48)})`;
    ctxM.fillRect(0, y, size, 2);
    const bVal = Math.round(128 + wave * 1.4);
    ctxB.fillStyle = `rgb(${bVal},${bVal},${bVal})`;
    ctxB.fillRect(0, y, size, 2);
  }
  const map = new THREE.CanvasTexture(cMap);
  const bumpMap = new THREE.CanvasTexture(cBump);
  map.colorSpace = THREE.SRGBColorSpace;
  [map, bumpMap].forEach((t) => {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
  });
  return { map, bumpMap };
}
