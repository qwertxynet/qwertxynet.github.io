import { useEffect, useState } from 'react';
import Icon from './Icon';
import { useSound } from './Sound';
import { sfx } from '../audio/sfx';

const LINKS = [
  { id: 'home', label: 'Home', icon: 'home' },
  { id: 'work', label: 'Work', icon: 'grid' },
  { id: 'engineering', label: 'Engineering', icon: 'gear' },
  { id: 'about', label: 'About', icon: 'user' },
  { id: 'contact', label: 'Contact', icon: 'chat' },
];

// A beige plate with screws; the current tab gets a dark label and a glowing Bondi LED.
export default function Nav() {
  const [active, setActive] = useState('home');
  const { soundOn, setSoundOn } = useSound();

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: '-45% 0px -50% 0px' },
    );
    LINKS.forEach(({ id }) => {
      const el = document.getElementById(id);
      if (el) io.observe(el);
    });
    return () => io.disconnect();
  }, []);

  const toggleSound = () => {
    const next = !soundOn;
    setSoundOn(next);
    if (next) {
      sfx.setEnabled(true);
      sfx.open();
    }
  };

  return (
    <header className="nav-wrap">
      <nav className="nav plate" aria-label="Main">
        <span className="screw nav-screw nav-screw--l" aria-hidden="true" />
        <a href="#home" className="nav-mark" aria-label="QWERTXY, back to top">
          <img src="/brand/x-key-96.webp" width="40" height="40" alt="" />
        </a>
        <ul className="nav-tabs">
          {LINKS.map((l) => (
            <li key={l.id}>
              <a
                href={`#${l.id}`}
                className={`nav-tab ${active === l.id ? 'is-on' : ''}`}
                aria-current={active === l.id ? 'true' : undefined}
                aria-label={l.label}
              >
                <span className={`led ${active === l.id ? 'led--b' : ''}`} aria-hidden="true" />
                <Icon name={l.icon} size={17} className="nav-icon" />
                <span className="nav-label">{l.label.toUpperCase()}</span>
              </a>
            </li>
          ))}
        </ul>
        <button
          className={`rocker ${soundOn ? 'is-on' : ''}`}
          onClick={toggleSound}
          aria-pressed={soundOn}
          aria-label={soundOn ? 'Turn sound off' : 'Turn sound on'}
          title={soundOn ? 'Sound on' : 'Sound off'}
        >
          <span className="rocker-switch" aria-hidden="true">
            <span className="rocker-knob" />
          </span>
          <span className="rocker-label" aria-hidden="true">
            <span className={`led ${soundOn ? 'led--a' : ''}`} />
            SND
          </span>
        </button>
        <span className="screw nav-screw nav-screw--r" aria-hidden="true" />
      </nav>
    </header>
  );
}
