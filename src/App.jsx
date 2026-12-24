import React, { useEffect, useMemo, useRef, useState } from 'react';
import { SCENES } from './data/catalog';
import { generateAutoDecorations, makeDecorationId } from './utils/autoDecorate';
import { exportTreeAsPng } from './utils/exportImage';
import {
  playPlaceChime,
  playLightSwitch,
  playMagicChord,
  playDeletePop,
} from './utils/sound';
import SnowCanvas from './components/SnowCanvas';
import TopBar from './components/TopBar';
import TreeStage from './components/TreeStage';
import ControlPanel from './components/ControlPanel';
import SelectionBar from './components/SelectionBar';

const STORAGE_KEY = 'interactive_christmas_tree_v1';

const INITIAL_DECORATIONS = [
  { id: 'init-1', type: 'bauble-gloss', x: 268, y: 248, color: '#e63946', scale: 1.05 },
  { id: 'init-2', type: 'bell-single', x: 332, y: 256, color: '#f4c430', scale: 1 },
  { id: 'init-3', type: 'bow', x: 300, y: 318, color: '#e63946', scale: 1.1 },
  { id: 'init-4', type: 'bauble-stripe', x: 234, y: 358, color: '#f4c430', scale: 1 },
  { id: 'init-5', type: 'bauble-matte', x: 366, y: 352, color: '#2a9d8f', scale: 1 },
  { id: 'init-6', type: 'candycane', x: 206, y: 444, color: '#e63946', scale: 1.05 },
  { id: 'init-7', type: 'bell-double', x: 314, y: 442, color: '#fbbf24', scale: 1.05 },
  { id: 'init-8', type: 'bauble-gloss', x: 394, y: 438, color: '#60a5fa', scale: 1 },
  { id: 'init-9', type: 'bauble-gloss', x: 178, y: 516, color: '#f4c430', scale: 1.1 },
  { id: 'init-10', type: 'heart', x: 262, y: 522, color: '#f472b6', scale: 1 },
  { id: 'init-11', type: 'gingerbread', x: 348, y: 520, color: '#b4652f', scale: 1.05 },
  { id: 'init-12', type: 'bauble-stripe', x: 422, y: 508, color: '#e63946', scale: 1.05 },
];

