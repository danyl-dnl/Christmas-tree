import React from 'react';
import {
  Lightbulb,
  LightbulbOff,
  Sparkles,
  Undo2,
  Redo2,
  Trash2,
  Download,
  Volume2,
  VolumeX,
} from 'lucide-react';

export default function TopBar({
  lightsOn,
  onToggleLights,
  onAutoDecorate,
  onUndo,
  onRedo,
  canUndo,
  canRedo,
  onClear,
  onExport,
  soundEnabled,
  onToggleSound,
}) {
  return (
    <header className="top-bar">
      <div className="brand">
        <span className="brand-icon" aria-hidden="true">🎄</span>
        <div>
          <h1>Interactive Christmas Tree</h1>
          <p className="brand-sub">Click or drag to decorate your festive tree</p>
        </div>
      </div>

      <div className="top-actions">
        <button
          type="button"
          className={`btn btn-lights ${lightsOn ? 'is-on' : 'is-off'}`}
          onClick={onToggleLights}
          title={lightsOn ? 'Switch lights off' : 'Switch lights on'}
        >
          {lightsOn ? <Lightbulb size={17} /> : <LightbulbOff size={17} />}
          <span>{lightsOn ? 'Lights On' : 'Lights Off'}</span>
        </button>

        <button
          type="button"
          className="btn btn-magic"
          onClick={onAutoDecorate}
          title="Auto-decorate with a curated festive layout"
        >
          <Sparkles size={16} />
          <span>Magic</span>
        </button>

        <div className="btn-group" role="group" aria-label="History controls">
          <button
            type="button"
            className="btn btn-icon"
            onClick={onUndo}
            disabled={!canUndo}
            title="Undo"
            aria-label="Undo"
          >
            <Undo2 size={16} />
          </button>
          <button
            type="button"
            className="btn btn-icon"
            onClick={onRedo}
            disabled={!canRedo}
            title="Redo"
            aria-label="Redo"
          >
            <Redo2 size={16} />
          </button>
        </div>

        <button
          type="button"
          className="btn btn-icon"
          onClick={onToggleSound}
          title={soundEnabled ? 'Mute sound effects' : 'Enable festive chimes'}
          aria-label={soundEnabled ? 'Mute sound effects' : 'Enable festive chimes'}
        >
          {soundEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
        </button>

        <button
          type="button"
          className="btn btn-icon"
          onClick={onClear}
          title="Clear all ornaments"
          aria-label="Clear all ornaments"
        >
          <Trash2 size={16} />
        </button>

        <button
          type="button"
          className="btn btn-primary"
          onClick={onExport}
          title="Download your tree as PNG"
        >
          <Download size={16} />
          <span>Save PNG</span>
        </button>
      </div>
    </header>
  );
}
