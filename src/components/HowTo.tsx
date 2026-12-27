import { site } from '../config/site';

export default function HowTo() {
  return (
    <section id="cara" className="relative">
      <div className="section-wrap">
        <div className="container-fluid">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="fs-display font-bold text-brand-text">{site.texts.howTitle}</h2>
          </div>

          <ol className="grid-auto mt-9 list-none">
            {site.texts.howSteps.map((step, i) => (
              <li key={step.title} className="panel-card-soft relative overflow-hidden p-5">
                <span className="pointer-events-none absolute -right-1 -top-3 font-title text-[5.5rem] font-extrabold leading-none text-brand-cyan/10">
                  {i + 1}
                </span>
                <span className="inline-flex h-8 items-center rounded-full bg-brand-blue/20 px-3 text-xs font-bold uppercase tracking-[0.16em] text-brand-cyan">
                  0{i + 1}
                </span>
                <h3 className="mt-3 text-lg font-semibold text-brand-text">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-brand-muted">{step.desc}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
