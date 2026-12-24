import React from 'react';

export function TopperSvg({ type, color = '#e2bd56', lightsOn = true }) {
  const glowStyle = lightsOn
    ? { filter: `drop-shadow(0 0 14px ${color}) drop-shadow(0 0 28px rgba(255, 224, 150, 0.55))` }
    : { filter: 'drop-shadow(0 3px 6px rgba(0,0,0,0.65))' };

  switch (type) {
    case 'northstar':
      return (
        <g style={glowStyle}>
          {/* Fine outer rays */}
          <path
            d="M0 -38 L3.5 -7 L34 0 L3.5 7 L0 38 L-3.5 7 L-34 0 L-3.5 -7 Z"
            fill={color}
            stroke="rgba(255,250,230,0.8)"
            strokeWidth="0.9"
          />
          {/* Diagonal secondary rays */}
          <path
            d="M0 -18 L4 -4 L18 -18 L6 0 L18 18 L4 4 L0 18 L-4 4 L-18 18 L-6 0 L-18 -18 L-4 -4 Z"
            fill={color}
            opacity="0.72"
          />
          <circle cx="0" cy="0" r="6" fill="#fffdf5" opacity="0.85" />
          <circle cx="0" cy="0" r="2.8" fill={color} />
        </g>
      );
    case 'snowflake':
      return (
        <g style={glowStyle} stroke={color} strokeWidth="2.4" strokeLinecap="round">
          <line x1="0" y1="-32" x2="0" y2="32" />
          <line x1="-28" y1="-16" x2="28" y2="16" />
          <line x1="-28" y1="16" x2="28" y2="-16" />
          <polyline points="-7,-22 0,-15 7,-22" fill="none" strokeWidth="1.9" />
          <polyline points="-7,22 0,15 7,22" fill="none" strokeWidth="1.9" />
          <polyline points="16,-17 13,-8 23,-5" fill="none" strokeWidth="1.9" />
          <polyline points="-16,17 -13,8 -23,5" fill="none" strokeWidth="1.9" />
          <polyline points="-16,-17 -13,-8 -23,-5" fill="none" strokeWidth="1.9" />
          <polyline points="16,17 13,8 23,5" fill="none" strokeWidth="1.9" />
          <polygon points="0,-9 8,0 0,9 -8,0" fill="rgba(255,255,255,0.75)" stroke={color} strokeWidth="1.4" />
        </g>
      );
    case 'angel':
      return (
        <g style={glowStyle}>
          <path d="M-3 -4 C-22 -24 -36 -8 -24 9 C-16 15 -6 9 -2 2 Z" fill="rgba(248, 245, 238, 0.9)" stroke="rgba(226, 189, 86, 0.45)" strokeWidth="0.9" />
          <path d="M3 -4 C22 -24 36 -8 24 9 C16 15 6 9 2 2 Z" fill="rgba(248, 245, 238, 0.9)" stroke="rgba(226, 189, 86, 0.45)" strokeWidth="0.9" />
          <ellipse cx="0" cy="-29" rx="10" ry="3" fill="none" stroke="#f5dc86" strokeWidth="2.1" />
          <path d="M0 -10 L-16 26 Q0 32 16 26 Z" fill={color} stroke="rgba(255,248,225,0.75)" strokeWidth="1" />
          <path d="M0 -10 L-6 27 Q0 30 6 27 Z" fill="rgba(255,255,255,0.22)" />
          <circle cx="0" cy="-16.5" r="7" fill="#f3d5bd" stroke="#d8b090" strokeWidth="0.8" />
        </g>
      );
    case 'star':
    default:
      return (
        <g style={glowStyle}>
          {/* Faceted 3D brass star */}
          <path
            d="M0 -32 L8.2 -10.5 L31 -8.5 L13.5 6.2 L19 29 L0 16.5 L-19 29 L-13.5 6.2 L-31 -8.5 L-8.2 -10.5 Z"
            fill={color}
            stroke="rgba(255, 248, 220, 0.85)"
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
          {/* Facet shading for metallic 3D depth */}
          <path d="M0 -32 L0 0 L8.2 -10.5 Z" fill="rgba(255,255,255,0.34)" />
          <path d="M0 0 L31 -8.5 L13.5 6.2 Z" fill="rgba(0,0,0,0.16)" />
          <path d="M0 0 L19 29 L0 16.5 Z" fill="rgba(0,0,0,0.22)" />
          <path d="M0 0 L-31 -8.5 L-8.2 -10.5 Z" fill="rgba(255,255,255,0.2)" />
        </g>
      );
  }
}

