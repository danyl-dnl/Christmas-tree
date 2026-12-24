import React, { useRef, useState } from 'react';
import { LIGHT_POSITIONS, LIGHT_PALETTES, TREE_STYLES } from '../data/catalog';
import { DecorationSvg, TopperSvg } from './DecorationSvg';

const GARLAND_PATHS = [
  'M264 188 Q300 220 338 186',
  'M230 264 Q300 308 370 260',
  'M196 346 Q300 400 404 342',
  'M162 432 Q300 498 438 426',
  'M128 520 Q300 594 472 514',
];

function TreeFoliage({ styleId, palette, snowDusting }) {
  const [dark, mid, light, deepest] = palette;

  if (styleId === 'modern') {
    return (
      <g>
        <polygon points="300,118 112,566 488,566" fill={mid} />
        <polygon points="300,118 300,566 488,566" fill={dark} opacity="0.55" />
        <polygon points="300,118 175,416 425,416" fill={light} opacity="0.35" />
        <polygon points="300,118 228,288 372,288" fill={light} opacity="0.45" />
        {snowDusting && (
          <g fill="#f1f5f9" opacity="0.88">
            <path d="M300 118 L244 250 Q272 262 300 248 Q328 262 356 250 Z" />
            <path d="M180 404 Q212 424 246 406 Q278 424 300 404 Q324 424 358 406 Q390 424 420 404 L414 390 Q300 416 186 390 Z" opacity="0.72" />
            <path d="M114 562 Q158 578 202 560 Q250 578 300 560 Q350 578 398 560 Q442 578 486 562 L480 546 Q300 576 120 546 Z" opacity="0.75" />
          </g>
        )}
      </g>
    );
  }

  // Shared layered pine silhouette with distinct styling per theme
  return (
    <g>
      {/* Tier 5 (bottom) */}
      <path
        d="M300 370 C248 446 172 518 102 564 Q158 584 214 564 Q256 592 300 576 Q344 592 386 564 Q442 584 498 564 C428 518 352 446 300 370 Z"
        fill={deepest}
      />
      {/* Tier 4 */}
      <path
        d="M300 302 C254 374 188 438 128 480 Q176 502 224 482 Q262 508 300 494 Q338 508 376 482 Q424 502 472 480 C412 438 346 374 300 302 Z"
        fill={dark}
      />
      {/* Tier 3 */}
      <path
        d="M300 236 C262 298 208 354 156 392 Q200 414 242 396 Q272 418 300 406 Q328 418 358 396 Q400 414 444 392 C392 354 338 298 300 236 Z"
        fill={mid}
      />
      {/* Tier 2 */}
      <path
        d="M300 170 C270 226 226 274 188 308 Q224 328 258 312 Q280 330 300 320 Q320 330 342 312 Q376 328 412 308 C374 274 330 226 300 170 Z"
        fill={mid}
      />
      {/* Tier 1 (top) */}
      <path
        d="M300 112 C280 162 248 202 222 232 Q254 250 280 238 Q290 250 300 242 Q310 250 320 238 Q346 250 378 232 C352 202 320 162 300 112 Z"
        fill={light}
      />

      {/* Golden shimmer highlights for golden spruce */}
      {styleId === 'golden' && (
        <g opacity="0.22" fill="#fde047">
          <path d="M300 112 C318 162 346 200 374 230 Q344 238 300 224 Z" />
          <path d="M300 176 C332 224 374 270 408 304 Q356 312 300 290 Z" />
          <path d="M300 242 C338 296 390 350 438 388 Q374 398 300 372 Z" />
          <path d="M300 310 C346 372 406 432 466 474 Q390 486 300 456 Z" />
          <path d="M300 380 C354 446 424 514 490 558 Q402 570 300 538 Z" />
        </g>
      )}

      {/* Snow dusting caps */}
      {snowDusting && (
        <g fill="#f8fafc" opacity="0.86">
          <path d="M300 112 C288 142 270 168 252 188 Q276 202 300 186 Q324 202 348 188 C330 168 312 142 300 112 Z" />
          <path d="M188 308 Q224 328 258 312 Q280 330 300 320 Q320 330 342 312 Q376 328 412 308 L398 296 Q356 314 300 302 Q244 314 202 296 Z" />
          <path d="M156 392 Q200 414 242 396 Q272 418 300 406 Q328 418 358 396 Q400 414 444 392 L428 378 Q372 398 300 384 Q228 398 172 378 Z" />
          <path d="M128 480 Q176 502 224 482 Q262 508 300 494 Q338 508 376 482 Q424 502 472 480 L452 464 Q388 486 300 470 Q212 486 148 464 Z" />
          <path d="M102 564 Q158 584 214 564 Q256 592 300 576 Q344 592 386 564 Q442 584 498 564 L478 548 Q402 572 300 554 Q198 572 122 548 Z" />
        </g>
      )}
    </g>
  );
}

