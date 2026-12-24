import React from 'react';
import { Trash2, Minus, Plus, X } from 'lucide-react';
import { COLOR_SWATCHES } from '../data/catalog';

export default function SelectionBar({
  item,
  onChangeColor,
  onChangeScale,
  onDelete,
  onClose,
}) {
  if (!item) return null;

  return (
    <div className="selection-bar" role="toolbar" aria-label="Edit selected decoration">
      <div className="selection-swatches">
        {COLOR_SWATCHES.slice(0, 6).map((sw) => (
          <button
            key={sw.value}
            type="button"
            className={`mini-swatch ${item.color.toLowerCase() === sw.value.toLowerCase() ? 'active' : ''}`}
            style={{ backgroundColor: sw.value }}
            title={`Set color: ${sw.name}`}
            onClick={() => onChangeColor(sw.value)}
          />
        ))}
        <label className="mini-color-picker" title="Custom color">
          <input
            type="color"
            value={item.color}
            onChange={(e) => onChangeColor(e.target.value)}
          />
        </label>
      </div>

      <div className="selection-divider" />

      <div className="selection-size">
        <button
          type="button"
          className="btn btn-icon-sm"
          onClick={() => onChangeScale(Math.max(0.6, Number((item.scale - 0.15).toFixed(2))))}
          title="Smaller"
          aria-label="Make decoration smaller"
        >
          <Minus size={14} />
        </button>
        <span className="size-label">{Math.round(item.scale * 100)}%</span>
        <button
          type="button"
          className="btn btn-icon-sm"
          onClick={() => onChangeScale(Math.min(1.6, Number((item.scale + 0.15).toFixed(2))))}
          title="Larger"
          aria-label="Make decoration larger"
        >
          <Plus size={14} />
        </button>
      </div>

      <div className="selection-divider" />

      <button
        type="button"
        className="btn btn-icon-sm btn-danger-sm"
        onClick={onDelete}
        title="Delete decoration"
        aria-label="Delete selected decoration"
      >
        <Trash2 size={14} />
      </button>

      <button
        type="button"
        className="btn btn-icon-sm"
        onClick={onClose}
        title="Done"
        aria-label="Close selection toolbar"
      >
        <X size={14} />
      </button>
    </div>
  );
}
