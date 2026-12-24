import React, { useMemo, useRef, useState } from 'react';
import { LIGHT_POSITIONS, LIGHT_PALETTES, TREE_STYLES } from '../data/catalog';
import { DecorationSvg, TopperSvg } from './DecorationSvg';

const GARLAND_PATHS = [
  'M264 188 Q300 220 338 186',
  'M230 264 Q300 308 370 260',
  'M196 346 Q300 400 404 342',
  'M162 432 Q300 498 438 426',
  'M128 520 Q300 594 472 514',
];

function createBoughFrond(cx, cy, width, height, fill, snow) {
  const half = width / 2;
  const steps = Math.max(5, Math.floor(width / 26));
  let d = `M ${cx} ${cy}`;
  // Left edge with jagged pine needle tufts
  for (let i = 1; i <= steps; i += 1) {
    const t = i / steps;
    const x = cx - half * t - (i % 2 === 0 ? 4 : -2);
    const y = cy + height * t - (i % 2 === 0 ? 4 : 1);
    d += ` L ${x.toFixed(1)} ${y.toFixed(1)}`;
  }
  // Bottom scalloped needle tips
  for (let i = -steps + 1; i <= steps; i += 1) {
    const t = i / steps;
    const x = cx + half * t;
    const dip = Math.cos(t * Math.PI * 0.5) * 14 + (Math.abs(i) % 2 === 0 ? 7 : -2);
    const y = cy + height + dip;
    d += ` L ${x.toFixed(1)} ${y.toFixed(1)}`;
  }
  // Right edge back up
  for (let i = steps - 1; i >= 1; i -= 1) {
    const t = i / steps;
    const x = cx + half * t + (i % 2 === 0 ? 4 : -2);
    const y = cy + height * t - (i % 2 === 0 ? 4 : 1);
    d += ` L ${x.toFixed(1)} ${y.toFixed(1)}`;
  }
  d += ' Z';

  return { d, fill, snow, cx, cy, width, height };
}

