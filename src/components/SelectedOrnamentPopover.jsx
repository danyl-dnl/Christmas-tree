import React from 'react';
import { Minus, Plus, Trash2, X } from 'lucide-react';

export default function SelectedOrnamentPopover({
  selected,
  containerWidth,
  containerHeight,
  onResize,
  onRemove,
  onDismiss,
}) {
  if (!selected?.pos || !selected?.data) return null;

  const { pos, data } = selected;
  const popWidth = 196;
  const popHeight = 46;

  // Keep popover inside visible canvas & clear of edges
  const left = Math.max(
    12,
    Math.min((containerWidth || window.innerWidth) - popWidth - 12, pos.x + 26)
  );
  const top = Math.max(
    72,
    Math.min((containerHeight || window.innerHeight) - popHeight - 96, pos.y - popHeight / 2)
  );

  const scalePct = Math.round((data.scale || 1.25) * 80);

  return (
    <div
      className="selected-popover"
      style={{ left: `${left}px`, top: `${top}px` }}
      role="group"
      aria-label="Selected ornament controls"
    >
      <button
        type="button"
        className="sp-btn"
        onClick={() => onResize(-0.15)}
        title="Make smaller"
        aria-label="Decrease ornament size"
      >
        <Minus size={15} />
      </button>
      <span className="sp-size" aria-label="Ornament size">
        {scalePct}%
      </span>
      <button
        type="button"
        className="sp-btn"
        onClick={() => onResize(0.15)}
        title="Make larger"
        aria-label="Increase ornament size"
      >
        <Plus size={15} />
      </button>
      <span className="sp-divider" aria-hidden="true" />
      <button
        type="button"
        className="sp-btn sp-remove"
        onClick={onRemove}
        title="Remove ornament (Delete)"
        aria-label="Remove ornament"
      >
        <Trash2 size={15} />
      </button>
      <button
        type="button"
        className="sp-btn"
        onClick={onDismiss}
        title="Done"
        aria-label="Close ornament controls"
      >
        <X size={14} />
      </button>
    </div>
  );
}