function loadSavedState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export default function App() {
  const saved = useMemo(() => loadSavedState(), []);
  const svgRef = useRef(null);

  const [treeStyleId, setTreeStyleId] = useState(saved?.treeStyleId || 'classic');
  const [snowDusting, setSnowDusting] = useState(saved?.snowDusting ?? true);
  const [showGifts, setShowGifts] = useState(saved?.showGifts ?? true);
  const [topper, setTopper] = useState(saved?.topper || 'star');
  const [topperColor, setTopperColor] = useState(saved?.topperColor || '#f4c430');
  const [garlandStyle, setGarlandStyle] = useState(saved?.garlandStyle || 'ribbon');
  const [garlandColor, setGarlandColor] = useState(saved?.garlandColor || '#d62828');

  const [lightsOn, setLightsOn] = useState(saved?.lightsOn ?? true);
  const [lightPaletteId, setLightPaletteId] = useState(saved?.lightPaletteId || 'warm');
  const [lightMode, setLightMode] = useState(saved?.lightMode || 'twinkle');
  const [lightBrightness, setLightBrightness] = useState(saved?.lightBrightness ?? 0.9);

  const [sceneId, setSceneId] = useState(saved?.sceneId || 'midnight');
  const [snowIntensity, setSnowIntensity] = useState(saved?.snowIntensity ?? 0.7);
  const [soundEnabled, setSoundEnabled] = useState(true);

  const [decorations, setDecorations] = useState(saved?.decorations || INITIAL_DECORATIONS);
  const [history, setHistory] = useState([]);
  const [future, setFuture] = useState([]);

  const [activeTool, setActiveTool] = useState('bauble-gloss');
  const [activeColor, setActiveColor] = useState('#e63946');
  const [activeScale, setActiveScale] = useState(1);
  const [selectedId, setSelectedId] = useState(null);
  const [sparkleBurst, setSparkleBurst] = useState(null);

  const activeScene = useMemo(
    () => SCENES.find((s) => s.id === sceneId) || SCENES[0],
    [sceneId]
  );

  const selectedDecoration = useMemo(
    () => decorations.find((d) => d.id === selectedId) || null,
    [decorations, selectedId]
  );

  // Persist to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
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
          sceneId,
          snowIntensity,
          decorations,
        })
      );
    } catch {
      // Ignore storage quota issues
    }
  }, [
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
    sceneId,
    snowIntensity,
    decorations,
  ]);

  // Helper to commit decoration state changes with Undo history
  const commitDecorations = (next) => {
    setHistory((prev) => [...prev.slice(-29), decorations]);
    setFuture([]);
    setDecorations(next);
  };

  const triggerSparkle = (x, y, count = 16) => {
    setSparkleBurst({ id: Date.now() + Math.random(), x, y, count });
  };

  const handlePlaceDecoration = (x, y, clientX, clientY) => {
    if (!activeTool) return;
    const item = {
      id: makeDecorationId(),
      type: activeTool,
      x,
      y,
      color: activeColor,
      scale: activeScale,
    };
    commitDecorations([...decorations, item]);
    setSelectedId(item.id);
    playPlaceChime(soundEnabled);
    triggerSparkle(clientX, clientY, 14);
  };

  const handleMoveDecoration = (id, x, y) => {
    setDecorations((prev) => prev.map((d) => (d.id === id ? { ...d, x, y } : d)));
  };

  const handleDeleteDecoration = (id) => {
    commitDecorations(decorations.filter((d) => d.id !== id));
    if (selectedId === id) setSelectedId(null);
    playDeletePop(soundEnabled);
  };

  const handleChangeSelectedColor = (color) => {
    if (!selectedId) return;
    commitDecorations(decorations.map((d) => (d.id === selectedId ? { ...d, color } : d)));
  };

  const handleChangeSelectedScale = (scale) => {
    if (!selectedId) return;
    commitDecorations(decorations.map((d) => (d.id === selectedId ? { ...d, scale } : d)));
  };

  const handleUndo = () => {
    if (history.length === 0) return;
    const previous = history[history.length - 1];
    setHistory((prev) => prev.slice(0, -1));
    setFuture((prev) => [decorations, ...prev]);
    setDecorations(previous);
    setSelectedId(null);
  };

  const handleRedo = () => {
    if (future.length === 0) return;
    const next = future[0];
    setFuture((prev) => prev.slice(1));
    setHistory((prev) => [...prev, decorations]);
    setDecorations(next);
    setSelectedId(null);
  };

  const handleClear = () => {
    if (decorations.length === 0) return;
    commitDecorations([]);
    setSelectedId(null);
    playDeletePop(soundEnabled);
  };

  const handleAutoDecorate = () => {
    const preset = generateAutoDecorations();
    commitDecorations(preset.decorations);
    setTopper(preset.topper);
    setTopperColor(preset.topperColor);
    setGarlandStyle(preset.garlandStyle);
    setGarlandColor(preset.garlandColor);
    setLightsOn(true);
    setSelectedId(null);
    playMagicChord(soundEnabled);
    triggerSparkle(window.innerWidth * 0.4, window.innerHeight * 0.45, 34);
  };

  const handleToggleLights = () => {
    setLightsOn((prev) => {
      const next = !prev;
      playLightSwitch(soundEnabled, next);
      if (next) triggerSparkle(window.innerWidth * 0.4, window.innerHeight * 0.35, 24);
      return next;
    });
  };

  const handleSelectTool = (toolId, defaultColor) => {
    setActiveTool(toolId);
    if (toolId && defaultColor) {
      setActiveColor(defaultColor);
    }
  };

  const handleChangeTreeStyle = (style) => {
    setTreeStyleId(style.id);
    if (style.hasSnowDefault) setSnowDusting(true);
  };

  const handleExport = () => {
    exportTreeAsPng(svgRef.current, activeScene, 'my-christmas-tree.png');
    triggerSparkle(window.innerWidth * 0.5, window.innerHeight * 0.2, 22);
  };

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setActiveTool(null);
        setSelectedId(null);
      } else if ((e.key === 'Delete' || e.key === 'Backspace') && selectedId) {
        if (document.activeElement?.tagName === 'INPUT') return;
        e.preventDefault();
        handleDeleteDecoration(selectedId);
      } else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (e.shiftKey) handleRedo();
        else handleUndo();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const appStyle = {
    '--bg-top': activeScene.bgTop,
    '--bg-mid': activeScene.bgMid,
    '--bg-bottom': activeScene.bgBottom,
    '--scene-glow': activeScene.glow,
  };

  return (
    <div className={`app-shell ${lightsOn ? 'scene-lit' : 'scene-dim'}`} style={appStyle}>
      <SnowCanvas intensity={snowIntensity} sparkleBurst={sparkleBurst} />

      <TopBar
        lightsOn={lightsOn}
        onToggleLights={handleToggleLights}
        onAutoDecorate={handleAutoDecorate}
        onUndo={handleUndo}
        onRedo={handleRedo}
        canUndo={history.length > 0}
        canRedo={future.length > 0}
        onClear={handleClear}
        onExport={handleExport}
        soundEnabled={soundEnabled}
        onToggleSound={() => setSoundEnabled((prev) => !prev)}
      />

      <main className="workspace">
        <section className="stage-area">
          <TreeStage
            treeStyleId={treeStyleId}
            snowDusting={snowDusting}
            showGifts={showGifts}
            topper={topper}
            topperColor={topperColor}
            garlandStyle={garlandStyle}
            garlandColor={garlandColor}
            lightsOn={lightsOn}
            lightPaletteId={lightPaletteId}
            lightMode={lightMode}
            lightBrightness={lightBrightness}
            decorations={decorations}
            activeTool={activeTool}
            activeColor={activeColor}
            activeScale={activeScale}
            selectedId={selectedId}
            onPlaceDecoration={handlePlaceDecoration}
            onMoveDecoration={handleMoveDecoration}
            onSelectDecoration={setSelectedId}
            onDeleteDecoration={handleDeleteDecoration}
            svgRef={svgRef}
          />

          <SelectionBar
            item={selectedDecoration}
            onChangeColor={handleChangeSelectedColor}
            onChangeScale={handleChangeSelectedScale}
            onDelete={() => selectedId && handleDeleteDecoration(selectedId)}
            onClose={() => setSelectedId(null)}
          />
        </section>

        <ControlPanel
          treeStyleId={treeStyleId}
          onChangeTreeStyle={handleChangeTreeStyle}
          snowDusting={snowDusting}
          onToggleSnowDusting={setSnowDusting}
          showGifts={showGifts}
          onToggleGifts={setShowGifts}
          topper={topper}
          onChangeTopper={setTopper}
          topperColor={topperColor}
          onChangeTopperColor={setTopperColor}
          garlandStyle={garlandStyle}
          onChangeGarlandStyle={(style, defColor) => {
            setGarlandStyle(style);
            if (style !== 'none' && defColor) setGarlandColor(defColor);
          }}
          garlandColor={garlandColor}
          onChangeGarlandColor={setGarlandColor}
          activeTool={activeTool}
          onSelectTool={handleSelectTool}
          activeColor={activeColor}
          onChangeActiveColor={(c) => {
            setActiveColor(c);
            if (selectedId) handleChangeSelectedColor(c);
          }}
          activeScale={activeScale}
          onChangeActiveScale={setActiveScale}
          lightsOn={lightsOn}
          onToggleLights={handleToggleLights}
          lightPaletteId={lightPaletteId}
          onChangeLightPalette={setLightPaletteId}
          lightMode={lightMode}
          onChangeLightMode={setLightMode}
          lightBrightness={lightBrightness}
          onChangeLightBrightness={setLightBrightness}
          sceneId={sceneId}
          onChangeScene={setSceneId}
          snowIntensity={snowIntensity}
          onChangeSnowIntensity={setSnowIntensity}
          decorationCount={decorations.length}
        />
      </main>
    </div>
  );
}
