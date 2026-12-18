import { useCallback, useEffect, useState } from 'react';
import { contact, site } from '../content';
import { sfx } from '../audio/sfx';
import Icon from './Icon';
import Polaroid from './Polaroid';
import LogoKeys, { LOGO_IMG } from './LogoKeys';

const reduceMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Types the tagline one key at a time (with a clack per key when sound is on).
function useTyping(text, run) {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (reduceMotion()) {
      setN(text.length);
      return;
    }
    setN(0);
    let i = 0;
    const id = setInterval(() => {
      i++;
      setN(i);
      if (text[i - 1] && text[i - 1] !== ' ') sfx.type();
      if (i >= text.length) clearInterval(id);
    }, 48);
    return () => clearInterval(id);
  }, [text, run]);
  return text.slice(0, n);
}

export default function Hero() {
  const [run, setRun] = useState(0);
  const typed = useTyping(site.tagline, run);
  const done = typed.length === site.tagline.length;
  const replay = useCallback(() => setRun((r) => r + 1), []);

  return (
    <section id="home" className="hero lamp">
      <div className="hero-logo">
        <picture>
          <source type="image/avif" srcSet={LOGO_IMG.avif} sizes={LOGO_IMG.sizes} />
          <img
            className="hero-logo-img"
            src="/brand/qwertxy-logo-1200.webp"
            srcSet={LOGO_IMG.webp}
            sizes={LOGO_IMG.sizes}
            width="1200"
            height="520"
            alt={`QWERTXY: a beige keyboard spelling QWERTXY with a glowing Bondi blue X key, embossed ${site.name.toUpperCase()}`}
            fetchPriority="high"
            decoding="async"
          />
        </picture>
        <LogoKeys onX={replay} />
      </div>

      <div className="hero-desk">
        <div className="hero-copy">
          <h1 className="sr-only">
            {site.name}: {site.tagline}
          </h1>
          <p className="hero-typed px" aria-hidden="true">
            <span className="hero-prompt">&gt;</span> {typed}
            <span className={`caret ${done ? 'is-idle' : ''}`} />
          </p>
          <div className="hero-actions">
            <a href="#work" className="key key--bondi key--lg">
              <Icon name="grid" size={18} /> VIEW MY WORK
            </a>
            <a href="#contact" className="key key--lg">
              SAY HI <Icon name="arrow" size={18} />
            </a>
            {contact.coffee && (
              <a href={contact.coffee.href} className="key key--lg" target="_blank" rel="noreferrer">
                <Icon name="coffee" size={18} /> SUPPORT ME
              </a>
            )}
          </div>
        </div>
        <Polaroid className="polaroid--hero" tilt={4} eager />
      </div>
    </section>
  );
}
