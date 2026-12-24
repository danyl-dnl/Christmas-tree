# 🎄 Interactive Christmas Tree

An interactive web application that lets users design, customize, and animate their own festive Christmas tree — built for the **Day 2: Interactive Christmas Tree** challenge.

## ✨ Features

- **4 Tree Styles**: Switch between *Classic Pine*, *Frosted Fir*, *Modern Cone*, and *Golden Spruce* — plus toggleable snow dusting and gift boxes under the tree.
- **Rich Decorations**: Place, drag to reposition, recolor, resize, and delete:
  - **Toppers**: Classic Star, North Star, Crystal Snowflake, and Festive Angel
  - **Ornaments**: Glossy Bauble, Matte Bauble, Striped Bauble, Candy Cane, Gingerbread, Festive Heart, Mini Star
  - **Bells**: Single Jingle Bell, Double Ribbon Bells
  - **Ribbons & Garlands**: Draggable Velvet Ribbon bows + full-tree Velvet Ribbon, Beaded Garland, and Silver Tinsel wraps
- **Custom Colors**: Curated festive swatches + full native color picker for ornaments, toppers, and garlands.
- **Interactive Lights**:
  - Prominent **Lights On / Off** toggle with ambient glow shift
  - 4 color palettes (*Warm Gold*, *Icy White*, *Red & Green*, *Festive Rainbow*)
  - 4 animation modes (*Twinkle*, *Steady*, *Wave*, *Chase*) + brightness slider
- **Festive Ambiance & Polish**:
  - 3 background scenes (*Cozy Midnight*, *Snowy Twilight*, *Golden Hearth*)
  - Smooth HTML5 Canvas **falling snow** with adjustable intensity
  - Sparkle burst particles & optional Web Audio festive chimes
  - **Magic Auto-Decorate** one-click curated preset
  - **Undo / Redo**, Clear, keyboard shortcuts (`Esc`, `Delete`, `Ctrl/Cmd+Z`)
  - **Save PNG** high-resolution snapshot export
  - Automatic `localStorage` persistence

## 🛠️ Tech Stack

- **React 18** + **Vite 6**
- **SVG** interactive tree stage & vector decorations
- **HTML5 Canvas** for snowfall & sparkle particles
- **Web Audio API** for optional chime effects
- **Lucide React** icons

## 🚀 Getting Started

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## 🎮 Controls

- **Select** an ornament/bell/ribbon in the sidebar, then **click the tree** to place it.
- **Drag** any placed decoration to reposition it.
- **Click** a placed decoration to open the floating bar to **recolor**, **resize**, or **delete** it.
- **Right-click** any placed decoration for quick delete.
- Press **`Esc`** to stop placing, **`Delete`** to remove the selected ornament, or **`Ctrl/Cmd + Z`** to undo.

## 📋 Submission Notes

- Live demo video renamed as `FirstName_LastName.mp4` uploaded to Google Drive with **Anyone with the link – Viewer** access.
- Both GitHub repository link and Google Drive demo video link submitted via the challenge form before **11:59 PM IST**.
