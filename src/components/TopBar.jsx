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
        <div>
          <h1>Noël Atelier</h1>
          <p className="brand-sub">Bespoke Interactive Tree Studio</p>
        </div>
      </div>

      <div className="top-actions">
        <button
          type="button"
          className={`btn btn-lights ${lightsOn ? 'is-on' : 'is-off'}`}
          onClick={onToggleLights}
          title={lightsOn ? 'Switch lights off' : 'Switch lights on'}
        >
          {lightsOn ? <Lightbulb size={15} /> : <LightbulbOff size={15} />}
          <span>{lightsOn ? 'Lights On' : 'Lights Off'}</span>
        </button>

        <button
          type="button"
          className="btn btn-magic"
          onClick={onAutoDecorate}
          title="Curate a balanced festive layout"
        >
          <Sparkles size={15} />
          <span>Curate</span>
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
            <Undo2 size={15} />
          </button>
          <button
            type="button"
            className="btn btn-icon"
            onClick={onRedo}
            disabled={!canRedo}
            title="Redo"
            aria-label="Redo"
          >
            <Redo2 size={15} />
          </button>
        </div>

        <button
          type="button"
          className="btn btn-icon"
          onClick={onToggleSound}
          title={soundEnabled ? 'Mute chimes' : 'Enable chimes'}
          aria-label={soundEnabled ? 'Mute chimes' : 'Enable chimes'}
        >
          {soundEnabled ? <Volume2 size={15} /> : <VolumeX size={15} />}
        </button>

        <button
          type="button"
          className="btn btn-icon"
          onClick={onClear}
          title="Clear ornaments"
          aria-label="Clear ornaments"
        >
          <Trash2 size={15} />
        </button>

        <button
          type="button"
          className="btn btn-primary"
          onClick={onExport}
          title="Export tree as PNG"
        >
          <Download size={15} />
          <span>Export</span>
        </button>
      </div>
    </header>
  );
}
