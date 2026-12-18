import { useState } from 'react';
import { sfx } from '../audio/sfx';

// A beige "platinum" late-90s Mac window: striped title bar, square close box on the
// left, collapse box on the right. Close refuses with a wiggle (unless onClose is given,
// as for project windows); collapse folds the window up.
export default function Window({ title, children, className = '', bodyClass = '', onClose, closeRef, status }) {
  const [min, setMin] = useState(false);
  const [nope, setNope] = useState(false);

  const close = () => {
    if (onClose) return onClose();
    sfx.nope();
    setNope(true);
    setTimeout(() => setNope(false), 1400);
  };

  return (
    <div className={`window ${nope ? 'is-nope' : ''} ${className}`}>
      <span className="win-tip" role="status">
        {nope ? 'nice try :)' : ''}
      </span>
      <div className="win-bar">
        <button ref={closeRef} className="win-box" onClick={close} aria-label={onClose ? 'Close window' : 'Close window (it won’t)'} data-silent />
        <span className="win-title">{title}</span>
        <button
          className="win-box win-box--min"
          onClick={() => setMin((m) => !m)}
          aria-label={min ? 'Expand window' : 'Collapse window'}
          aria-expanded={!min}
          data-silent
        />
      </div>
      <div className={`win-body ${bodyClass}`} hidden={min}>
        {children}
      </div>
      {status && !min && <div className="win-status">{status}</div>}
    </div>
  );
}
