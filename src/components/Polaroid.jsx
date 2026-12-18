import { site } from '../content';

// The red-lit night photo as a Polaroid taped to the desk.
export default function Polaroid({ className = '', tilt = -3, eager = false }) {
  return (
    <figure className={`polaroid ${className}`} style={{ '--tilt': `${tilt}deg` }}>
      <span className="tape" aria-hidden="true" />
      <img
        src="/me.webp"
        alt={`${site.name} at night above the city lights, lit red`}
        width="900"
        height="1200"
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
      />
    </figure>
  );
}
