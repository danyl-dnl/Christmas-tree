export const TREE_STYLES = [
  {
    id: 'classic',
    name: 'Classic Pine',
    description: 'Lush traditional layered evergreens',
    palette: ['#0f4d2e', '#145f39', '#1a7545', '#0b3822'],
    trunkColor: '#5c3a21',
    hasSnowDefault: false,
  },
  {
    id: 'frosted',
    name: 'Frosted Fir',
    description: 'Winter spruce dusted with fresh snow',
    palette: ['#1e5658', '#276b6d', '#338385', '#153d40'],
    trunkColor: '#5a4332',
    hasSnowDefault: true,
  },
  {
    id: 'modern',
    name: 'Modern Cone',
    description: 'Sleek minimalist Scandinavian silhouette',
    palette: ['#1f4e3d', '#2b6a53', '#357f64', '#16382c'],
    trunkColor: '#7a5438',
    hasSnowDefault: false,
  },
  {
    id: 'golden',
    name: 'Golden Spruce',
    description: 'Warm sunlit evergreen with amber shimmer',
    palette: ['#2e5225', '#3d6931', '#4d823e', '#213d1a'],
    trunkColor: '#54351c',
    hasSnowDefault: false,
  },
];

export const SCENES = [
  {
    id: 'midnight',
    name: 'Cozy Midnight',
    bgTop: '#0b132b',
    bgMid: '#152238',
    bgBottom: '#1c2541',
    floor: '#0f172a',
    glow: 'rgba(255, 209, 102, 0.22)',
  },
  {
    id: 'twilight',
    name: 'Snowy Twilight',
    bgTop: '#162447',
    bgMid: '#1f4068',
    bgBottom: '#2d3a6b',
    floor: '#1a233d',
    glow: 'rgba(186, 230, 253, 0.24)',
  },
  {
    id: 'hearth',
    name: 'Golden Hearth',
    bgTop: '#241112',
    bgMid: '#3b1c1c',
    bgBottom: '#4f2419',
    floor: '#21100f',
    glow: 'rgba(251, 146, 60, 0.28)',
  },
];

export const COLOR_SWATCHES = [
  { name: 'Crimson Red', value: '#e63946' },
  { name: 'Royal Gold', value: '#f4c430' },
  { name: 'Emerald', value: '#2a9d8f' },
  { name: 'Frost Blue', value: '#60a5fa' },
  { name: 'Pearl White', value: '#f8fafc' },
  { name: 'Rose Pink', value: '#f472b6' },
  { name: 'Plum Purple', value: '#a78bfa' },
  { name: 'Copper', value: '#f97316' },
];

export const TOPPERS = [
  { id: 'star', name: 'Classic Star', category: 'topper', defaultColor: '#f4c430' },
  { id: 'northstar', name: 'North Star', category: 'topper', defaultColor: '#fef08a' },
  { id: 'snowflake', name: 'Crystal Snow', category: 'topper', defaultColor: '#e0f2fe' },
  { id: 'angel', name: 'Festive Angel', category: 'topper', defaultColor: '#fde68a' },
];

export const DECORATION_ITEMS = [
  { id: 'bauble-gloss', name: 'Glossy Bauble', category: 'ornament', defaultColor: '#e63946' },
  { id: 'bauble-matte', name: 'Matte Bauble', category: 'ornament', defaultColor: '#2a9d8f' },
  { id: 'bauble-stripe', name: 'Striped Bauble', category: 'ornament', defaultColor: '#f4c430' },
  { id: 'candycane', name: 'Candy Cane', category: 'ornament', defaultColor: '#e63946' },
  { id: 'gingerbread', name: 'Gingerbread', category: 'ornament', defaultColor: '#b4652f' },
  { id: 'heart', name: 'Festive Heart', category: 'ornament', defaultColor: '#f472b6' },
  { id: 'bell-single', name: 'Jingle Bell', category: 'bell', defaultColor: '#f4c430' },
  { id: 'bell-double', name: 'Double Bells', category: 'bell', defaultColor: '#fbbf24' },
  { id: 'bow', name: 'Velvet Ribbon', category: 'ribbon', defaultColor: '#e63946' },
  { id: 'mini-star', name: 'Mini Star', category: 'ornament', defaultColor: '#fde047' },
];

export const GARLAND_STYLES = [
  { id: 'none', name: 'None', defaultColor: '#f4c430' },
  { id: 'ribbon', name: 'Velvet Ribbon', defaultColor: '#d62828' },
  { id: 'beads', name: 'Beaded Garland', defaultColor: '#f4c430' },
  { id: 'tinsel', name: 'Silver Tinsel', defaultColor: '#e2e8f0' },
];

export const LIGHT_PALETTES = [
  {
    id: 'warm',
    name: 'Warm Gold',
    colors: ['#ffe599', '#ffd166', '#ffb703', '#fff3b0'],
  },
  {
    id: 'frost',
    name: 'Icy White',
    colors: ['#f8fafc', '#bae6fd', '#e0f2fe', '#93c5fd'],
  },
  {
    id: 'candy',
    name: 'Red & Green',
    colors: ['#ff4d6d', '#38b000', '#ffd166', '#f8fafc'],
  },
  {
    id: 'rainbow',
    name: 'Festive Rainbow',
    colors: ['#ff595e', '#ffca3a', '#8ac926', '#1982c4', '#b565f2'],
  },
];

export const LIGHT_MODES = [
  { id: 'twinkle', name: 'Twinkle' },
  { id: 'steady', name: 'Steady' },
  { id: 'wave', name: 'Wave' },
  { id: 'chase', name: 'Chase' },
];

// Normalized positions for fairy lights draped across the tree silhouette (viewBox 0 0 600 720)
export const LIGHT_POSITIONS = [
  // Row 1 (top)
  { x: 274, y: 176 }, { x: 294, y: 184 }, { x: 314, y: 180 }, { x: 329, y: 170 },
  // Row 2
  { x: 245, y: 235 }, { x: 268, y: 246 }, { x: 294, y: 252 }, { x: 321, y: 247 }, { x: 344, y: 236 }, { x: 360, y: 222 },
  // Row 3
  { x: 218, y: 300 }, { x: 245, y: 314 }, { x: 275, y: 322 }, { x: 305, y: 324 }, { x: 334, y: 318 }, { x: 361, y: 308 }, { x: 382, y: 294 },
  // Row 4
  { x: 194, y: 368 }, { x: 222, y: 383 }, { x: 254, y: 393 }, { x: 286, y: 397 }, { x: 318, y: 395 }, { x: 350, y: 387 }, { x: 379, y: 375 }, { x: 404, y: 361 },
  // Row 5
  { x: 168, y: 440 }, { x: 200, y: 458 }, { x: 234, y: 469 }, { x: 269, y: 474 }, { x: 305, y: 474 }, { x: 340, y: 468 }, { x: 373, y: 458 }, { x: 404, y: 444 }, { x: 429, y: 428 },
  // Row 6 (bottom)
  { x: 146, y: 516 }, { x: 180, y: 534 }, { x: 216, y: 546 }, { x: 254, y: 553 }, { x: 292, y: 555 }, { x: 330, y: 551 }, { x: 367, y: 543 }, { x: 402, y: 531 }, { x: 433, y: 516 }, { x: 454, y: 500 },
];
