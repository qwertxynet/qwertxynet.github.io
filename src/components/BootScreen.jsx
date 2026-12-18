import { useEffect, useRef, useState } from 'react';
import { useSound } from './Sound';
import { sfx } from '../audio/sfx';
import { site } from '../content';
import Icon from './Icon';

// Lines the beige computer prints while it boots (one appears per ~14% of progress).
const LINES = [
  'QWERTXY BIOS v2.6  (C) ' + new Date().getFullYear(),
  'MEMORY TEST ........ 640K OK',
  'DETECTING KEYBOARD .. BEIGE, 7 KEYS',
  'BONDI BLUE X KEY ..... FOUND',
  'LOADING DESK.SYS',
  'WARMING UP THE LAMP',
  'READY.',
];

// A beige CRT on the walnut desk warms up, prints its boot log, then offers power-on.
export default function BootScreen({ onDone }) {
  const { setSoundOn } = useSound();
  const [progress, setProgress] = useState(0);
  const [leaving, setLeaving] = useState(false);
  const enterRef = useRef(null);
  const ready = progress >= 100;

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const total = reduce ? 300 : 2500;
    const start = performance.now();
    let raf;
    const tick = (now) => {
      // rAF timestamps can be a hair earlier than `start`, so clamp to 0..100
      const p = Math.max(0, Math.min(100, ((now - start) / total) * 100));
      setProgress(p);
      if (p < 100) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    const skip = () => setProgress(100);
    window.addEventListener('keydown', skip, { once: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('keydown', skip);
    };
  }, []);

  useEffect(() => {
    if (ready) enterRef.current?.focus({ preventScroll: true });
  }, [ready]);

  const enter = (withSound) => {
    if (leaving) return;
    setSoundOn(withSound);
    if (withSound) {
      sfx.setEnabled(true);
      sfx.startup();
    }
    setLeaving(true);
    setTimeout(onDone, 700);
  };

  const shown = LINES.slice(0, Math.max(1, Math.ceil((progress / 100) * LINES.length)));
  const blocks = 20;
  const filled = Math.max(0, Math.min(blocks, Math.round((progress / 100) * blocks)));

  return (
    <div className={`boot ${leaving ? 'boot--leaving' : ''}`} role="dialog" aria-modal="true" aria-label="Welcome to QWERTXY">
      <div className="boot-stage">
        <div className="crt" aria-hidden="true">
          <div className="crt-screen">
            <div className="crt-glass px">
              <div className="crt-log">
                {shown.map((l, i) => (
                  <p key={i}>{l}</p>
                ))}
              </div>
              <div className="crt-bar">
                <span>{'█'.repeat(filled)}</span>
                <span className="crt-bar-empty">{'░'.repeat(blocks - filled)}</span>
              </div>
              {ready && <p className="crt-prompt">POWER ON?<span className="crt-caret" /></p>}
            </div>
          </div>
          <div className="crt-chin">
            <span className="crt-badge px">QWERTXY</span>
            <span className="crt-vents" />
            <span className="led led--g" />
          </div>
        </div>

        <div className={`boot-actions ${ready ? 'is-ready' : ''}`}>
          <button ref={enterRef} className="key key--bondi key--lg" onClick={() => enter(true)} disabled={!ready} data-silent>
            <Icon name="soundOn" size={18} /> POWER ON WITH SOUND
          </button>
          <button className="key key--lg" onClick={() => enter(false)} disabled={!ready} data-silent>
            QUIETLY
          </button>
        </div>
        <p className={`boot-hint px ${ready ? 'is-hidden' : ''}`}>PRESS ANY KEY TO SKIP</p>
        <div className="sr-only" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progress)} aria-label="Starting up" />
      </div>
      <p className="boot-foot">© {new Date().getFullYear()} {site.name}</p>
    </div>
  );
}
