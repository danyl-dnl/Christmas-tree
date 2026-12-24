let nextId = 100;

export function makeDecorationId() {
  nextId += 1;
  return `dec-${Date.now().toString(36)}-${nextId}`;
}

const PRESET_SLOTS = [
  // Top section
  { x: 282, y: 196, types: ['bauble-gloss', 'mini-star'] },
  { x: 320, y: 204, types: ['bell-single', 'bauble-matte'] },
  // Upper-mid
  { x: 256, y: 258, types: ['bauble-stripe', 'bauble-gloss'] },
  { x: 300, y: 274, types: ['bow', 'bauble-gloss'] },
  { x: 344, y: 262, types: ['bell-double', 'bauble-matte'] },
  // Mid
  { x: 228, y: 332, types: ['bauble-gloss', 'candycane'] },
  { x: 274, y: 346, types: ['bauble-matte', 'heart'] },
  { x: 326, y: 342, types: ['bauble-stripe', 'gingerbread'] },
  { x: 372, y: 328, types: ['bauble-gloss', 'bell-single'] },
  // Lower-mid
  { x: 204, y: 406, types: ['bow', 'bauble-stripe'] },
  { x: 250, y: 422, types: ['bell-single', 'bauble-gloss'] },
  { x: 302, y: 416, types: ['candycane', 'bauble-matte'] },
  { x: 350, y: 424, types: ['bauble-gloss', 'mini-star'] },
  { x: 396, y: 404, types: ['gingerbread', 'bauble-stripe'] },
  // Bottom
  { x: 178, y: 486, types: ['bauble-gloss', 'bell-double'] },
  { x: 228, y: 500, types: ['bauble-matte', 'bow'] },
  { x: 280, y: 508, types: ['bauble-stripe', 'bauble-gloss'] },
  { x: 332, y: 502, types: ['bell-single', 'heart'] },
  { x: 382, y: 492, types: ['candycane', 'bauble-gloss'] },
  { x: 424, y: 478, types: ['bow', 'bauble-matte'] },
  // Base skirt accents
  { x: 162, y: 542, types: ['bauble-stripe', 'mini-star'] },
  { x: 264, y: 562, types: ['bauble-gloss', 'bell-single'] },
  { x: 368, y: 556, types: ['bauble-matte', 'bauble-gloss'] },
  { x: 440, y: 538, types: ['bauble-gloss', 'mini-star'] },
];

const CURATED_PALETTES = [
  ['#e63946', '#f4c430', '#f8fafc', '#2a9d8f'],
  ['#f4c430', '#fbbf24', '#f8fafc', '#d62828'],
  ['#60a5fa', '#e0f2fe', '#a78bfa', '#f8fafc'],
  ['#e63946', '#f472b6', '#f4c430', '#fb923c'],
];

export function generateAutoDecorations() {
  const palette = CURATED_PALETTES[Math.floor(Math.random() * CURATED_PALETTES.length)];
  const jitter = () => (Math.random() - 0.5) * 14;

  const decorations = PRESET_SLOTS.map((slot, index) => {
    const type = slot.types[Math.random() > 0.4 ? 0 : 1];
    const color =
      type === 'bell-single' || type === 'bell-double' || type === 'mini-star'
        ? '#f4c430'
        : type === 'gingerbread'
        ? '#b4652f'
        : palette[index % palette.length];
    return {
      id: makeDecorationId(),
      type,
      x: Math.round(slot.x + jitter()),
      y: Math.round(slot.y + jitter() * 0.7),
      color,
      scale: Number((0.92 + Math.random() * 0.24).toFixed(2)),
    };
  });

  const toppers = ['star', 'northstar', 'snowflake', 'angel'];
  const garlands = ['ribbon', 'beads', 'tinsel'];
  return {
    decorations,
    topper: toppers[Math.floor(Math.random() * toppers.length)],
    topperColor: '#f4c430',
    garlandStyle: garlands[Math.floor(Math.random() * garlands.length)],
    garlandColor: palette[0],
  };
}
