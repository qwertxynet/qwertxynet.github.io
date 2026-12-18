import Icon from './Icon';
import { contact, site } from '../content';

export default function Contact() {
  return (
    <section id="contact" className="section reveal">
      <div className="section-head">
        <p className="eyebrow">
          <span className="led led--a" aria-hidden="true" /> 04 · CONTACT
        </p>
        <h2 className="section-title">SAY HI</h2>
        {/* Script accent, like the business card. Damion stands in until Nexa Script is licensed. */}
        <p className="script-line">
          need a <span className="script-glow">website</span>?
        </p>
      </div>

      <div className="contact-grid">
        {/* Buddy list as a beige plate with a status LED */}
        <div className="buddy plate">
          <span className="screw tl" aria-hidden="true" />
          <span className="screw tr" aria-hidden="true" />
          <span className="screw bl" aria-hidden="true" />
          <span className="screw br" aria-hidden="true" />
          <div className="buddy-me">
            <img src="/brand/x-key-96.webp" width="44" height="44" alt="" />
            <div>
              <strong className="px">{site.handle}</strong>
              <span className="buddy-state px">
                <span className="led led--g" aria-hidden="true" /> AVAILABLE
              </span>
            </div>
          </div>
          <p className="buddy-group px">▾ FIND ME ONLINE ({contact.links.length})</p>
          <ul className="buddy-list">
            {contact.links.map((l) => (
              <li key={l.href}>
                <a className="buddy-row" href={l.href} target={l.href.startsWith('http') ? '_blank' : undefined} rel="noreferrer">
                  <span className="buddy-icon">
                    <Icon name={l.icon} size={18} />
                  </span>
                  <span className="buddy-name">
                    <strong>{l.label}</strong>
                    <em>{l.handle}</em>
                  </span>
                  <Icon name="external" size={14} className="buddy-go" />
                </a>
              </li>
            ))}
          </ul>
        </div>

        {/* Away message, printed on a label */}
        <div className="away plate">
          <span className="screw tl" aria-hidden="true" />
          <span className="screw tr" aria-hidden="true" />
          <span className="screw bl" aria-hidden="true" />
          <span className="screw br" aria-hidden="true" />
          <div className="away-label plate--inset">
            <p className="away-tag px">AWAY MESSAGE</p>
            <blockquote className="away-text">{contact.away}</blockquote>
          </div>
          <div className="away-actions">
            <a className="key key--bondi key--lg" href={contact.links[0]?.href} target="_blank" rel="noreferrer">
              <Icon name={contact.links[0]?.icon || 'mail'} size={18} /> MESSAGE ME
            </a>
            {contact.coffee && (
              <a className="key key--lg" href={contact.coffee.href} target="_blank" rel="noreferrer">
                <Icon name="coffee" size={18} /> {contact.coffee.label.toUpperCase()}
              </a>
            )}
          </div>
          <div className="away-leds" aria-hidden="true">
            <span className="led led--g" />
            <span className="led led--a" />
            <span className="led" />
          </div>
        </div>
      </div>
    </section>
  );
}
