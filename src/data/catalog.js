export const TREE_STYLES = [
  {
    id: 'classic',
    name: 'Noble Fir',
    description: 'Deep forest evergreen with layered boughs',
    palette: ['#0c2d1c', '#134229', '#1c5938', '#06190f'],
    trunkColor: '#462c1a',
    hasSnowDefault: false,
  },
  {
    id: 'frosted',
    name: 'Alpine Snow',
    description: 'Blue-green spruce dusted with fresh powder',
    palette: ['#133336', '#1c4a4e', '#286468', '#0a1e21'],
    trunkColor: '#4a3525',
    hasSnowDefault: true,
  },
  {
    id: 'modern',
    name: 'Nordic Sculpted',
    description: 'Architectural silhouette with clean lines',
    palette: ['#15382c', '#1e4f3f', '#286853', '#0b211a'],
    trunkColor: '#5c402c',
    hasSnowDefault: false,
  },
  {
    id: 'golden',
    name: 'Fraser Spruce',
    description: 'Warm olive-pine needles with sunlit tips',
    palette: ['#1e3819', '#2b4f23', '#39682e', '#10210d'],
    trunkColor: '#422816',
    hasSnowDefault: false,
  },
];

export const SCENES = [
  {
    id: 'midnight',
    name: 'Silent Night',
    bgTop: '#080c14',
    bgMid: '#0f1724',
    bgBottom: '#161e2e',
    floor: '#0b0e14',
    glow: 'rgba(255, 206, 132, 0.24)',
    bokeh: 'rgba(255, 218, 160, 0.14)',
  },
  {
    id: 'hearth',
    name: 'Fireside Study',
    bgTop: '#140c0a',
    bgMid: '#241410',
    bgBottom: '#2d1912',
    floor: '#120a07',
    glow: 'rgba(251, 168, 92, 0.28)',
    bokeh: 'rgba(255, 180, 110, 0.15)',
  },
  {
    id: 'twilight',
    name: 'Winter Conservatory',
    bgTop: '#0e1726',
    bgMid: '#192942',
    bgBottom: '#223654',
    floor: '#0e1624',
    glow: 'rgba(196, 224, 255, 0.22)',
    bokeh: 'rgba(210, 232, 255, 0.14)',
  },
];

export const COLOR_SWATCHES = [
  { name: 'Burgundy', value: '#9e1b24' },
  { name: 'Champagne Gold', value: '#d4af37' },
  { name: 'Forest Sage', value: '#2d6a4f' },
  { name: 'Winter Slate', value: '#6b9ac4' },
  { name: 'Alabaster', value: '#f1ede4' },
  { name: 'Dusty Rose', value: '#c97b84' },
  { name: 'Antique Copper', value: '#b86b35' },
  { name: 'Midnight Plum', value: '#5c4b73' },
];

export const TOPPERS = [
  { id: 'star', name: 'Brass Star', category: 'topper', defaultColor: '#e2bd56' },
  { id: 'northstar', name: 'Bethlehem Star', category: 'topper', defaultColor: '#f5dc86' },
  { id: 'snowflake', name: 'Crystal Star', category: 'topper', defaultColor: '#e2eef8' },
  { id: 'angel', name: 'Heirloom Angel', category: 'topper', defaultColor: '#ebd494' },
];

export const DECORATION_ITEMS = [
  { id: 'bauble-gloss', name: 'Glass Bauble', category: 'ornament', defaultColor: '#9e1b24' },
  { id: 'bauble-matte', name: 'Velvet Bauble', category: 'ornament', defaultColor: '#2d6a4f' },
  { id: 'bauble-stripe', name: 'Filigree Bauble', category: 'ornament', defaultColor: '#d4af37' },
  { id: 'candycane', name: 'Peppermint Cane', category: 'ornament', defaultColor: '#b5232b' },
  { id: 'gingerbread', name: 'Spiced Cookie', category: 'ornament', defaultColor: '#9c5a2d' },
  { id: 'heart', name: 'Glass Heart', category: 'ornament', defaultColor: '#c97b84' },
  { id: 'bell-single', name: 'Brass Bell', category: 'bell', defaultColor: '#d4af37' },
  { id: 'bell-double', name: 'Sleigh Bells', category: 'bell', defaultColor: '#d4af37' },
  { id: 'bow', name: 'Velvet Bow', category: 'ribbon', defaultColor: '#8c161e' },
  { id: 'mini-star', name: 'Gilded Star', category: 'ornament', defaultColor: '#e2bd56' },
];

export const GARLAND_STYLES = [
  { id: 'none', name: 'None', defaultColor: '#d4af37' },
  { id: 'ribbon', name: 'Velvet Ribbon', defaultColor: '#8c161e' },
  { id: 'beads', name: 'Pearl & Gold Beads', defaultColor: '#e2bd56' },
  { id: 'tinsel', name: 'Fine Tinsel', defaultColor: '#d9e0e8' },
];

export const LIGHT_PALETTES = [
  {
    id: 'warm',
    name: 'Warm Incandescent',
    colors: ['#ffdf9e', '#ffd07b', '#ffbe5c', '#ffe9ba'],
  },
  {
    id: 'frost',
    name: 'Soft Moonlight',
    colors: ['#f8fafc', '#dbeafe', '#eff6ff', '#cbd5e1'],
  },
  {
    id: 'candy',
    name: 'Vintage Jewel',
    colors: ['#e65c65', '#4ea86d', '#f3c65f', '#72a8e8'],
  },
  {
    id: 'rainbow',
    name: 'Festive Multicolor',
    colors: ['#e85d5d', '#f0b849', '#56ab6d', '#5497d6', '#a875d4'],
  },
];

export const LIGHT_MODES = [
  { id: 'twinkle', name: 'Gentle Twinkle' },
  { id: 'steady', name: 'Steady Glow' },
  { id: 'wave', name: 'Breathing Wave' },
  { id: 'chase', name: 'Sparkle Chase' },
];

export const LIGHT_POSITIONS = [
  { x: 274, y: 176 }, { x: 294, y: 184 }, { x: 314, y: 180 }, { x: 329, y: 170 },
  { x: 245, y: 235 }, { x: 268, y: 246 }, { x: 294, y: 252 }, { x: 321, y: 247 }, { x: 344, y: 236 }, { x: 360, y: 222 },
  { x: 218, y: 300 }, { x: 245, y: 314 }, { x: 275, y: 322 }, { x: 305, y: 324 }, { x: 334, y: 318 }, { x: 361, y: 308 }, { x: 382, y: 294 },
  { x: 194, y: 368 }, { x: 222, y: 383 }, { x: 254, y: 393 }, { x: 286, y: 397 }, { x: 318, y: 395 }, { x: 350, y: 387 }, { x: 379, y: 375 }, { x: 404, y: 361 },
  { x: 168, y: 440 }, { x: 200, y: 458 }, { x: 234, y: 469 }, { x: 269, y: 474 }, { x: 305, y: 474 }, { x: 340, y: 468 }, { x: 373, y: 458 }, { x: 404, y: 444 }, { x: 429, y: 428 },
  { x: 146, y: 516 }, { x: 180, y: 534 }, { x: 216, y: 546 }, { x: 254, y: 553 }, { x: 292, y: 555 }, { x: 330, y: 551 }, { x: 367, y: 543 }, { x: 402, y: 531 }, { x: 433, y: 516 }, { x: 454, y: 500 },
];
