import { marquee } from '../content';

// Amber LED dot-matrix ticker in a beige bezel.
export default function Marquee() {
  const row = (hidden) => (
    <div className="ticker-row" aria-hidden={hidden || undefined}>
      {marquee.map((word, i) => (
        <span key={i} className="ticker-item">
          {word.toUpperCase()}
          <span className="ticker-sep">✦</span>
        </span>
      ))}
    </div>
  );
  return (
    <div className="ticker-wrap">
      <div className="ticker" role="presentation">
        <div className="ticker-track px">
          {row(false)}
          {row(true)}
        </div>
      </div>
      <span className="ticker-leds" aria-hidden="true">
        <span className="led led--g" />
        <span className="led led--a" />
      </span>
    </div>
  );
}
