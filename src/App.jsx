import React, { Component, useCallback, useEffect, useRef, useState } from 'react';
import { createChristmasScene } from './scene/createScene';
import { renderCatalogThumbnails } from './scene/renderThumbnails';
import { ORNAMENT_CATALOG } from './scene/catalog3d';
import { playPlaceChime, playDeletePop, playMagicChord, playLightSwitch } from './utils/sound';
import FloatingToolbar from './components/FloatingToolbar';
import SidePanel from './components/SidePanel';
import SelectedOrnamentPopover from './components/SelectedOrnamentPopover';

class SceneErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, message: error?.message || 'Unable to start the 3D scene.' };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="fallback-screen" role="alert">
          <h1>Evergreen</h1>
          <p>
            Your browser or device could not start the 3D Christmas tree view.
            Try refreshing, closing other graphics-heavy tabs, or enabling hardware acceleration.
          </p>
          <p className="fallback-detail">{this.state.message}</p>
          <button type="button" onClick={() => window.location.reload()}>
            Reload page
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

function EvergreenApp() {
  const mountRef = useRef(null);
  const sceneRef = useRef(null);
  const decorationsRef = useRef([]);
  const historyRef = useRef([]);
  const futureRef = useRef([]);
  const soundRef = useRef(true);

  const [isReady, setIsReady] = useState(false);
  const [webglError, setWebglError] = useState('');
  const [contextLost, setContextLost] = useState(false);
  const [qualityTier, setQualityTier] = useState('high');
  const [viewport, setViewport] = useState({
    w: typeof window !== 'undefined' ? window.innerWidth : 1280,
    h: typeof window !== 'undefined' ? window.innerHeight : 800,
  });

  // Panel & tab state (desktop defaults open; mobile defaults collapsed so full tree greets user)
  const [panelOpen, setPanelOpen] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth > 768 : true
  );
  const [activeTab, setActiveTab] = useState('decorate');
  const [thumbnails, setThumbnails] = useState({ ornaments: {}, trees: {} });

  // Tree & decoration state
  const [species, setSpecies] = useState('fir');
  const [snowDusting, setSnowDusting] = useState(false);
  const [showGifts, setShowGifts] = useState(true);
  const [wallColor, setWallColor] = useState('#ffffff');

  const [lightsOn, setLightsOn] = useState(true);
  const [lightBrightness, setLightBrightness] = useState(1.0);
  const [lightWarmth, setLightWarmth] = useState(0.78);
  const [lightPalette, setLightPalette] = useState('warm');
  const [lightMode, setLightMode] = useState('twinkle');

  const [garland, setGarland] = useState('beads');
  const [topper, setTopper] = useState('bethlehem');
  const [activeTool, setActiveTool] = useState('glass-bauble');
  const [activeColor, setActiveColor] = useState('#8d2b32');
  const [activeScale, setActiveScale] = useState(1.25);

  const [selectedInfo, setSelectedInfo] = useState(null); // { id, pos, data }
  const [history, setHistory] = useState([]);
  const [future, setFuture] = useState([]);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [hasPlacedOnce, setHasPlacedOnce] = useState(false);
  const [announcement, setAnnouncement] = useState('');

  useEffect(() => {
    soundRef.current = soundEnabled;
  }, [soundEnabled]);

  const announce = useCallback((text) => {
    setAnnouncement(text);
  }, []);

  const commitDecorations = useCallback((next, prevOverride) => {
    const prev = prevOverride ?? decorationsRef.current;
    const nextHistory = [...historyRef.current.slice(-29), prev];
    historyRef.current = nextHistory;
    futureRef.current = [];
    decorationsRef.current = next;
    setHistory(nextHistory);
    setFuture([]);
  }, []);

  // Track viewport size for popover bounds
  useEffect(() => {
    const onResize = () => {
      setViewport({ w: window.innerWidth, h: window.innerHeight });
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // Mount Three.js scene
  useEffect(() => {
    if (!mountRef.current) return undefined;
    let ctrl = null;
    const initialPanelOpen = window.innerWidth > 768;

    try {
      ctrl = createChristmasScene(
        mountRef.current,
        {
          species: 'fir',
          lightsOn: true,
          lightBrightness: 1.0,
          lightWarmth: 0.78,
          garlandStyle: 'beads',
          garlandColor: '#c9a65d',
          topperType: 'bethlehem',
          topperColor: '#b79147',
          activeTool: 'glass-bauble',
          activeColor: '#8d2b32',
          activeScale: 1.25,
          panelOpen: initialPanelOpen,
        },
        {
          onReady: () => {
            setIsReady(true);
            // Render studio 3D thumbnails right after first frame without delaying paint
            const runThumbs = () => {
              try {
                const rendered = renderCatalogThumbnails();
                setThumbnails(rendered);
              } catch {
                // Keep clean swatch placeholders if offscreen WebGL fails
              }
            };
            if (typeof requestIdleCallback !== 'undefined') {
              requestIdleCallback(runThumbs, { timeout: 600 });
            } else {
              setTimeout(runThumbs, 80);
            }
          },
          onContextLost: () => setContextLost(true),
          onContextRestored: () => setContextLost(false),
          onSelect: (id, pos, data) => {
            if (!id) setSelectedInfo(null);
            else setSelectedInfo({ id, pos, data });
          },
          onPlaceSound: () => playPlaceChime(soundRef.current),
          onDeleteSound: () => playDeletePop(soundRef.current),
          onDecorationsChange: (next) => {
            commitDecorations(next);
            setHasPlacedOnce(true);
          },
        }
      );
      sceneRef.current = ctrl;
      decorationsRef.current = ctrl.getDecorations();
      const stats = ctrl.getStats();
      if (stats?.qualityTier) setQualityTier(stats.qualityTier);
    } catch (err) {
      setWebglError(err?.message || 'WebGL is not supported on this device.');
    }

    return () => {
      ctrl?.dispose();
      sceneRef.current = null;
    };
  }, [commitDecorations]);

  const handleTogglePanel = useCallback((explicit) => {
    setPanelOpen((prev) => {
      const next = typeof explicit === 'boolean' ? explicit : !prev;
      sceneRef.current?.setPanelOpen(next);
      return next;
    });
  }, []);

  const handleSpecies = useCallback(
    (s) => {
      setSpecies(s);
      sceneRef.current?.setSpecies(s, snowDusting);
      announce(`Switched tree to ${s}`);
    },
    [snowDusting, announce]
  );

  const handleToggleSnowDusting = useCallback(
    (next) => {
      setSnowDusting(next);
      sceneRef.current?.setSpecies(species, next);
      announce(next ? 'Snow dusting enabled' : 'Snow dusting removed');
    },
    [species, announce]
  );

  const handleToggleGifts = useCallback((next) => {
    setShowGifts(next);
    sceneRef.current?.setShowGifts(next);
  }, []);

  const handleWallColor = useCallback((hex) => {
    setWallColor(hex);
    sceneRef.current?.setWallColor(hex);
  }, []);

  const handleQuality = useCallback(
    (tier) => {
      setQualityTier(tier);
      sceneRef.current?.setQualityTier(tier);
      announce(`Graphics quality set to ${tier}`);
    },
    [announce]
  );

  const handleToggleLights = useCallback(
    (next) => {
      setLightsOn(next);
      playLightSwitch(soundRef.current, next);
      sceneRef.current?.setLightsOn(next);
      announce(next ? 'Tree lights turned on' : 'Tree lights turned off');
    },
    [announce]
  );

  const handleBrightness = useCallback((val) => {
    setLightBrightness(val);
    sceneRef.current?.setLightBrightness(val);
  }, []);

  const handleWarmth = useCallback((val) => {
    setLightWarmth(val);
    sceneRef.current?.setLightWarmth(val);
  }, []);

  const handlePalette = useCallback((palId) => {
    setLightPalette(palId);
    sceneRef.current?.setLightPalette(palId);
  }, []);

  const handleMode = useCallback((mode) => {
    setLightMode(mode);
    sceneRef.current?.setLightMode(mode);
  }, []);

  const handleGarland = useCallback(
    (id, col) => {
      setGarland(id);
      sceneRef.current?.setGarland(id, col);
      announce(`Garland changed`);
    },
    [announce]
  );

  const handleTopper = useCallback(
    (id, col) => {
      setTopper(id);
      sceneRef.current?.setTopper(id, col);
      announce(`Tree topper changed`);
    },
    [announce]
  );

  const handleSelectTool = useCallback(
    (item) => {
      setActiveTool((prev) => {
        const next = prev === item.id ? null : item.id;
        if (next) {
          setActiveColor(item.defaultColor);
          setActiveScale(item.baseSize);
          sceneRef.current?.setTool(next, item.defaultColor, item.baseSize);
          announce(`Selected ${item.name}. Tap a branch to hang it.`);
        } else {
          sceneRef.current?.setTool(null);
          announce('Placement tool cleared');
        }
        return next;
      });
    },
    [announce]
  );

  const handleSelectColor = useCallback(
    (hex) => {
      setActiveColor(hex);
      if (activeTool) {
        sceneRef.current?.setTool(activeTool, hex, activeScale);
      }
      if (selectedInfo?.id) {
        const next = sceneRef.current?.updateSelectedOrnament({ color: hex });
        if (next) {
          commitDecorations(next);
        }
      }
    },
    [activeTool, activeScale, selectedInfo, commitDecorations]
  );

  const handleChangeScale = useCallback(
    (val) => {
      setActiveScale(val);
      if (activeTool) {
        sceneRef.current?.setTool(activeTool, activeColor, val);
      }
    },
    [activeTool, activeColor]
  );

  const handleDecorateForMe = useCallback(() => {
    const res = sceneRef.current?.decorateForMe();
    if (res) {
      commitDecorations(res.decorations);
      setGarland(res.garlandStyle);
      setTopper(res.topperType);
      setLightsOn(true);
      setSelectedInfo(null);
      setHasPlacedOnce(true);
      playMagicChord(soundRef.current);
      announce(`Tree decorated with ${res.decorations.length} ornaments`);
    }
  }, [announce, commitDecorations]);

  const handleClear = useCallback(() => {
    const prev = sceneRef.current?.clearDecorations();
    if (prev && prev.length > 0) {
      commitDecorations([], prev);
      setSelectedInfo(null);
      playDeletePop(soundRef.current);
      announce('Cleared all ornaments. Press Undo to restore.');
    }
  }, [announce, commitDecorations]);

  const handleSavePhoto = useCallback(() => {
    const url = sceneRef.current?.capturePhoto();
    if (!url) return;
    const a = document.createElement('a');
    a.href = url;
    a.download = `evergreen-${species}.png`;
    a.click();
    announce('Photo saved');
  }, [species, announce]);

  const handleUndo = useCallback(() => {
    const h = historyRef.current;
    if (!h.length) return;
    const prev = h[h.length - 1];
    const nextHistory = h.slice(0, -1);
    const nextFuture = [decorationsRef.current, ...futureRef.current];
    historyRef.current = nextHistory;
    futureRef.current = nextFuture;
    decorationsRef.current = prev;
    setHistory(nextHistory);
    setFuture(nextFuture);
    sceneRef.current?.clearSelection();
    sceneRef.current?.setDecorations(prev);
    setSelectedInfo(null);
    announce('Undid last change');
  }, [announce]);

  const handleRedo = useCallback(() => {
    const f = futureRef.current;
    if (!f.length) return;
    const next = f[0];
    const nextHistory = [...historyRef.current, decorationsRef.current];
    const nextFuture = f.slice(1);
    historyRef.current = nextHistory;
    futureRef.current = nextFuture;
    decorationsRef.current = next;
    setHistory(nextHistory);
    setFuture(nextFuture);
    sceneRef.current?.clearSelection();
    sceneRef.current?.setDecorations(next);
    setSelectedInfo(null);
    announce('Redid change');
  }, [announce]);

  const handleResizeSelected = useCallback((delta) => {
    if (!selectedInfo?.data) return;
    const nextScale = Math.max(0.7, Math.min(2.1, Number(((selectedInfo.data.scale || 1.25) + delta).toFixed(2))));
    const next = sceneRef.current?.updateSelectedOrnament({ scale: nextScale });
    if (next) {
      commitDecorations(next);
    }
  }, [selectedInfo, commitDecorations]);

  const handleRemoveSelected = useCallback(() => {
    const next = sceneRef.current?.deleteSelectedOrnament();
    if (next) {
      commitDecorations(next);
      setSelectedInfo(null);
      playDeletePop(soundRef.current);
      announce('Ornament removed');
    }
  }, [announce, commitDecorations]);

  useEffect(() => {
    const onKey = (e) => {
      const tag = e.target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (e.shiftKey) handleRedo();
        else handleUndo();
        return;
      }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'y') {
        e.preventDefault();
        handleRedo();
        return;
      }
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        sceneRef.current?.rotateBy(-0.22);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        sceneRef.current?.rotateBy(0.22);
      } else if (e.key === 'Escape') {
        setActiveTool(null);
        sceneRef.current?.setTool(null);
        sceneRef.current?.clearSelection();
        setSelectedInfo(null);
        announce('Selection cleared');
      } else if ((e.key === 'Delete' || e.key === 'Backspace') && selectedInfo?.id) {
        e.preventDefault();
        handleRemoveSelected();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selectedInfo, handleUndo, handleRedo, handleRemoveSelected, announce]);

  if (webglError) {
    return (
      <div className="fallback-screen" role="alert">
        <h1>Evergreen</h1>
        <p>
          WebGL 3D graphics are unavailable in this browser. Try opening this page in an up-to-date
          version of Chrome, Safari, Firefox, or Edge with hardware acceleration enabled.
        </p>
        <p className="fallback-detail">{webglError}</p>
        <button type="button" onClick={() => window.location.reload()}>
          Try again
        </button>
      </div>
    );
  }

  const activeName = ORNAMENT_CATALOG.find((o) => o.id === activeTool)?.name.toLowerCase();

  return (
    <div className={`app-shell ${panelOpen ? 'panel-open' : 'panel-closed'}`}>
      <div ref={mountRef} className="canvas-mount" />

      {!isReady && (
        <div className="loading-veil" role="status" aria-live="polite">
          <div className="loading-spinner" aria-hidden="true" />
          <span>Preparing the living room…</span>
        </div>
      )}

      {contextLost && (
        <div className="context-banner" role="alert">
          Graphics context paused. Restoring your tree…
        </div>
      )}

      <div className="sr-only" aria-live="polite">
        {announcement}
      </div>

      {/* Quiet wordmark only — subtitle removed */}
      <header className="brand-mark">
        <h1>Evergreen</h1>
      </header>

      {/* Top floating icon toolbar */}
      <FloatingToolbar
        canUndo={history.length > 0}
        canRedo={future.length > 0}
        soundEnabled={soundEnabled}
        qualityTier={qualityTier}
        panelOpen={panelOpen}
        onUndo={handleUndo}
        onRedo={handleRedo}
        onSavePhoto={handleSavePhoto}
        onToggleSound={() => setSoundEnabled((s) => !s)}
        onClear={handleClear}
        onChangeQuality={handleQuality}
      />

      {/* Contextual controls floating beside selected placed ornament */}
      <SelectedOrnamentPopover
        selected={selectedInfo}
        panelOpen={panelOpen}
        containerWidth={panelOpen && viewport.w > 768 ? viewport.w - (viewport.h <= 500 ? 280 : 340) : viewport.w}
        containerHeight={viewport.h}
        isMobile={viewport.w <= 768}
        onResize={handleResizeSelected}
        onRemove={handleRemoveSelected}
        onDismiss={() => {
          sceneRef.current?.clearSelection();
          setSelectedInfo(null);
        }}
      />

      {/* Bottom hint — hidden automatically after first placement */}
      {!hasPlacedOnce && activeTool && (
        <div className={`scene-hint ${panelOpen ? 'panel-open' : ''}`} role="status">
          Click a branch to hang the {activeName}. Drag empty space to turn the tree.
        </div>
      )}

      {/* Desktop right side panel / Mobile swipeable bottom sheet */}
      <SidePanel
        open={panelOpen}
        activeTab={activeTab}
        onToggleOpen={handleTogglePanel}
        onChangeTab={setActiveTab}
        thumbnails={thumbnails}
        activeTool={activeTool}
        activeColor={activeColor}
        activeScale={activeScale}
        garland={garland}
        topper={topper}
        species={species}
        snowDusting={snowDusting}
        showGifts={showGifts}
        wallColor={wallColor}
        lightsOn={lightsOn}
        lightBrightness={lightBrightness}
        lightWarmth={lightWarmth}
        lightPalette={lightPalette}
        lightMode={lightMode}
        onSelectTool={handleSelectTool}
        onSelectColor={handleSelectColor}
        onChangeScale={handleChangeScale}
        onSelectGarland={handleGarland}
        onSelectTopper={handleTopper}
        onDecorateForMe={handleDecorateForMe}
        onSelectSpecies={handleSpecies}
        onToggleSnowDusting={handleToggleSnowDusting}
        onToggleGifts={handleToggleGifts}
        onChangeWallColor={handleWallColor}
        onToggleLights={handleToggleLights}
        onChangeBrightness={handleBrightness}
        onChangeWarmth={handleWarmth}
        onChangePalette={handlePalette}
        onChangeMode={handleMode}
      />
    </div>
  );
}

export default function App() {
  return (
    <SceneErrorBoundary>
      <EvergreenApp />
    </SceneErrorBoundary>
  );
}
