# Evergreen — Interactive 3D Christmas Tree

An interactive 3D Christmas tree decorator built with **React**, **Vite**, and **Three.js**. Designed to work smoothly across desktop, tablet, and mobile devices with automatic quality scaling.

## How to Run

```bash
# Install dependencies
npm install

# Start the local development server
npm run dev

# Build for production
npm run build

# Preview the production build
npm run preview
```

## Features

- **Three realistic 3D tree species**: *Noble fir*, *Norway spruce*, and *Scotch pine*, rendered with picture-card previews, plus optional snow dusting, gifts under the tree, and wall tone swatches.
- **Handcrafted 3D ornaments & garlands**: Place, drag to reposition, resize, recolour, and remove 10 ornament types using rendered 3D thumbnails, alongside beaded, velvet ribbon, and tinsel garlands and 4 toppers.
- **One-click decorating**: **Decorate for me** generates a balanced arrangement with matching garland and topper.
- **Tree lights**: On/off switch, brightness and warmth sliders (cool ivory to candle amber), 4 bulb colour palettes, and 4 animation modes.
- **Responsive controls**:
  - Desktop: collapsible right side panel with camera framing that keeps the tree and gifts clear.
  - Mobile: swipeable bottom sheet sharing the same **Decorate**, **Tree**, and **Lights** tabs with `44px` touch targets.
- **Floating toolbar**: Undo, Redo, Save photo (PNG), Sound toggle, Clear (undoable), and a Settings menu for **High / Balanced / Eco** graphics tiers.
- **Accessibility & keyboard support**: Visible focus rings, ARIA labels and live announcements, `prefers-reduced-motion` support, and shortcuts (`ArrowLeft` / `ArrowRight` to rotate, `Ctrl/Cmd + Z` to undo, `Ctrl/Cmd + Shift + Z` / `Y` to redo, `Delete` / `Backspace` to remove selected ornament, `Esc` to dismiss).

## Asset Credits

- **3D scene, foliage, ornaments, garlands & room**: Procedurally generated in [Three.js](https://threejs.org/) (no external 3D models or image textures required).
- **Procedural textures & thumbnails**: Generated at runtime via the HTML5 Canvas API and offscreen WebGL rendering.
- **Sound effects**: Synthesized at runtime with the Web Audio API (no external audio files).
- **UI icons**: [Lucide React](https://lucide.dev/).
- **Typography**: [Instrument Sans](https://fonts.google.com/specimen/Instrument+Sans) and [Libre Caslon Text](https://fonts.google.com/specimen/Libre+Caslon+Text) via Google Fonts.
- **Core frameworks**: [React](https://react.dev/) and [Vite](https://vite.dev/).
