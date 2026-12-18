import { useCallback, useEffect, useRef } from 'react';
import { LOGO_KEYS } from '../logoKeys';
import { sfx } from '../audio/sfx';

// Shared image props so every key slice uses the exact same artwork (and the cached file).
export const LOGO_IMG = {
  avif: '/brand/qwertxy-logo-800.avif 800w, /brand/qwertxy-logo-1200.avif 1200w, /brand/qwertxy-logo-1800.avif 1800w',
  webp: '/brand/qwertxy-logo-800.webp 800w, /brand/qwertxy-logo-1200.webp 1200w, /brand/qwertxy-logo-1800.webp 1800w',
  sizes: '(max-width: 1320px) 100vw, 1320px',
};

const MIN_DOWN = 75; // ms a tap stays down, so a quick click still reads as a full keystroke
const isTyping = (el) => el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName));

// The seven keys of the logo, pressable with the mouse, touch, or the matching keys on a real keyboard.
// Each key is a slice of the real logo image (clipped to the key's outline) that sinks into its well;
// nothing is redrawn. Pressing X also replays the hero tagline.
export default function LogoKeys({ onX }) {
  const els = useRef({});
  const downAt = useRef({});
  const timers = useRef({});
  const onXRef = useRef(onX);
  onXRef.current = onX;

  const press = useCallback((ch) => {
    const el = els.current[ch];
    if (!el || downAt.current[ch]) return;
    clearTimeout(timers.current[ch]);
    downAt.current[ch] = performance.now();
    el.classList.add('is-down');
    const i = LOGO_KEYS.findIndex((k) => k.ch === ch);
    sfx.keyDown(i, ch === 'X');
    if (ch === 'X') onXRef.current?.();
  }, []);

  const release = useCallback((ch) => {
    const el = els.current[ch];
    const at = downAt.current[ch];
    if (!el || !at) return;
    const up = () => {
      downAt.current[ch] = 0;
      el.classList.remove('is-down');
      sfx.keyUp(LOGO_KEYS.findIndex((k) => k.ch === ch), ch === 'X');
    };
    const left = MIN_DOWN - (performance.now() - at);
    if (left > 0) timers.current[ch] = setTimeout(up, left);
    else up();
  }, []);

  // Physical keyboard: Q W E R T X Y press the matching key (held keys stay down).
  useEffect(() => {
    const valid = (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey || isTyping(e.target)) return null;
      if (document.querySelector('.boot, .case-overlay')) return null; // not while the boot screen or a window is up
      const ch = (e.key || '').toUpperCase();
      return LOGO_KEYS.some((k) => k.ch === ch) ? ch : null;
    };
    const down = (e) => {
      const ch = valid(e);
      if (!ch || e.repeat) return;
      press(ch);
    };
    const up = (e) => {
      const ch = (e.key || '').toUpperCase();
      if (downAt.current[ch]) release(ch);
    };
    const blur = () => LOGO_KEYS.forEach((k) => release(k.ch));
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    window.addEventListener('blur', blur);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
      window.removeEventListener('blur', blur);
    };
  }, [press, release]);

  return LOGO_KEYS.map((k) => {
    const [l, t, w, h] = k.box;
    const style = {
      left: `${l}%`,
      top: `${t}%`,
      width: `${w}%`,
      height: `${h}%`,
      '--clip': `polygon(${k.poly})`,
      '--dx': `${k.dx}%`,
      '--dy': `${k.dy}%`,
    };
    // The slice: the full logo, offset so this key lines up with the artwork underneath.
    const imgStyle = { width: `${(100 / w) * 100}%`, left: `${(-l / w) * 100}%`, top: `${(-t / h) * 100}%` };
    const hole = (
      <span
        className="lk-hole"
        onPointerDown={(e) => {
          if (e.button !== 0) return;
          e.currentTarget.setPointerCapture?.(e.pointerId);
          press(k.ch);
        }}
        onPointerUp={() => release(k.ch)}
        onPointerCancel={() => release(k.ch)}
        onLostPointerCapture={() => release(k.ch)}
      >
        <span className="lk-well" />
        <span className="lk-cap">
          <picture>
            <source type="image/avif" srcSet={LOGO_IMG.avif} sizes={LOGO_IMG.sizes} />
            <img src="/brand/qwertxy-logo-1200.webp" srcSet={LOGO_IMG.webp} sizes={LOGO_IMG.sizes} alt="" draggable="false" style={imgStyle} />
          </picture>
          <span className="lk-shade" />
          {k.glass && <span className="lk-glow" />}
        </span>
      </span>
    );
    const ref = (el) => (els.current[k.ch] = el);
    // X is a real button (keyboard focus + Enter/Space replays the tagline); the rest are decorative.
    return k.glass ? (
      <button
        key={k.ch}
        ref={ref}
        type="button"
        className="lk lk--glass"
        style={style}
        aria-label="Press the X key to replay the tagline"
        data-silent
        onClick={(e) => {
          if (e.detail !== 0) return; // pointer presses are handled on the key itself
          press('X');
          release('X');
        }}
      >
        {hole}
      </button>
    ) : (
      <span key={k.ch} ref={ref} className="lk" style={style} aria-hidden="true">
        {hole}
      </span>
    );
  });
}
