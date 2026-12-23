const PIXEL_COUNT = 24;

export function AboutDivider() {
  return (
    <div className="about-divider" aria-hidden="true">
      <div className="div-bar" />
      <div className="div-pixels">
        {Array.from({ length: PIXEL_COUNT }, (_, i) => (
          <span key={i} style={{ animationDelay: `${i * 80}ms` }} />
        ))}
      </div>
      <div className="div-bar" />
    </div>
  );
}
