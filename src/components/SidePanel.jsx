import React, { useRef, useState } from 'react';
import {
  ChevronRight,
  ChevronLeft,
  Sparkles,
  Trees,
  Lightbulb,
  Wand2,
} from 'lucide-react';
import {
  ORNAMENT_CATALOG,
  ORNAMENT_COLORS,
  GARLAND_CATALOG,
  TOPPER_CATALOG,
  TREE_SPECIES,
  LIGHT_PALETTES,
  LIGHT_MODES,
  WALL_SWATCHES,
} from '../scene/catalog3d';

const TABS = [
  { id: 'decorate', label: 'Decorate', icon: Sparkles },
  { id: 'tree', label: 'Tree', icon: Trees },
  { id: 'lights', label: 'Lights', icon: Lightbulb },
];

export default function SidePanel({
  open,
  activeTab,
  onToggleOpen,
  onChangeTab,
  thumbnails,
  activeTool,
  activeColor,
  activeScale,
  garland,
  topper,
  species,
  snowDusting,
  showGifts,
  wallColor,
  lightsOn,
  lightBrightness,
  lightWarmth,
  lightPalette,
  lightMode,
  onSelectTool,
  onSelectColor,
  onChangeScale,
  onSelectGarland,
  onSelectTopper,
  onDecorateForMe,
  onSelectSpecies,
  onToggleSnowDusting,
  onToggleGifts,
  onChangeWallColor,
  onToggleLights,
  onChangeBrightness,
  onChangeWarmth,
  onChangePalette,
  onChangeMode,
}) {
  // Mobile swipe gesture state
  const dragStartY = useRef(null);
  const [dragOffset, setDragOffset] = useState(0);

  const handleHandlePointerDown = (e) => {
    dragStartY.current = e.clientY;
    setDragOffset(0);
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };

  const handleHandlePointerMove = (e) => {
    if (dragStartY.current == null) return;
    const dy = e.clientY - dragStartY.current;
    // Allow subtle visual resistance while dragging
    setDragOffset(Math.max(-140, Math.min(180, dy)));
  };

  const handleHandlePointerUp = (e) => {
    if (dragStartY.current == null) return;
    const dy = e.clientY - dragStartY.current;
    dragStartY.current = null;
    setDragOffset(0);
    if (Math.abs(dy) < 12) {
      onToggleOpen();
    } else if (dy > 48 && open) {
      onToggleOpen(false);
    } else if (dy < -48 && !open) {
      onToggleOpen(true);
    }
  };

  const handleTabKeyDown = (e, idx) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault();
      const nextIdx =
        e.key === 'ArrowRight'
          ? (idx + 1) % TABS.length
          : (idx - 1 + TABS.length) % TABS.length;
      onChangeTab(TABS[nextIdx].id);
    }
  };

  return (
    <>
      {/* Desktop expand handle shown when panel is collapsed */}
      {!open && (
        <button
          type="button"
          className="panel-reopen-btn"
          onClick={() => onToggleOpen(true)}
          aria-label="Open decorating panel"
          title="Open panel"
        >
          <ChevronLeft size={18} />
          <span>Decorate</span>
        </button>
      )}

      <aside
        className={`side-panel ${open ? 'is-open' : 'is-closed'}`}
        aria-label="Decorating panel"
        style={
          dragOffset
            ? { '--sheet-drag': `${dragOffset}px`, transition: 'none' }
            : undefined
        }
      >
        {/* Desktop collapse tab pinned to left edge */}
        <button
          type="button"
          className="panel-collapse-edge"
          onClick={() => onToggleOpen(false)}
          aria-label="Collapse panel"
          title="Collapse panel"
        >
          <ChevronRight size={17} />
        </button>

        {/* Mobile swipeable grabber handle */}
        <div
          className="sheet-handle"
          role="button"
          tabIndex={0}
          aria-label={open ? 'Swipe down or tap to collapse panel' : 'Swipe up or tap to expand panel'}
          onPointerDown={handleHandlePointerDown}
          onPointerMove={handleHandlePointerMove}
          onPointerUp={handleHandlePointerUp}
          onPointerCancel={handleHandlePointerUp}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onToggleOpen();
            }
          }}
        >
          <span className="sheet-pill" aria-hidden="true" />
        </div>

        {/* Three primary tabs */}
        <div className="panel-tabs" role="tablist" aria-label="Panel sections">
          {TABS.map((tab, idx) => {
            const Icon = tab.icon;
            const isSelected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                id={`tab-${tab.id}`}
                aria-selected={isSelected}
                aria-controls={`tabpanel-${tab.id}`}
                tabIndex={isSelected ? 0 : -1}
                className={`panel-tab ${isSelected ? 'is-active' : ''}`}
                onClick={() => {
                  onChangeTab(tab.id);
                  if (!open) onToggleOpen(true);
                }}
                onKeyDown={(e) => handleTabKeyDown(e, idx)}
              >
                <Icon size={15} strokeWidth={1.8} aria-hidden="true" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Scrollable body */}
        <div className="panel-body">
          {activeTab === 'decorate' && (
            <div role="tabpanel" id="tabpanel-decorate" aria-labelledby="tab-decorate" className="tab-section">
              <div className="section-block">
                <div className="section-label">Ornaments</div>
                <div className="ornament-grid">
                  {ORNAMENT_CATALOG.map((item) => {
                    const isSelected = activeTool === item.id;
                    const thumb = thumbnails.ornaments?.[item.id];
                    return (
                      <button
                        key={item.id}
                        type="button"
                        aria-pressed={isSelected}
                        className={`ornament-card ${isSelected ? 'is-selected' : ''}`}
                        onClick={() => onSelectTool(item)}
                      >
                        <div className="ornament-thumb">
                          {thumb ? (
                            <img src={thumb} alt="" draggable="false" />
                          ) : (
                            <span
                              className="thumb-placeholder"
                              style={{ backgroundColor: item.defaultColor }}
                            />
                          )}
                        </div>
                        <span className="ornament-name">{item.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="section-block">
                <div className="section-label">Colour</div>
                <div className="swatch-row" role="group" aria-label="Ornament colour">
                  {ORNAMENT_COLORS.map((c) => {
                    const isSelected = activeColor.toLowerCase() === c.value.toLowerCase();
                    return (
                      <button
                        key={c.value}
                        type="button"
                        className={`color-swatch ${isSelected ? 'is-selected' : ''}`}
                        style={{ '--swatch': c.value }}
                        aria-label={c.name}
                        title={c.name}
                        aria-pressed={isSelected}
                        onClick={() => onSelectColor(c.value)}
                      />
                    );
                  })}
                </div>
              </div>

              <div className="section-block">
                <div className="section-row">
                  <label htmlFor="ornament-size-slider" className="section-label">
                    Size
                  </label>
                  <span className="section-value">{Math.round((activeScale / 1.25) * 100)}%</span>
                </div>
                <input
                  id="ornament-size-slider"
                  type="range"
                  min="0.85"
                  max="1.9"
                  step="0.05"
                  value={activeScale}
                  onChange={(e) => onChangeScale(parseFloat(e.target.value))}
                  className="plaster-slider"
                />
              </div>

              <div className="section-block">
                <div className="section-label">Garland</div>
                <div className="chip-grid">
                  {GARLAND_CATALOG.map((g) => (
                    <button
                      key={g.id}
                      type="button"
                      aria-pressed={garland === g.id}
                      className={`choice-chip ${garland === g.id ? 'is-selected' : ''}`}
                      onClick={() => onSelectGarland(g.id, g.defaultColor)}
                    >
                      {g.name}
                    </button>
                  ))}
                </div>
              </div>

              <div className="section-block">
                <div className="section-label">Tree topper</div>
                <div className="chip-grid">
                  {TOPPER_CATALOG.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      aria-pressed={topper === t.id}
                      className={`choice-chip ${topper === t.id ? 'is-selected' : ''}`}
                      onClick={() => onSelectTopper(t.id, t.defaultColor)}
                    >
                      {t.name}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'tree' && (
            <div role="tabpanel" id="tabpanel-tree" aria-labelledby="tab-tree" className="tab-section">
              <div className="section-block">
                <div className="section-label">Choose your tree</div>
                <div className="tree-card-list">
                  {TREE_SPECIES.map((sp) => {
                    const isSelected = species === sp.id;
                    const thumb = thumbnails.trees?.[sp.id];
                    return (
                      <button
                        key={sp.id}
                        type="button"
                        aria-pressed={isSelected}
                        className={`tree-card ${isSelected ? 'is-selected' : ''}`}
                        onClick={() => onSelectSpecies(sp.id)}
                      >
                        <div className="tree-card-img">
                          {thumb ? (
                            <img src={thumb} alt="" draggable="false" />
                          ) : (
                            <span className="tree-placeholder" />
                          )}
                        </div>
                        <div className="tree-card-copy">
                          <span className="tree-card-name">{sp.name}</span>
                          <span className="tree-card-desc">{sp.description}</span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="section-block">
                <div className="section-label">Room & finish</div>
                <label className="toggle-row">
                  <span>Show gifts under tree</span>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={showGifts}
                    className={`switch-btn ${showGifts ? 'is-on' : ''}`}
                    onClick={() => onToggleGifts(!showGifts)}
                  >
                    <span className="switch-thumb" />
                  </button>
                </label>
                <label className="toggle-row">
                  <span>Light snow dusting</span>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={snowDusting}
                    className={`switch-btn ${snowDusting ? 'is-on' : ''}`}
                    onClick={() => onToggleSnowDusting(!snowDusting)}
                  >
                    <span className="switch-thumb" />
                  </button>
                </label>
                <div className="wall-row">
                  <span className="section-sublabel">Wall tone</span>
                  <div className="swatch-row compact">
                    {WALL_SWATCHES.map((w) => {
                      const isSelected = wallColor.toLowerCase() === w.value.toLowerCase();
                      return (
                        <button
                          key={w.value}
                          type="button"
                          className={`color-swatch ${isSelected ? 'is-selected' : ''}`}
                          style={{ '--swatch': w.value === '#ffffff' ? '#cbc5b9' : w.value }}
                          aria-label={w.name}
                          title={w.name}
                          aria-pressed={isSelected}
                          onClick={() => onChangeWallColor(w.value)}
                        />
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'lights' && (
            <div role="tabpanel" id="tabpanel-lights" aria-labelledby="tab-lights" className="tab-section">
              <div className="section-block">
                <div className="toggle-row featured">
                  <span>Tree lights</span>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={lightsOn}
                    aria-label="Toggle tree lights"
                    className={`switch-btn ${lightsOn ? 'is-on' : ''}`}
                    onClick={() => onToggleLights(!lightsOn)}
                  >
                    <span className="switch-thumb" />
                  </button>
                </div>
              </div>

              <div className="section-block">
                <div className="section-row">
                  <label htmlFor="brightness-slider" className="section-label">
                    Brightness
                  </label>
                  <span className="section-value">{Math.round(lightBrightness * 100)}%</span>
                </div>
                <input
                  id="brightness-slider"
                  type="range"
                  min="0.3"
                  max="1.5"
                  step="0.05"
                  value={lightBrightness}
                  onChange={(e) => onChangeBrightness(parseFloat(e.target.value))}
                  className="plaster-slider"
                  disabled={!lightsOn}
                />
              </div>

              <div className="section-block">
                <div className="section-row">
                  <label htmlFor="warmth-slider" className="section-label">
                    Warmth
                  </label>
                  <span className="section-value">
                    {lightWarmth < 0.35 ? 'Cool ivory' : lightWarmth > 0.85 ? 'Candle' : 'Warm'}
                  </span>
                </div>
                <input
                  id="warmth-slider"
                  type="range"
                  min="0"
                  max="1"
                  step="0.02"
                  value={lightWarmth}
                  onChange={(e) => onChangeWarmth(parseFloat(e.target.value))}
                  className="plaster-slider warmth-track"
                  disabled={!lightsOn}
                />
              </div>

              <div className="section-block">
                <div className="section-label">Bulb colours</div>
                <div className="chip-grid">
                  {LIGHT_PALETTES.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      aria-pressed={lightPalette === p.id}
                      className={`choice-chip ${lightPalette === p.id ? 'is-selected' : ''}`}
                      onClick={() => onChangePalette(p.id)}
                    >
                      {p.name}
                    </button>
                  ))}
                </div>
              </div>

              <div className="section-block">
                <div className="section-label">Animation</div>
                <div className="chip-grid">
                  {LIGHT_MODES.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      aria-pressed={lightMode === m.id}
                      className={`choice-chip ${lightMode === m.id ? 'is-selected' : ''}`}
                      onClick={() => onChangeMode(m.id)}
                    >
                      {m.name}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {activeTab === 'decorate' && (
          <div className="panel-footer">
            <button type="button" className="primary-action" onClick={onDecorateForMe}>
              <Wand2 size={16} aria-hidden="true" />
              <span>Decorate for me</span>
            </button>
          </div>
        )}
      </aside>
    </>
  );
}