function TreeFoliage({ styleId, palette, snowDusting }) {
  const [dark, mid, light, deepest] = palette;

  const fronds = useMemo(() => {
    if (styleId === 'modern') return [];
    const tiers = [
      { cy: 365, width: 410, height: 195, fill: deepest },
      { cy: 298, width: 350, height: 180, fill: dark },
      { cy: 234, width: 290, height: 158, fill: mid },
      { cy: 170, width: 226, height: 138, fill: mid },
      { cy: 112, width: 156, height: 120, fill: light },
    ];
    return tiers.map((t, idx) =>
      createBoughFrond(300, t.cy, t.width, t.height, t.fill, snowDusting && idx >= 0)
    );
  }, [styleId, deepest, dark, mid, light, snowDusting]);

  if (styleId === 'modern') {
    return (
      <g filter="url(#treeDepthShadow)">
        <polygon points="300,114 114,566 486,566" fill={mid} />
        <polygon points="300,114 300,566 486,566" fill={deepest} opacity="0.52" />
        <polygon points="300,114 176,418 424,418" fill={light} opacity="0.34" />
        <polygon points="300,114 228,288 372,288" fill={light} opacity="0.42" />
        {snowDusting && (
          <g fill="#f1efe9" opacity="0.82">
            <path d="M300 114 L244 250 Q272 262 300 248 Q328 262 356 250 Z" />
            <path d="M180 404 Q212 424 246 406 Q278 424 300 404 Q324 424 358 406 Q390 424 420 404 L414 390 Q300 416 186 390 Z" opacity="0.68" />
            <path d="M116 562 Q158 578 202 560 Q250 578 300 560 Q350 578 398 560 Q442 578 484 562 L478 546 Q300 576 122 546 Z" opacity="0.72" />
          </g>
        )}
      </g>
    );
  }

  return (
    <g filter="url(#treeDepthShadow)">
      {fronds.map((f, idx) => (
        <g key={idx}>
          <path d={f.d} fill={f.fill} />
          {/* Right-side ambient canopy shadow for 3D volume */}
          <path
            d={`M ${f.cx} ${f.cy} L ${f.cx + f.width * 0.48} ${f.cy + f.height} Q ${f.cx + f.width * 0.22} ${f.cy + f.height + 10} ${f.cx} ${f.cy + f.height + 12} Z`}
            fill="rgba(4, 12, 8, 0.28)"
          />
          {/* Subtle needle tip highlights */}
          <path
            d={`M ${f.cx} ${f.cy} L ${f.cx - f.width * 0.45} ${f.cy + f.height * 0.92} Q ${f.cx - f.width * 0.18} ${f.cy + f.height * 0.72} ${f.cx} ${f.cy + f.height * 0.55} Z`}
            fill="rgba(255, 255, 255, 0.045)"
          />
          {styleId === 'golden' && (
            <path
              d={`M ${f.cx} ${f.cy} L ${f.cx - f.width * 0.4} ${f.cy + f.height * 0.85} L ${f.cx} ${f.cy + f.height * 0.68} Z`}
              fill="rgba(245, 210, 110, 0.11)"
            />
          )}
          {f.snow && (
            <path
              d={`M ${f.cx - f.width * 0.46} ${f.cy + f.height + 1} Q ${f.cx - f.width * 0.2} ${f.cy + f.height + 14} ${f.cx} ${f.cy + f.height + 7} Q ${f.cx + f.width * 0.2} ${f.cy + f.height + 14} ${f.cx + f.width * 0.46} ${f.cy + f.height + 1} L ${f.cx + f.width * 0.41} ${f.cy + f.height - 9} Q ${f.cx} ${f.cy + f.height + 4} ${f.cx - f.width * 0.41} ${f.cy + f.height - 9} Z`}
              fill="#eceae4"
              opacity="0.72"
            />
          )}
        </g>
      ))}
    </g>
  );
}

function GarlandLayer({ style, color }) {
  if (style === 'none') return null;

  return (
    <g className="garland-layer" filter="url(#softDropShadow)">
      {GARLAND_PATHS.map((d, i) => {
        if (style === 'ribbon') {
          return (
            <g key={i}>
              <path d={d} fill="none" stroke="rgba(0,0,0,0.35)" strokeWidth="14" strokeLinecap="round" transform="translate(0,3)" />
              <path d={d} fill="none" stroke={color} strokeWidth="11" strokeLinecap="round" opacity="0.94" />
              <path d={d} fill="none" stroke="rgba(255,255,255,0.22)" strokeWidth="2" strokeLinecap="round" />
            </g>
          );
        }
        if (style === 'beads') {
          return (
            <g key={i}>
              <path d={d} fill="none" stroke="rgba(0,0,0,0.28)" strokeWidth="7.5" strokeLinecap="round" strokeDasharray="0.1 13" transform="translate(0,2)" />
              <path d={d} fill="none" stroke={color} strokeWidth="7" strokeLinecap="round" strokeDasharray="0.1 13" opacity="0.96" />
              <path d={d} fill="none" stroke="rgba(255,255,255,0.55)" strokeWidth="2.2" strokeLinecap="round" strokeDasharray="0.1 13" transform="translate(-1,-1.5)" />
            </g>
          );
        }
        return (
          <g key={i}>
            <path d={d} fill="none" stroke={color} strokeWidth="7.5" strokeLinecap="round" strokeDasharray="2 7" opacity="0.8" />
            <path d={d} fill="none" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" strokeDasharray="1.5 11" opacity="0.65" />
          </g>
        );
      })}
    </g>
  );
}

