import { Layers, Link2, SlidersHorizontal, Smartphone, type LucideIcon } from 'lucide-react';
import { site } from '../config/site';

const ICONS: Record<string, LucideIcon> = {
  link: Link2,
  layers: Layers,
  sliders: SlidersHorizontal,
  smartphone: Smartphone,
};

export default function FeatureGrid() {
  return (
    <section id="fitur" className="relative">
      <div className="section-wrap">
        <div className="container-fluid">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="fs-display font-bold text-brand-text">{site.texts.featuresTitle}</h2>
            <p className="fs-body mt-3 text-brand-muted">{site.texts.featuresSub}</p>
          </div>

          <div className="grid-auto mt-9">
            {site.texts.features.map((f) => {
              const Icon = ICONS[f.icon] ?? Link2;
              return (
                <article key={f.title} className="panel-card-soft p-5">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-brand-blue/30 to-brand-cyan/20 text-brand-cyan">
                    <Icon size={21} />
                  </span>
                  <h3 className="mt-4 text-lg font-semibold text-brand-text">{f.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-brand-muted">{f.desc}</p>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