export function DecorationSvg({ type, color = '#9e1b24' }) {
  switch (type) {
    case 'bauble-gloss':
      return (
        <g>
          {/* Wire hook & brass cap */}
          <path d="M0 -24 C-2.5 -24 -3 -20 -1.5 -18.5" fill="none" stroke="#d4af37" strokeWidth="1.1" />
          <rect x="-4" y="-18.5" width="8" height="4.5" rx="1" fill="url(#brassCap)" />
          {/* Glass sphere */}
          <circle cx="0" cy="0" r="14" fill={color} />
          <circle cx="0" cy="0" r="14" fill="url(#glassShade)" />
          {/* Soft window reflection */}
          <ellipse cx="-5.2" cy="-5.2" rx="3.4" ry="5.2" fill="#ffffff" opacity="0.46" transform="rotate(-28 -5.2 -5.2)" />
          <circle cx="5" cy="7" r="2.2" fill="#ffffff" opacity="0.14" />
        </g>
      );
    case 'bauble-matte':
      return (
        <g>
          <path d="M0 -23.5 C-2.2 -23.5 -2.5 -19.5 -1 -18" fill="none" stroke="#cbd5e1" strokeWidth="1.1" />
          <rect x="-4" y="-18" width="8" height="4.5" rx="1" fill="#94a3b8" />
          <circle cx="0" cy="0" r="13.5" fill={color} />
          <circle cx="0" cy="0" r="13.5" fill="url(#velvetShade)" />
          <circle cx="-4" cy="-5" r="5" fill="#ffffff" opacity="0.12" />
        </g>
      );
    case 'bauble-stripe':
      return (
        <g>
          <path d="M0 -24 C-2.2 -24 -2.5 -20 -1 -18.5" fill="none" stroke="#d4af37" strokeWidth="1.1" />
          <rect x="-4" y="-18.5" width="8" height="4.5" rx="1" fill="url(#brassCap)" />
          <circle cx="0" cy="0" r="14" fill={color} />
          <path d="M-13.6 -3.5 Q0 -8.5 13.6 -3.5" fill="none" stroke="#f5e6c4" strokeWidth="1.8" opacity="0.9" />
          <path d="M-13.8 1.5 Q0 6.5 13.8 1.5" fill="none" stroke="#d4af37" strokeWidth="2.2" opacity="0.95" />
          <path d="M-11.5 6.5 Q0 11 11.5 6.5" fill="none" stroke="#f5e6c4" strokeWidth="1.4" opacity="0.75" />
          <circle cx="0" cy="0" r="14" fill="url(#glassShade)" />
          <ellipse cx="-5" cy="-5.5" rx="2.8" ry="4.4" fill="#ffffff" opacity="0.4" transform="rotate(-25 -5 -5.5)" />
        </g>
      );
    case 'candycane':
      return (
        <g transform="rotate(-14)">
          <path
            d="M4 16 L4 -6 C4 -16 -10 -16 -10 -6"
            fill="none"
            stroke="#f5f1e8"
            strokeWidth="7"
            strokeLinecap="round"
          />
          <path
            d="M4 16 L4 -6 C4 -16 -10 -16 -10 -6"
            fill="none"
            stroke={color}
            strokeWidth="7"
            strokeLinecap="round"
            strokeDasharray="4.5 5.5"
          />
          <path
            d="M2.5 15 L2.5 -6 C2.5 -14 -8.5 -14 -8.5 -6"
            fill="none"
            stroke="rgba(255,255,255,0.35)"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </g>
      );
    case 'gingerbread':
      return (
        <g>
          <circle cx="0" cy="-9" r="5.8" fill={color} stroke="#e7d6be" strokeWidth="0.9" />
          <path
            d="M-11 -2 Q0 -5 11 -2 L8 3 L5 3 L7 14 L2 14 L0 8 L-2 14 L-7 14 L-5 3 L-8 3 Z"
            fill={color}
            stroke="#e7d6be"
            strokeWidth="0.9"
          />
          <circle cx="-2" cy="-10" r="0.95" fill="#f8f4ec" />
          <circle cx="2" cy="-10" r="0.95" fill="#f8f4ec" />
          <path d="M-2 -7 Q0 -5.5 2 -7" fill="none" stroke="#f8f4ec" strokeWidth="0.95" />
          <circle cx="0" cy="1.2" r="1.25" fill="#9e1b24" />
          <circle cx="0" cy="5.2" r="1.25" fill="#2d6a4f" />
        </g>
      );
    case 'heart':
      return (
        <g>
          <path d="M0 -14.5 L0 -9.5" stroke="#d4af37" strokeWidth="1.1" />
          <path
            d="M0 13 C-16 3 -18 -11 -8 -13 C-3 -14 0 -9 0 -9 C0 -9 3 -14 8 -13 C18 -11 16 3 0 13 Z"
            fill={color}
            stroke="rgba(255,255,255,0.28)"
            strokeWidth="0.9"
          />
          <path
            d="M0 13 C-16 3 -18 -11 -8 -13 C-3 -14 0 -9 0 -9 C0 -9 3 -14 8 -13 C18 -11 16 3 0 13 Z"
            fill="url(#glassShade)"
          />
          <ellipse cx="-6" cy="-5" rx="2.3" ry="3.8" fill="#ffffff" opacity="0.38" transform="rotate(-28 -6 -5)" />
        </g>
      );
    case 'bell-single':
      return (
        <g>
          <path
            d="M0 -14 C-7 -14 -9.5 -7 -9.5 1 L-13.5 9.5 L13.5 9.5 L9.5 1 C9.5 -7 7 -14 0 -14 Z"
            fill={color}
            stroke="rgba(255,248,220,0.65)"
            strokeWidth="0.9"
          />
          <path
            d="M0 -14 C3 -14 9.5 -7 9.5 1 L13.5 9.5 L0 9.5 Z"
            fill="rgba(0,0,0,0.22)"
          />
          <ellipse cx="0" cy="9.5" rx="13.5" ry="2.4" fill="rgba(120, 75, 10, 0.55)" />
          <circle cx="0" cy="12" r="3" fill="#f5dc86" stroke="#8a6212" strokeWidth="0.8" />
          <rect x="-4" y="-16" width="8" height="3.5" rx="1.5" fill="#8c161e" />
          <path d="M-4 -8 Q-5.8 -2 -6 4.5" fill="none" stroke="#ffffff" strokeWidth="1.6" opacity="0.52" strokeLinecap="round" />
        </g>
      );
    case 'bell-double':
      return (
        <g>
          <g transform="translate(-7,2) rotate(-18)">
            <path d="M0 -10 C-5 -10 -7 -4 -7 2 L-10 8 L10 8 L7 2 C7 -4 5 -10 0 -10 Z" fill={color} stroke="rgba(255,248,220,0.6)" strokeWidth="0.8" />
            <path d="M0 -10 C3 -10 7 -4 7 2 L10 8 L0 8 Z" fill="rgba(0,0,0,0.2)" />
            <circle cx="0" cy="10" r="2.4" fill="#f5dc86" />
          </g>
          <g transform="translate(7,2) rotate(18)">
            <path d="M0 -10 C-5 -10 -7 -4 -7 2 L-10 8 L10 8 L7 2 C7 -4 5 -10 0 -10 Z" fill={color} stroke="rgba(255,248,220,0.6)" strokeWidth="0.8" />
            <path d="M0 -10 C3 -10 7 -4 7 2 L10 8 L0 8 Z" fill="rgba(0,0,0,0.2)" />
            <circle cx="0" cy="10" r="2.4" fill="#f5dc86" />
          </g>
          <path d="M0 -9 C-9 -17 -13 -6 -3 -5 Z" fill="#8c161e" />
          <path d="M0 -9 C9 -17 13 -6 3 -5 Z" fill="#8c161e" />
          <circle cx="0" cy="-8" r="2.8" fill="#b5232b" />
        </g>
      );
    case 'bow':
      return (
        <g>
          <path d="M-2 0 L-10 17 L-3 14 L0 18 L0 2 Z" fill={color} />
          <path d="M2 0 L10 17 L3 14 L0 18 L0 2 Z" fill={color} />
          <path d="M-2 -1 C-16 -13 -20 4 -2 3 Z" fill={color} stroke="rgba(255,255,255,0.2)" strokeWidth="0.7" />
          <path d="M2 -1 C16 -13 20 4 2 3 Z" fill={color} stroke="rgba(255,255,255,0.2)" strokeWidth="0.7" />
          <path d="M-3 0 C-13 -7 -14 2 -3 2 Z" fill="rgba(0,0,0,0.25)" />
          <path d="M3 0 C13 -7 14 2 3 2 Z" fill="rgba(0,0,0,0.25)" />
          <rect x="-3.8" y="-3.2" width="7.6" height="6.4" rx="2.2" fill={color} stroke="rgba(255,255,255,0.32)" strokeWidth="0.8" />
        </g>
      );
    case 'mini-star':
    default:
      return (
        <g>
          <path
            d="M0 -13 L3.7 -4.1 L13 -3.5 L5.8 2.8 L8 12 L0 6.8 L-8 12 L-5.8 2.8 L-13 -3.5 L-3.7 -4.1 Z"
            fill={color}
            stroke="rgba(255,248,220,0.7)"
            strokeWidth="0.9"
            strokeLinejoin="round"
          />
          <path d="M0 -13 L0 0 L3.7 -4.1 Z" fill="rgba(255,255,255,0.32)" />
        </g>
      );
  }
}

export function PalettePreviewIcon({ type, color }) {
  return (
    <svg viewBox="-26 -26 52 52" className="palette-item-svg" aria-hidden="true">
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
      </defs>
      {['star', 'northstar', 'snowflake', 'angel'].includes(type) ? (
        <g transform="scale(0.68)">
          <TopperSvg type={type} color={color} lightsOn={false} />
        </g>
      ) : (
        <DecorationSvg type={type} color={color} />
      )}
    </svg>
  );
}