function GiftsUnderTree() {
  return (
    <g className="gifts-layer" filter="url(#softDropShadow)">
      {/* Left burgundy linen box */}
      <g transform="translate(150, 588)">
        <rect x="0" y="0" width="58" height="56" rx="3" fill="#7f1d24" />
        <rect x="34" y="0" width="24" height="56" rx="2" fill="rgba(0,0,0,0.22)" />
        <rect x="23" y="0" width="11" height="56" fill="#d4af37" />
        <rect x="0" y="22" width="58" height="9" fill="#d4af37" />
        <rect x="-3" y="-6" width="64" height="11" rx="2" fill="#96232b" />
        <path d="M28 -6 C16 -20 10 -6 28 -6 Z" fill="#e2bd56" />
        <path d="M28 -6 C40 -20 46 -6 28 -6 Z" fill="#e2bd56" />
      </g>

      {/* Left sage kraft box */}
      <g transform="translate(202, 614)">
        <rect x="0" y="0" width="44" height="34" rx="2.5" fill="#234e3e" />
        <rect x="17" y="0" width="9" height="34" fill="#eae5da" />
        <rect x="-2" y="-5" width="48" height="9" rx="2" fill="#2d6350" />
        <path d="M21.5 -5 C13 -16 9 -5 21.5 -5 Z" fill="#eae5da" />
        <path d="M21.5 -5 C30 -16 34 -5 21.5 -5 Z" fill="#eae5da" />
      </g>

      {/* Right cream & gold box */}
      <g transform="translate(366, 598)">
        <rect x="0" y="0" width="68" height="46" rx="3" fill="#dfd7c8" />
        <rect x="42" y="0" width="26" height="46" rx="2" fill="rgba(0,0,0,0.14)" />
        <rect x="28" y="0" width="11" height="46" fill="#8c161e" />
        <rect x="0" y="19" width="68" height="9" fill="#8c161e" />
        <rect x="-3" y="-6" width="74" height="11" rx="2" fill="#ebe4d8" />
        <path d="M33.5 -6 C21 -20 15 -6 33.5 -6 Z" fill="#9e1b24" />
        <path d="M33.5 -6 C46 -20 52 -6 33.5 -6 Z" fill="#9e1b24" />
      </g>

      {/* Right small navy box */}
      <g transform="translate(334, 622)">
        <rect x="0" y="0" width="38" height="26" rx="2.5" fill="#253652" />
        <rect x="15" y="0" width="7" height="26" fill="#d4af37" />
        <rect x="-2" y="-4" width="42" height="8" rx="2" fill="#304669" />
      </g>
    </g>
  );
}