function GarlandLayer({ style, color }) {
  if (style === 'none') return null;

  return (
    <g className="garland-layer">
      {GARLAND_PATHS.map((d, i) => {
        if (style === 'ribbon') {
          return (
            <g key={i}>
              <path
                d={d}
                fill="none"
                stroke={color}
                strokeWidth="12"
                strokeLinecap="round"
                opacity="0.92"
              />
              <path
                d={d}
                fill="none"
                stroke="rgba(255,255,255,0.28)"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeDasharray="10 10"
              />
            </g>
          );
        }
        if (style === 'beads') {
          return (
            <path
              key={i}
              d={d}
              fill="none"
              stroke={color}
              strokeWidth="7.5"
              strokeLinecap="round"
              strokeDasharray="0.1 13"
              opacity="0.95"
            />
          );
        }
        // Tinsel
        return (
          <g key={i}>
            <path
              d={d}
              fill="none"
              stroke={color}
              strokeWidth="9"
              strokeLinecap="round"
              strokeDasharray="3 7"
              opacity="0.85"
            />
            <path
              d={d}
              fill="none"
              stroke="#ffffff"
              strokeWidth="3"
              strokeLinecap="round"
              strokeDasharray="2 11"
              opacity="0.7"
            />
          </g>
        );
      })}
    </g>
  );
}

