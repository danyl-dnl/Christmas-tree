import React, { useEffect, useRef, useState } from 'react';
import {
  Undo2,
  Redo2,
  Camera,
  Volume2,
  VolumeX,
  Trash2,
  Settings2,
} from 'lucide-react';

const QUALITY_OPTIONS = [
  { id: 'high', label: 'High', hint: 'Sharp shadows & fullest foliage' },
  { id: 'balanced', label: 'Balanced', hint: 'Smooth on tablets & laptops' },
  { id: 'eco', label: 'Eco', hint: 'Lightest for older devices' },
];

export default function FloatingToolbar({
  canUndo,
  canRedo,
  soundEnabled,
  qualityTier,
  panelOpen,
  onUndo,
  onRedo,
  onSavePhoto,
  onToggleSound,
  onClear,
  onChangeQuality,
}) {
  const [settingsOpen, setSettingsOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    if (!settingsOpen) return undefined;
    const onDocClick = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setSettingsOpen(false);
      }
    };
    const onKey = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        e.stopImmediatePropagation();
        setSettingsOpen(false);
      }
    };
    document.addEventListener('pointerdown', onDocClick);
    window.addEventListener('keydown', onKey, true);
    return () => {
      document.removeEventListener('pointerdown', onDocClick);
      window.removeEventListener('keydown', onKey, true);
    };
  }, [settingsOpen]);

  return (
    <div
      className={`floating-toolbar ${panelOpen ? 'panel-open' : ''}`}
      role="toolbar"
      aria-label="Scene actions"
    >
      <button
        type="button"
        className="tb-btn"
        onClick={onUndo}
        disabled={!canUndo}
        title="Undo (Ctrl/Cmd+Z)"
        aria-label="Undo"
      >
        <Undo2 size={17} strokeWidth={1.8} />
      </button>
      <button
        type="button"
        className="tb-btn"
        onClick={onRedo}
        disabled={!canRedo}
        title="Redo (Ctrl/Cmd+Shift+Z)"
        aria-label="Redo"
      >
        <Redo2 size={17} strokeWidth={1.8} />
      </button>

      <span className="tb-divider" aria-hidden="true" />

      <button
        type="button"
        className="tb-btn"
        onClick={onSavePhoto}
        title="Save photo (PNG)"
        aria-label="Save photo"
      >
        <Camera size={17} strokeWidth={1.8} />
      </button>
      <button
        type="button"
        className={`tb-btn ${soundEnabled ? 'is-active' : ''}`}
        onClick={onToggleSound}
        aria-pressed={soundEnabled}
        title={soundEnabled ? 'Mute sound' : 'Turn sound on'}
        aria-label={soundEnabled ? 'Mute sound' : 'Turn sound on'}
      >
        {soundEnabled ? (
          <Volume2 size={17} strokeWidth={1.8} />
        ) : (
          <VolumeX size={17} strokeWidth={1.8} />
        )}
      </button>
      <button
        type="button"
        className="tb-btn"
        onClick={onClear}
        title="Clear ornaments (can be undone)"
        aria-label="Clear ornaments"
      >
        <Trash2 size={17} strokeWidth={1.8} />
      </button>

      <span className="tb-divider" aria-hidden="true" />

      <div className="tb-settings-wrap" ref={menuRef}>
        <button
          type="button"
          className={`tb-btn ${settingsOpen ? 'is-active' : ''}`}
          aria-haspopup="menu"
          aria-expanded={settingsOpen}
          title="Settings"
          aria-label="Graphics settings"
          onClick={() => setSettingsOpen((o) => !o)}
        >
          <Settings2 size={17} strokeWidth={1.8} />
        </button>

        {settingsOpen && (
          <div className="settings-menu" role="menu" aria-label="Graphics quality">
            <div className="settings-heading">Graphics quality</div>
            {QUALITY_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                role="menuitemradio"
                aria-checked={qualityTier === opt.id}
                className={`settings-option ${qualityTier === opt.id ? 'is-selected' : ''}`}
                onClick={() => {
                  onChangeQuality(opt.id);
                  setSettingsOpen(false);
                }}
              >
                <span className="settings-label">{opt.label}</span>
                <span className="settings-hint">{opt.hint}</span>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
