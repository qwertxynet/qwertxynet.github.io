import { useState } from 'react';
import Window from './Window';
import Polaroid from './Polaroid';
import { about, site } from '../content';

const TABS = ['General', 'Education', 'Skills', 'Now'];

// A platinum "System Properties" window with tabs, and the bigger Polaroid taped beside it.
export default function About() {
  const [tab, setTab] = useState('General');

  const onKey = (e) => {
    const i = TABS.indexOf(tab);
    if (e.key === 'ArrowRight') setTab(TABS[(i + 1) % TABS.length]);
    if (e.key === 'ArrowLeft') setTab(TABS[(i - 1 + TABS.length) % TABS.length]);
  };

  return (
    <section id="about" className="section reveal">
      <div className="section-head">
        <p className="eyebrow">
          <span className="led led--a" aria-hidden="true" /> 03 · ABOUT
        </p>
        <h2 className="section-title">ABOUT ME</h2>
      </div>

      <div className="about-desk">
        <Window title="SYSTEM PROPERTIES" className="about-win" bodyClass="about-body">
          <div className="tabs" role="tablist" aria-label="About sections" onKeyDown={onKey}>
            {TABS.map((t) => (
              <button
                key={t}
                role="tab"
                id={`tab-${t}`}
                aria-selected={tab === t}
                aria-controls={`panel-${t}`}
                tabIndex={tab === t ? 0 : -1}
                className={`tab ${tab === t ? 'is-on' : ''}`}
                onClick={() => setTab(t)}
              >
                {t.toUpperCase()}
              </button>
            ))}
          </div>

          <div className="tab-panel" role="tabpanel" id={`panel-${tab}`} aria-labelledby={`tab-${tab}`}>
            {tab === 'General' && (
              <div className="about-text">
                <h3 className="px">{site.name}</h3>
                <p className="about-role">
                  {site.role} · a.k.a. <strong>{site.handle}</strong>
                </p>
                {about.bio.map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
              </div>
            )}

            {tab === 'Education' && (
              <div className="edu">
                <div className="edu-head">
                  <div className="lcd edu-year" aria-hidden="true">
                    {about.education.year}
                  </div>
                  <div>
                    <h3 className="px">{about.education.school}</h3>
                    <p className="about-role">{about.education.program}</p>
                  </div>
                </div>
                <fieldset className="group">
                  <legend className="px">COURSEWORK</legend>
                  <ul className="courses">
                    {about.education.courses.map((c) => (
                      <li key={c}>
                        <span className="led led--g" aria-hidden="true" />
                        {c}
                      </li>
                    ))}
                  </ul>
                </fieldset>
              </div>
            )}

            {tab === 'Skills' && (
              <div className="skills">
                {Object.entries(about.skills).map(([group, list]) => (
                  <fieldset key={group} className="group">
                    <legend className="px">{group.toUpperCase()}</legend>
                    <div className="chips">
                      {list.map((s) => (
                        <span key={s} className="chip">
                          {s}
                        </span>
                      ))}
                    </div>
                  </fieldset>
                ))}
              </div>
            )}

            {tab === 'Now' && (
              <dl className="now">
                {about.now.map(([k, v]) => (
                  <div key={k} className="now-row">
                    <dt className="px">{k.toUpperCase()}</dt>
                    <dd>{v}</dd>
                  </div>
                ))}
              </dl>
            )}
          </div>

          <div className="dialog-actions">
            <a className="key key--sm" href="#work">
              CANCEL
            </a>
            <a className="key key--sm key--bondi" href="#contact">
              OK
            </a>
          </div>
        </Window>
        <Polaroid className="polaroid--about" tilt={-4} />
      </div>
    </section>
  );
}
