import React from 'react';

export function TopperSvg({ type, color = '#f4c430', lightsOn = true }) {
  const glowStyle = lightsOn
    ? { filter: `drop-shadow(0 0 12px ${color}) drop-shadow(0 0 24px rgba(255, 224, 130, 0.7))` }
    : { filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.4))' };

  switch (type) {
    case 'northstar':
      return (
        <g style={glowStyle}>
          <path
            d="M0 -34 L6 -10 L30 0 L6 10 L0 34 L-6 10 L-30 0 L-6 -10 Z"
            fill={color}
            stroke="#fff7d6"
            strokeWidth="1.5"
          />
          <path
            d="M0 -20 L4 -4 L20 0 L4 4 L0 20 L-4 4 L-20 0 L-4 -4 Z"
            fill="#ffffff"
            opacity="0.7"
          />
        </g>
      );
    case 'snowflake':
      return (
        <g style={glowStyle} stroke={color} strokeWidth="3.2" strokeLinecap="round">
          <line x1="0" y1="-30" x2="0" y2="30" />
          <line x1="-26" y1="-15" x2="26" y2="15" />
          <line x1="-26" y1="15" x2="26" y2="-15" />
          <polyline points="-7,-21 0,-14 7,-21" fill="none" strokeWidth="2.4" />
          <polyline points="-7,21 0,14 7,21" fill="none" strokeWidth="2.4" />
          <polyline points="15,-16 12,-7 22,-4" fill="none" strokeWidth="2.4" />
          <polyline points="-15,16 -12,7 -22,4" fill="none" strokeWidth="2.4" />
          <polyline points="-15,-16 -12,-7 -22,-4" fill="none" strokeWidth="2.4" />
          <polyline points="15,16 12,7 22,4" fill="none" strokeWidth="2.4" />
          <circle cx="0" cy="0" r="6" fill="#ffffff" stroke={color} strokeWidth="2" />
        </g>
      );
    case 'angel':
      return (
        <g style={glowStyle}>
          {/* Wings */}
          <path d="M-4 -4 C-22 -22 -34 -8 -24 8 C-16 14 -6 8 -2 2 Z" fill="#f8fafc" opacity="0.92" />
          <path d="M4 -4 C22 -22 34 -8 24 8 C16 14 6 8 2 2 Z" fill="#f8fafc" opacity="0.92" />
          {/* Halo */}
          <ellipse cx="0" cy="-28" rx="10" ry="3.5" fill="none" stroke="#fde047" strokeWidth="2.5" />
          {/* Gown */}
          <path d="M0 -10 L-16 26 Q0 31 16 26 Z" fill={color} stroke="#fff7d6" strokeWidth="1.2" />
          {/* Head */}
          <circle cx="0" cy="-16" r="7.5" fill="#fde6d2" stroke="#f5cba7" strokeWidth="1" />
        </g>
      );
    case 'star':
    default:
      return (
        <g style={glowStyle}>
          <path
            d="M0 -30 L8.5 -9.5 L30 -8 L13.5 6.5 L18.5 28 L0 16 L-18.5 28 L-13.5 6.5 L-30 -8 L-8.5 -9.5 Z"
            fill={color}
            stroke="#fff7d6"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <circle cx="-4" cy="-5" r="5" fill="#ffffff" opacity="0.32" />
        </g>
      );
  }
}

