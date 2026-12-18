// The desk itself is the body background (one pre-rendered walnut tile).
// This adds the darker corners as a single static overlay.
export default function Background() {
  return <div className="desk-vignette" aria-hidden="true" />;
}
