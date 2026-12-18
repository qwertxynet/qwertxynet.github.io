import { useEffect, useRef, useState } from 'react';
import Icon from './Icon';
import { player, TRACKS } from '../audio/music';
import { peekAudio } from '../audio/engine';
import { local } from '../storage';

const fmt = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const BARS = 16;

export default function MusicPlayer() {
  const [open, setOpen] = useState(() => {
    // Phones always start folded (the small disc) so the player never covers content.
    if (window.innerWidth <= 760) return false;
    const saved = local.get('qx-amp-open');
    return saved === '1'; // starts folded so it never covers the hero Polaroid
  });
  const [playing, setPlaying] = useState(false);
  const [track, setTrack] = useState(player.track);
  const [vol, setVol] = useState(player.volume);
  const [time, setTime] = useState(0);
  const canvasRef = useRef(null);

  useEffect(() => local.set('qx-amp-open', open ? '1' : '0'), [open]);
  useEffect(() => () => player.stop(), []);

  // Visualizer + clock
  useEffect(() => {
    if (!open) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const W = canvas.clientWidth;
    const H = canvas.clientHeight;
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const data = new Uint8Array(32);
    const peaks = new Array(BARS).fill(0);
    const grad = ctx.createLinearGradient(0, H, 0, 0);
    grad.addColorStop(0, '#26301a');
    grad.addColorStop(1, '#3f4d28');
    let raf;
    let lastClock = 0;
    const draw = (now) => {
      const a = peekAudio();
      const live = player.playing && a;
      if (live) a.analyser.getByteFrequencyData(data);
      ctx.clearRect(0, 0, W, H);
      const bw = W / BARS;
      for (let i = 0; i < BARS; i++) {
        const v = live ? data[Math.min(31, 1 + Math.floor(i * 1.3))] / 255 : 0.05 + 0.04 * Math.sin(now / 600 + i * 0.6);
        const h = Math.max(2, v * H * 0.95);
        peaks[i] = Math.max(peaks[i] - 0.6, h);
        ctx.fillStyle = grad;
        // segmented LCD bars
        for (let y = H; y > H - h; y -= 4) ctx.fillRect(i * bw + 1.5, y - 3, bw - 3, 2.6);
        ctx.fillStyle = 'rgba(38,48,26,.9)';
        ctx.fillRect(i * bw + 1.5, H - peaks[i] - 3, bw - 3, 1.6);
      }
      if (now - lastClock > 250) {
        lastClock = now;
        setTime(player.elapsed());
      }
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [open]);

  const toggle = () => {
    if (player.playing) {
      player.stop();
      setPlaying(false);
    } else if (player.play()) {
      setPlaying(true);
    }
  };
  const skip = (d) => {
    player.select(player.track + d);
    setTrack(player.track);
  };
  const onVol = (e) => {
    const v = Number(e.target.value);
    setVol(v);
    player.setVolume(v);
  };

  if (!open) {
    return (
      <button className={`amp-mini ${playing ? 'is-playing' : ''}`} onClick={() => setOpen(true)} aria-label="Open the Q-Amp CD player">
        <span className="cd-disc" aria-hidden="true" />
        <Icon name="music" size={16} className="amp-mini-note" />
      </button>
    );
  }

  const t = TRACKS[track];
  return (
    <aside className={`amp ${playing ? 'is-playing' : ''}`} aria-label="Q-Amp CD player">
      <div className="amp-body">
        <div className="amp-lid" aria-hidden="true">
          <span className="cd-disc" />
          <span className="amp-lid-label px">Q-AMP</span>
        </div>
        <div className="lcd amp-lcd">
          <div className="amp-lcd-top">
            <span>{String(track + 1).padStart(2, '0')}</span>
            <span className="amp-state">{playing ? '▸' : '||'}</span>
            <span className="amp-time">{fmt(time)}</span>
          </div>
          <div className="amp-title" aria-live="polite">
            <span key={track} className={playing ? 'is-scrolling' : ''}>
              {t.title.toUpperCase()} · {t.bpm} BPM
            </span>
          </div>
          <canvas ref={canvasRef} className="amp-viz" aria-hidden="true" />
        </div>
        <div className="amp-keys">
          <button className="key key--sm key--icon" onClick={() => skip(-1)} aria-label="Previous track">
            <Icon name="prev" size={14} />
          </button>
          <button className={`key key--sm key--icon amp-play ${playing ? 'key--bondi is-down' : ''}`} onClick={toggle} aria-label={playing ? 'Pause' : 'Play'}>
            <Icon name={playing ? 'pause' : 'play'} size={15} />
          </button>
          <button className="key key--sm key--icon" onClick={() => skip(1)} aria-label="Next track">
            <Icon name="next" size={14} />
          </button>
        </div>
      </div>
      <div className="amp-foot">
        <label className="amp-vol px">
          <span>VOL</span>
          <input type="range" min="0" max="1" step="0.01" value={vol} onChange={onVol} style={{ '--v': `${vol * 100}%` }} aria-label="Volume" />
        </label>
        <button className="win-box win-box--min" onClick={() => setOpen(false)} aria-label="Minimize CD player" data-silent />
      </div>
    </aside>
  );
}
