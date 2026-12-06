import "./logoSlider.css";

// Below this many partners a moving marquee looks sparse, so show a grid.
const MARQUEE_MIN = 5;
// Each copy must be wider than the screen so the loop never shows a gap.
const MIN_ITEMS_PER_COPY = 10;

function Tile({ partner, hidden }) {
  const content = (
    // Logos come from arbitrary hosts, so a plain <img> is used on purpose.
    // eslint-disable-next-line @next/next/no-img-element
    <img src={partner.logoUrl} alt={hidden ? "" : partner.name} loading="lazy" draggable="false" />
  );

  if (!partner.websiteUrl) {
    return (
      <div className="partner-tile" title={partner.name} aria-hidden={hidden || undefined}>
        {content}
      </div>
    );
  }
  return (
    <a
      className="partner-tile"
      href={partner.websiteUrl}
      target="_blank"
      rel="noopener noreferrer"
      title={partner.name}
      aria-label={hidden ? undefined : partner.name}
      aria-hidden={hidden || undefined}
      tabIndex={hidden ? -1 : undefined}
    >
      {content}
    </a>
  );
}

export default function LogoSlider({ logos = [] }) {
  if (!logos.length) return null;

  if (logos.length < MARQUEE_MIN) {
    return (
      <div className="w-full max-w-[1400px] mx-auto px-6 md:px-12 py-8">
        <div className="partner-grid">
          {logos.map((partner) => (
            <Tile key={partner.id} partner={partner} />
          ))}
        </div>
      </div>
    );
  }

  const repeats = Math.ceil(MIN_ITEMS_PER_COPY / logos.length);
  const copy = Array.from({ length: repeats }, () => logos).flat();
  const duration = Math.max(30, copy.length * 4);

  return (
    <div className="w-full py-8">
      <div className="partner-marquee" style={{ "--partner-duration": `${duration}s` }}>
        <div className="partner-track">
          <div className="contents" data-copy="1">
            {copy.map((partner, index) => (
              <Tile key={`a-${partner.id}-${index}`} partner={partner} hidden={index >= logos.length} />
            ))}
          </div>
          <div className="contents" data-copy="2" aria-hidden="true">
            {copy.map((partner, index) => (
              <Tile key={`b-${partner.id}-${index}`} partner={partner} hidden />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