export default function TreeStage({
  treeStyleId,
  snowDusting,
  showGifts,
  topper,
  topperColor,
  garlandStyle,
  garlandColor,
  lightsOn,
  lightPaletteId,
  lightMode,
  lightBrightness,
  decorations,
  activeTool,
  activeColor,
  activeScale,
  selectedId,
  onPlaceDecoration,
  onMoveDecoration,
  onSelectDecoration,
  onDeleteDecoration,
  svgRef,
}) {
  const localSvgRef = useRef(null);
  const actualRef = svgRef || localSvgRef;
  const [draggingId, setDraggingId] = useState(null);
  const [hoverPos, setHoverPos] = useState(null);

  const styleObj = TREE_STYLES.find((t) => t.id === treeStyleId) || TREE_STYLES[0];
  const lightPalette = LIGHT_PALETTES.find((p) => p.id === lightPaletteId) || LIGHT_PALETTES[0];

  const getSvgCoords = (e) => {
    const svg = actualRef.current;
    if (!svg) return { x: 300, y: 360 };
    const rect = svg.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 600;
    const y = ((e.clientY - rect.top) / rect.height) * 720;
    return { x: Math.round(x), y: Math.round(y) };
  };

  const handleSvgPointerMove = (e) => {
    const coords = getSvgCoords(e);
    if (draggingId) {
      onMoveDecoration(draggingId, coords.x, coords.y);
      setHoverPos(null);
      return;
    }
    if (activeTool) {
      setHoverPos(coords);
    }
  };

  const handleSvgPointerUp = () => {
    if (draggingId) setDraggingId(null);
  };

  const handleSvgClick = (e) => {
    if (draggingId) return;
    const coords = getSvgCoords(e);
    if (activeTool && e.target.closest('.tree-click-zone')) {
      onPlaceDecoration(coords.x, coords.y, e.clientX, e.clientY);
    } else if (!e.target.closest('.placed-decoration')) {
      onSelectDecoration(null);
    }
  };

  return (
    <div className="tree-stage-wrapper">
      <div
        className={`tree-ambient-glow ${lightsOn ? 'glow-on' : 'glow-off'}`}
        style={{ opacity: lightsOn ? 0.55 + lightBrightness * 0.45 : 0.06 }}
      />

      <svg
        ref={actualRef}
        viewBox="0 0 600 720"
        className={`tree-svg ${activeTool ? 'cursor-place' : ''} ${draggingId ? 'cursor-grabbing' : ''}`}
        onPointerMove={handleSvgPointerMove}
        onPointerUp={handleSvgPointerUp}
        onPointerLeave={() => {
          setHoverPos(null);
          setDraggingId(null);
        }}
        onClick={handleSvgClick}
        role="img"
        aria-label="Interactive Christmas Tree canvas"
      >
        <defs>
          <radialGradient id="glassShade" cx="34%" cy="28%" r="72%">
            <stop offset="0%" stopColor="rgba(255,255,255,0.32)" />
            <stop offset="55%" stopColor="rgba(0,0,0,0)" />
            <stop offset="100%" stopColor="rgba(0,0,0,0.48)" />
          </radialGradient>
          <radialGradient id="velvetShade" cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor="rgba(255,255,255,0.14)" />
            <stop offset="65%" stopColor="rgba(0,0,0,0)" />
            <stop offset="100%" stopColor="rgba(0,0,0,0.42)" />
          </radialGradient>
          <linearGradient id="brassCap" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#9c7a24" />
            <stop offset="45%" stopColor="#f3dc8c" />
            <stop offset="100%" stopColor="#856516" />
          </linearGradient>
          <radialGradient id="floorShadow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="rgba(0,0,0,0.68)" />
            <stop offset="100%" stopColor="rgba(0,0,0,0)" />
          </radialGradient>
          <radialGradient id="treeSkirtGrad" cx="50%" cy="40%" r="60%">
            <stop offset="0%" stopColor="#e8e2d5" />
            <stop offset="75%" stopColor="#cfc6b4" />
            <stop offset="100%" stopColor="#a69c88" />
          </radialGradient>
          <filter id="treeDepthShadow" x="-15%" y="-10%" width="130%" height="125%">
            <feDropShadow dx="0" dy="14" stdDeviation="14" floodColor="#000000" floodOpacity="0.52" />
          </filter>
          <filter id="softDropShadow" x="-25%" y="-25%" width="150%" height="150%">
            <feDropShadow dx="0" dy="4" stdDeviation="3.5" floodColor="#000000" floodOpacity="0.48" />
          </filter>
          <filter id="bulbGlow" x="-150%" y="-150%" width="400%" height="400%">
            <feGaussianBlur stdDeviation="6.5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Ground shadow & woven tree skirt */}
        <ellipse cx="300" cy="650" rx="220" ry="30" fill="url(#floorShadow)" />
        <ellipse cx="300" cy="642" rx="132" ry="18" fill="url(#treeSkirtGrad)" opacity="0.88" />

        {/* Brass stand collar */}
        <path d="M268 632 L276 644 L324 644 L332 632 Z" fill="url(#brassCap)" />

        {/* Textured trunk */}
        <rect x="278" y="560" width="44" height="76" rx="4" fill={styleObj.trunkColor} />
        <rect x="286" y="560" width="10" height="76" fill="rgba(255,255,255,0.06)" />
        <rect x="306" y="560" width="16" height="76" fill="rgba(0,0,0,0.28)" />

        {/* Tree Click Zone */}
        <g className="tree-click-zone">
          <TreeFoliage
            styleId={treeStyleId}
            palette={styleObj.palette}
            snowDusting={snowDusting}
          />
        </g>

        {/* Garland / Ribbon wrap */}
        <GarlandLayer style={garlandStyle} color={garlandColor} />

        {/* Fairy string lights */}
        <g className={`lights-layer ${lightsOn ? `mode-${lightMode}` : 'lights-off'}`}>
          {GARLAND_PATHS.map((d, i) => (
            <path
              key={`wire-${i}`}
              d={d}
              fill="none"
              stroke="rgba(10, 18, 14, 0.55)"
              strokeWidth="1.3"
            />
          ))}

          {LIGHT_POSITIONS.map((pos, idx) => {
            const color = lightPalette.colors[idx % lightPalette.colors.length];
            const delay = `${((idx % 7) * 0.32).toFixed(2)}s`;
            return (
              <g key={idx} className="fairy-bulb" style={{ animationDelay: delay }}>
                {lightsOn && (
                  <circle
                    cx={pos.x}
                    cy={pos.y}
                    r={14 * (0.65 + lightBrightness * 0.55)}
                    fill={color}
                    opacity={0.28 * lightBrightness}
                    filter="url(#bulbGlow)"
                  />
                )}
                <circle
                  cx={pos.x}
                  cy={pos.y}
                  r={lightsOn ? 4.4 : 3.4}
                  fill={lightsOn ? '#fffdf5' : '#3a424d'}
                  stroke={lightsOn ? color : 'rgba(148,163,184,0.25)'}
                  strokeWidth={lightsOn ? '2.2' : '0.8'}
                  opacity={lightsOn ? Math.min(1, 0.65 + lightBrightness * 0.35) : 0.55}
                />
              </g>
            );
          })}
        </g>

        {/* Placed Decorations with subtle cast shadow */}
        <g className="decorations-layer" filter="url(#softDropShadow)">
          {decorations.map((dec) => {
            const isSelected = dec.id === selectedId;
            return (
              <g
                key={dec.id}
                className={`placed-decoration ${isSelected ? 'is-selected' : ''}`}
                transform={`translate(${dec.x}, ${dec.y}) scale(${dec.scale})`}
                onPointerDown={(e) => {
                  e.stopPropagation();
                  onSelectDecoration(dec.id);
                  setDraggingId(dec.id);
                }}
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectDecoration(dec.id);
                }}
                onContextMenu={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  onDeleteDecoration(dec.id);
                }}
              >
                {isSelected && (
                  <circle
                    cx="0"
                    cy="0"
                    r="21"
                    fill="rgba(255,255,255,0.08)"
                    stroke="#e2bd56"
                    strokeWidth="1.5"
                    strokeDasharray="4 4"
                    className="export-ignore"
                  />
                )}
                <DecorationSvg type={dec.type} color={dec.color} />
              </g>
            );
          })}
        </g>

        {/* Topper */}
        <g transform="translate(300, 96)" className="tree-topper">
          <TopperSvg type={topper} color={topperColor} lightsOn={lightsOn} />
        </g>

        {/* Ghost placement preview */}
        {activeTool && hoverPos && !draggingId && (
          <g
            transform={`translate(${hoverPos.x}, ${hoverPos.y}) scale(${activeScale})`}
            opacity="0.56"
            style={{ pointerEvents: 'none' }}
            className="export-ignore"
          >
            <DecorationSvg type={activeTool} color={activeColor} />
          </g>
        )}

        {/* Gifts */}
        {showGifts && <GiftsUnderTree />}
      </svg>

      {activeTool && (
        <div className="placement-hint export-ignore">
          Click on the tree to place <strong>{activeTool.replace('-', ' ')}</strong> · <kbd>Esc</kbd> to cancel
        </div>
      )}
    </div>
  );
}
