import { ChevronDown } from 'lucide-react';
import { site } from '../config/site';

export default function FaqSection() {
  return (
    <section id="catatan" className="relative">
      <div className="section-wrap">
        <div className="container-fluid">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="fs-display font-bold text-brand-text">{site.texts.faqTitle}</h2>
          </div>

          <div className="mx-auto mt-8 max-w-3xl space-y-3">
            {site.texts.faq.map((item) => (
              <details key={item.q} className="panel-card-soft group !bg-brand-panel/50 px-4 py-3.5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-base font-semibold text-brand-text">
                  <span className="min-w-0">{item.q}</span>
                  <ChevronDown
                    size={18}
                    className="flex-none text-brand-muted transition-transform group-open:rotate-180"
                  />
                </summary>
                <p className="mt-2.5 text-sm leading-relaxed text-brand-muted">{item.a}</p>
              </details>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
