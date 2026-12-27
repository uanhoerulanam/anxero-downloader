import { site } from '../config/site';
import { PLATFORMS } from '../lib/platforms';

export default function PlatformStrip() {
  const listed = new Set<string>(site.texts.platforms);
  const extra = PLATFORMS.filter((p) => !listed.has(p.label)).map((p) => p.label);
  const all = [...site.texts.platforms, ...extra].slice(0, 16);

  return (
    <section id="platform" className="relative">
      <div className="section-wrap">
        <div className="container-fluid">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="fs-display font-bold text-brand-text">{site.texts.platformsTitle}</h2>
            <p className="fs-body mt-3 text-brand-muted">{site.texts.platformsSub}</p>
          </div>

          <ul className="mt-8 flex list-none flex-wrap items-center justify-center gap-2.5">
            {all.map((name) => {
              const info = PLATFORMS.find((p) => p.label.toLowerCase() === name.toLowerCase());
              const color = info?.color ?? '#a5b4c9';
              return (
                <li
                  key={name}
                  className="inline-flex items-center gap-2 rounded-full border border-brand-line/80 bg-brand-panel/60 px-4 py-2 text-sm font-semibold text-brand-text"
                >
                  <span className="h-2 w-2 rounded-full" style={{ background: color }} />
                  {name}
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