export function DecorationSvg({ type, color = '#e63946' }) {
  switch (type) {
    case 'bauble-gloss':
      return (
        <g>
          <rect x="-4" y="-19" width="8" height="5" rx="1.2" fill="#d4af37" />
          <path d="M0 -19 C0 -24 0 -24 0 -24" stroke="#f4c430" strokeWidth="1.5" fill="none" />
          <circle cx="0" cy="0" r="14" fill={color} />
          <circle cx="0" cy="0" r="14" fill="url(#baubleShade)" />
          <ellipse cx="-5" cy="-5" rx="4" ry="5.5" fill="#ffffff" opacity="0.48" transform="rotate(-25 -5 -5)" />
        </g>
      );
    case 'bauble-matte':
      return (
        <g>
          <rect x="-4" y="-18" width="8" height="5" rx="1.2" fill="#cbd5e1" />
          <circle cx="0" cy="0" r="13.5" fill={color} stroke="rgba(255,255,255,0.22)" strokeWidth="1.2" />
          <circle cx="-4" cy="-4" r="4.5" fill="#ffffff" opacity="0.16" />
        </g>
      );
    case 'bauble-stripe':
      return (
        <g>
          <rect x="-4" y="-19" width="8" height="5" rx="1.2" fill="#f4c430" />
          <circle cx="0" cy="0" r="14" fill={color} />
          <path d="M-13.5 -3 Q0 -8 13.5 -3" fill="none" stroke="#ffffff" strokeWidth="2.8" opacity="0.88" />
          <path d="M-13.2 4 Q0 9 13.2 4" fill="none" stroke="#f4c430" strokeWidth="2.8" opacity="0.92" />
          <circle cx="-5" cy="-6" r="3" fill="#ffffff" opacity="0.38" />
        </g>
      );
    case 'candycane':
      return (
        <g transform="rotate(-14)">
          <path
            d="M4 16 L4 -6 C4 -16 -10 -16 -10 -6"
            fill="none"
            stroke="#f8fafc"
            strokeWidth="7.5"
            strokeLinecap="round"
          />
          <path
            d="M4 16 L4 -6 C4 -16 -10 -16 -10 -6"
            fill="none"
            stroke={color}
            strokeWidth="7.5"
            strokeLinecap="round"
            strokeDasharray="5 6"
          />
        </g>
      );
    case 'gingerbread':
      return (
        <g>
          <circle cx="0" cy="-9" r="6" fill={color} stroke="#f8fafc" strokeWidth="0.9" />
          <path
            d="M-11 -2 Q0 -5 11 -2 L8 3 L5 3 L7 14 L2 14 L0 8 L-2 14 L-7 14 L-5 3 L-8 3 Z"
            fill={color}
            stroke="#f8fafc"
            strokeWidth="0.8"
          />
          <circle cx="-2.2" cy="-10" r="1" fill="#f8fafc" />
          <circle cx="2.2" cy="-10" r="1" fill="#f8fafc" />
          <path d="M-2.2 -7 Q0 -5.5 2.2 -7" fill="none" stroke="#f8fafc" strokeWidth="1" />
          <circle cx="0" cy="1" r="1.4" fill="#ef4444" />
          <circle cx="0" cy="5.2" r="1.4" fill="#22c55e" />
        </g>
      );
    case 'heart':
      return (
        <g>
          <path
            d="M0 13 C-16 3 -18 -11 -8 -13 C-3 -14 0 -9 0 -9 C0 -9 3 -14 8 -13 C18 -11 16 3 0 13 Z"
            fill={color}
            stroke="rgba(255,255,255,0.45)"
            strokeWidth="1.1"
          />
          <ellipse cx="-6" cy="-5" rx="2.5" ry="3.8" fill="#ffffff" opacity="0.38" transform="rotate(-28 -6 -5)" />
        </g>
      );
    case 'bell-single':
      return (
        <g>
          <path
            d="M0 -14 C-7 -14 -10 -7 -10 1 L-14 9 L14 9 L10 1 C10 -7 7 -14 0 -14 Z"
            fill={color}
            stroke="#fff7d6"
            strokeWidth="1"
          />
          <ellipse cx="0" cy="9.5" rx="13.5" ry="2.6" fill="#d97706" opacity="0.5" />
          <circle cx="0" cy="12" r="3.4" fill="#fef08a" stroke="#b45309" strokeWidth="0.9" />
          <rect x="-4.5" y="-16" width="9" height="4" rx="2" fill="#e63946" />
          <path d="M-4 -8 Q-6 -2 -6 4" fill="none" stroke="#ffffff" strokeWidth="1.8" opacity="0.55" strokeLinecap="round" />
        </g>
      );
    case 'bell-double':
      return (
        <g>
          <g transform="translate(-7,2) rotate(-18)">
            <path d="M0 -10 C-5 -10 -7 -4 -7 2 L-10 8 L10 8 L7 2 C7 -4 5 -10 0 -10 Z" fill={color} stroke="#fff7d6" strokeWidth="0.8" />
            <circle cx="0" cy="10" r="2.6" fill="#fef08a" />
          </g>
          <g transform="translate(7,2) rotate(18)">
            <path d="M0 -10 C-5 -10 -7 -4 -7 2 L-10 8 L10 8 L7 2 C7 -4 5 -10 0 -10 Z" fill={color} stroke="#fff7d6" strokeWidth="0.8" />
            <circle cx="0" cy="10" r="2.6" fill="#fef08a" />
          </g>
          {/* Red bow */}
          <path d="M0 -9 C-9 -17 -13 -6 -3 -5 Z" fill="#e63946" />
          <path d="M0 -9 C9 -17 13 -6 3 -5 Z" fill="#e63946" />
          <circle cx="0" cy="-8" r="3" fill="#ff6b6b" />
        </g>
      );
    case 'bow':
      return (
        <g>
          <path d="M-2 0 L-10 17 L-3 14 L0 18 L0 2 Z" fill={color} />
          <path d="M2 0 L10 17 L3 14 L0 18 L0 2 Z" fill={color} />
          <path d="M-2 -1 C-16 -13 -20 4 -2 3 Z" fill={color} stroke="rgba(255,255,255,0.28)" strokeWidth="0.8" />
          <path d="M2 -1 C16 -13 20 4 2 3 Z" fill={color} stroke="rgba(255,255,255,0.28)" strokeWidth="0.8" />
          <rect x="-4" y="-3.5" width="8" height="7" rx="2.5" fill={color} stroke="rgba(255,255,255,0.45)" strokeWidth="0.9" />
        </g>
      );
    case 'mini-star':
    default:
      return (
        <g>
          <path
            d="M0 -13 L3.7 -4.1 L13 -3.5 L5.8 2.8 L8 12 L0 6.8 L-8 12 L-5.8 2.8 L-13 -3.5 L-3.7 -4.1 Z"
            fill={color}
            stroke="#fff7d6"
            strokeWidth="1"
            strokeLinejoin="round"
          />
        </g>
      );
  }
}

export function PalettePreviewIcon({ type, color }) {
  return (
    <svg viewBox="-26 -26 52 52" className="palette-item-svg" aria-hidden="true">
      <defs>
        <radialGradient id="baubleShade" cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="rgba(255,255,255,0.35)" />
          <stop offset="70%" stopColor="rgba(0,0,0,0)" />
          <stop offset="100%" stopColor="rgba(0,0,0,0.35)" />
        </radialGradient>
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