function GiftsUnderTree() {
  return (
    <g className="gifts-layer">
      {/* Left tall box */}
      <g transform="translate(152, 588)">
        <rect x="0" y="0" width="58" height="58" rx="4" fill="#c1121f" />
        <rect x="23" y="0" width="12" height="58" fill="#f4c430" />
        <rect x="0" y="23" width="58" height="10" fill="#f4c430" />
        <rect x="-3" y="-6" width="64" height="12" rx="3" fill="#e63946" />
        <path d="M29 -6 C16 -22 10 -6 29 -6 Z" fill="#f4c430" />
        <path d="M29 -6 C42 -22 48 -6 29 -6 Z" fill="#f4c430" />
      </g>

      {/* Left front small box */}
      <g transform="translate(204, 614)">
        <rect x="0" y="0" width="44" height="36" rx="4" fill="#2a9d8f" />
        <rect x="17" y="0" width="10" height="36" fill="#f8fafc" />
        <rect x="-2" y="-5" width="48" height="10" rx="2.5" fill="#34b3a4" />
        <path d="M22 -5 C12 -18 8 -5 22 -5 Z" fill="#f8fafc" />
        <path d="M22 -5 C32 -18 36 -5 22 -5 Z" fill="#f8fafc" />
      </g>

      {/* Right wide box */}
      <g transform="translate(364, 598)">
        <rect x="0" y="0" width="70" height="48" rx="4" fill="#3b82f6" />
        <rect x="29" y="0" width="12" height="48" fill="#fde047" />
        <rect x="0" y="20" width="70" height="10" fill="#fde047" />
        <rect x="-3" y="-6" width="76" height="12" rx="3" fill="#60a5fa" />
        <path d="M35 -6 C22 -22 16 -6 35 -6 Z" fill="#fde047" />
        <path d="M35 -6 C48 -22 54 -6 35 -6 Z" fill="#fde047" />
      </g>

      {/* Right small accent box */}
      <g transform="translate(332, 622)">
        <rect x="0" y="0" width="38" height="28" rx="3" fill="#a855f7" />
        <rect x="15" y="0" width="8" height="28" fill="#fbcfe8" />
        <rect x="-2" y="-4" width="42" height="8" rx="2" fill="#c084fc" />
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
    if (draggingId) {
      setDraggingId(null);
    }
  };

  const handleSvgClick = (e) => {
    if (draggingId) return;
    const coords = getSvgCoords(e);
    // Only place within reasonable tree bounds if a tool is active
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
        style={{ opacity: lightsOn ? 0.55 + lightBrightness * 0.45 : 0.08 }}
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
          <radialGradient id="baubleShade" cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor="rgba(255,255,255,0.38)" />
            <stop offset="68%" stopColor="rgba(0,0,0,0)" />
            <stop offset="100%" stopColor="rgba(0,0,0,0.38)" />
          </radialGradient>
          <radialGradient id="floorShadow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="rgba(0,0,0,0.55)" />
            <stop offset="100%" stopColor="rgba(0,0,0,0)" />
          </radialGradient>
          <filter id="bulbGlow" x="-120%" y="-120%" width="340%" height="340%">
            <feGaussianBlur stdDeviation="5.5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Ground shadow */}
        <ellipse cx="300" cy="648" rx="195" ry="28" fill="url(#floorShadow)" />

        {/* Trunk */}
        <rect x="274" y="562" width="52" height="84" rx="6" fill={styleObj.trunkColor} />
        <rect x="284" y="562" width="12" height="84" fill="rgba(255,255,255,0.08)" />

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
          {/* Subtle connecting wire */}
          {GARLAND_PATHS.map((d, i) => (
            <path
              key={`wire-${i}`}
              d={d}
              fill="none"
              stroke="rgba(15, 23, 42, 0.45)"
              strokeWidth="1.6"
            />
          ))}

          {LIGHT_POSITIONS.map((pos, idx) => {
            const color = lightPalette.colors[idx % lightPalette.colors.length];
            const delay = `${((idx % 7) * 0.28).toFixed(2)}s`;
            return (
              <g key={idx} className="fairy-bulb" style={{ animationDelay: delay }}>
                {lightsOn && (
                  <circle
                    cx={pos.x}
                    cy={pos.y}
                    r={11 * (0.7 + lightBrightness * 0.5)}
                    fill={color}
                    opacity={0.34 * lightBrightness}
                    filter="url(#bulbGlow)"
                  />
                )}
                <circle
                  cx={pos.x}
                  cy={pos.y}
                  r={lightsOn ? 5.6 : 4.2}
                  fill={lightsOn ? color : '#334155'}
                  stroke={lightsOn ? 'rgba(255,255,255,0.75)' : 'rgba(148,163,184,0.35)'}
                  strokeWidth="1"
                  opacity={lightsOn ? Math.min(1, 0.55 + lightBrightness * 0.45) : 0.65}
                />
              </g>
            );
          })}
        </g>

        {/* Placed Decorations */}
        <g className="decorations-layer">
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
                    fill="rgba(255,255,255,0.12)"
                    stroke="#fef08a"
                    strokeWidth="2"
                    strokeDasharray="5 4"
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
            opacity="0.58"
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
          Click anywhere on the tree to place <strong>{activeTool.replace('-', ' ')}</strong> · Press <kbd>Esc</kbd> to stop
        </div>
      )}
    </div>
  );
}
