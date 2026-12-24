import React, { useState } from 'react';
import { Trees, Gift, Lightbulb, Palette, Snowflake } from 'lucide-react';
import {
  TREE_STYLES,
  SCENES,
  COLOR_SWATCHES,
  TOPPERS,
  DECORATION_ITEMS,
  GARLAND_STYLES,
  LIGHT_PALETTES,
  LIGHT_MODES,
} from '../data/catalog';
import { PalettePreviewIcon } from './DecorationSvg';

const TABS = [
  { id: 'decorate', label: 'Decorate', icon: Gift },
  { id: 'tree', label: 'Tree', icon: Trees },
  { id: 'lights', label: 'Lights', icon: Lightbulb },
  { id: 'scene', label: 'Scene', icon: Palette },
];

export default function ControlPanel({
  treeStyleId,
  onChangeTreeStyle,
  snowDusting,
  onToggleSnowDusting,
  showGifts,
  onToggleGifts,
  topper,
  onChangeTopper,
  topperColor,
  onChangeTopperColor,
  garlandStyle,
  onChangeGarlandStyle,
  garlandColor,
  onChangeGarlandColor,
  activeTool,
  onSelectTool,
  activeColor,
  onChangeActiveColor,
  activeScale,
  onChangeActiveScale,
  lightsOn,
  onToggleLights,
  lightPaletteId,
  onChangeLightPalette,
  lightMode,
  onChangeLightMode,
  lightBrightness,
  onChangeLightBrightness,
  sceneId,
  onChangeScene,
  snowIntensity,
  onChangeSnowIntensity,
  decorationCount,
}) {
  const [tab, setTab] = useState('decorate');

  return (
    <aside className="control-panel" aria-label="Customization panel">
      <nav className="panel-tabs" role="tablist">
        {TABS.map((t) => {
          const Icon = t.icon;
          const isActive = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              className={`panel-tab ${isActive ? 'active' : ''}`}
              onClick={() => setTab(t.id)}
            >
              <Icon size={16} />
              <span>{t.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="panel-body">
        {tab === 'decorate' && (
          <>
            <section className="panel-section">
              <div className="section-header">
                <h3>Ornaments, Bells &amp; Ribbons</h3>
                <span className="badge">{decorationCount} placed</span>
              </div>
              <p className="section-hint">Select an item, then click on the tree to place it. Drag to reposition.</p>
              <div className="palette-grid">
                {DECORATION_ITEMS.map((item) => {
                  const isActive = activeTool === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      className={`palette-card ${isActive ? 'active' : ''}`}
                      onClick={() => onSelectTool(isActive ? null : item.id, item.defaultColor)}
                    >
                      <PalettePreviewIcon
                        type={item.id}
                        color={isActive ? activeColor : item.defaultColor}
                      />
                      <span>{item.name}</span>
                    </button>
                  );
                })}
              </div>
            </section>

            <section className="panel-section">
              <h3>Decoration Color</h3>
              <div className="swatch-row">
                {COLOR_SWATCHES.map((sw) => (
                  <button
                    key={sw.value}
                    type="button"
                    className={`swatch ${activeColor.toLowerCase() === sw.value.toLowerCase() ? 'active' : ''}`}
                    style={{ backgroundColor: sw.value }}
                    title={sw.name}
                    onClick={() => onChangeActiveColor(sw.value)}
                  />
                ))}
                <label className="color-picker-btn" title="Pick any custom color">
                  <input
                    type="color"
                    value={activeColor}
                    onChange={(e) => onChangeActiveColor(e.target.value)}
                  />
                  <span>+</span>
                </label>
              </div>
            </section>

            <section className="panel-section">
              <div className="section-header">
                <h3>Placement Size</h3>
                <span className="value-label">{Math.round(activeScale * 100)}%</span>
              </div>
              <input
                type="range"
                min="0.65"
                max="1.5"
                step="0.05"
                value={activeScale}
                onChange={(e) => onChangeActiveScale(Number(e.target.value))}
                className="slider"
              />
            </section>

            <section className="panel-section">
              <h3>Tree Topper (Star / Angel)</h3>
              <div className="palette-grid four-col">
                {TOPPERS.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    className={`palette-card compact ${topper === t.id ? 'active' : ''}`}
                    onClick={() => onChangeTopper(t.id)}
                  >
                    <PalettePreviewIcon
                      type={t.id}
                      color={topper === t.id ? topperColor : t.defaultColor}
                    />
                    <span>{t.name.split(' ')[1] || t.name}</span>
                  </button>
                ))}
              </div>
              <div className="swatch-row" style={{ marginTop: 10 }}>
                {['#f4c430', '#fef08a', '#e0f2fe', '#f472b6', '#e63946', '#f8fafc'].map((c) => (
                  <button
                    key={c}
                    type="button"
                    className={`swatch sm ${topperColor.toLowerCase() === c.toLowerCase() ? 'active' : ''}`}
                    style={{ backgroundColor: c }}
                    onClick={() => onChangeTopperColor(c)}
                    title={`Topper color ${c}`}
                  />
                ))}
              </div>
            </section>
          </>
        )}

        {tab === 'tree' && (
          <>
            <section className="panel-section">
              <h3>Choose Tree Style</h3>
              <div className="style-list">
                {TREE_STYLES.map((style) => (
                  <button
                    key={style.id}
                    type="button"
                    className={`style-card ${treeStyleId === style.id ? 'active' : ''}`}
                    onClick={() => onChangeTreeStyle(style)}
                  >
                    <span
                      className="style-swatch"
                      style={{
                        background: `linear-gradient(135deg, ${style.palette[2]}, ${style.palette[3]})`,
                      }}
                    />
                    <div className="style-info">
                      <strong>{style.name}</strong>
                      <small>{style.description}</small>
                    </div>
                  </button>
                ))}
              </div>
            </section>

            <section className="panel-section">
              <h3>Garland &amp; Ribbon Wrap</h3>
              <div className="chip-grid">
                {GARLAND_STYLES.map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    className={`chip ${garlandStyle === g.id ? 'active' : ''}`}
                    onClick={() => onChangeGarlandStyle(g.id, g.defaultColor)}
                  >
                    {g.name}
                  </button>
                ))}
              </div>
              {garlandStyle !== 'none' && (
                <div className="swatch-row" style={{ marginTop: 10 }}>
                  {['#d62828', '#f4c430', '#e2e8f0', '#2a9d8f', '#60a5fa', '#f472b6'].map((c) => (
                    <button
                      key={c}
                      type="button"
                      className={`swatch sm ${garlandColor.toLowerCase() === c.toLowerCase() ? 'active' : ''}`}
                      style={{ backgroundColor: c }}
                      onClick={() => onChangeGarlandColor(c)}
                    />
                  ))}
                  <label className="color-picker-btn sm" title="Custom garland color">
                    <input
                      type="color"
                      value={garlandColor}
                      onChange={(e) => onChangeGarlandColor(e.target.value)}
                    />
                    <span>+</span>
                  </label>
                </div>
              )}
            </section>

            <section className="panel-section">
              <h3>Tree Extras</h3>
              <label className="toggle-row">
                <span>Snow dusting on branches</span>
                <input
                  type="checkbox"
                  checked={snowDusting}
                  onChange={(e) => onToggleSnowDusting(e.target.checked)}
                />
              </label>
              <label className="toggle-row">
                <span>Gift boxes under tree</span>
                <input
                  type="checkbox"
                  checked={showGifts}
                  onChange={(e) => onToggleGifts(e.target.checked)}
                />
              </label>
            </section>
          </>
        )}

        {tab === 'lights' && (
          <>
            <section className="panel-section">
              <h3>Power</h3>
              <button
                type="button"
                className={`power-toggle-btn ${lightsOn ? 'on' : 'off'}`}
                onClick={onToggleLights}
              >
                <Lightbulb size={18} />
                <span>{lightsOn ? 'Switch Lights Off' : 'Switch Lights On'}</span>
              </button>
            </section>

            <section className="panel-section">
              <h3>Light Colors</h3>
              <div className="style-list">
                {LIGHT_PALETTES.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    className={`style-card ${lightPaletteId === p.id ? 'active' : ''}`}
                    onClick={() => onChangeLightPalette(p.id)}
                  >
                    <div className="bulb-preview-row">
                      {p.colors.map((c, i) => (
                        <span
                          key={i}
                          className="bulb-dot"
                          style={{
                            backgroundColor: c,
                            boxShadow: lightsOn ? `0 0 8px ${c}` : 'none',
                          }}
                        />
                      ))}
                    </div>
                    <strong>{p.name}</strong>
                  </button>
                ))}
              </div>
            </section>

            <section className="panel-section">
              <h3>Animation Mode</h3>
              <div className="chip-grid">
                {LIGHT_MODES.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    className={`chip ${lightMode === m.id ? 'active' : ''}`}
                    onClick={() => onChangeLightMode(m.id)}
                  >
                    {m.name}
                  </button>
                ))}
              </div>
            </section>

            <section className="panel-section">
              <div className="section-header">
                <h3>Glow Brightness</h3>
                <span className="value-label">{Math.round(lightBrightness * 100)}%</span>
              </div>
              <input
                type="range"
                min="0.25"
                max="1"
                step="0.05"
                value={lightBrightness}
                onChange={(e) => onChangeLightBrightness(Number(e.target.value))}
                className="slider"
              />
            </section>
          </>
        )}

        {tab === 'scene' && (
          <>
            <section className="panel-section">
              <h3>Background Ambiance</h3>
              <div className="style-list">
                {SCENES.map((sc) => (
                  <button
                    key={sc.id}
                    type="button"
                    className={`style-card ${sceneId === sc.id ? 'active' : ''}`}
                    onClick={() => onChangeScene(sc.id)}
                  >
                    <span
                      className="style-swatch"
                      style={{
                        background: `linear-gradient(180deg, ${sc.bgTop}, ${sc.bgBottom})`,
                      }}
                    />
                    <strong>{sc.name}</strong>
                  </button>
                ))}
              </div>
            </section>

            <section className="panel-section">
              <div className="section-header">
                <h3 style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <Snowflake size={15} /> Falling Snow
                </h3>
                <span className="value-label">{Math.round(snowIntensity * 100)}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="1"
                step="0.1"
                value={snowIntensity}
                onChange={(e) => onChangeSnowIntensity(Number(e.target.value))}
                className="slider"
              />
            </section>

            <section className="panel-section tips-box">
              <h3>Quick Tips</h3>
              <ul>
                <li><strong>Click</strong> a decoration, then click the tree to place it.</li>
                <li><strong>Drag</strong> any placed ornament to move it around.</li>
                <li><strong>Select</strong> an ornament to recolor, resize, or delete it.</li>
                <li><strong>Right-click</strong> an ornament for quick delete.</li>
                <li><strong>Save PNG</strong> exports a high-resolution snapshot of your tree!</li>
              </ul>
            </section>
          </>
        )}
      </div>
    </aside>
  );
}
