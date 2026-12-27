import { site } from '../config/site';

export default function SiteFooter() {
  return (
    <footer className="border-t border-brand-line/60 bg-brand-bg/60">
      <div className="section-wrap !py-8">
        <div className="container-fluid flex flex-col items-center gap-3 text-center">
          <a href={site.links.site} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2.5">
            <img src={site.logo} alt={`${site.name} logo`} className="h-8 w-8 rounded-lg object-cover" />
            <span className="font-title text-base font-bold text-brand-text">
              {site.name} <span className="text-brand-muted">{site.nameSuffix}</span>
            </span>
          </a>
          <p className="max-w-2xl text-xs leading-relaxed text-brand-muted">{site.texts.footerNote}</p>
          <p className="text-xs text-brand-muted">
            {site.texts.footerMade} ·{' '}
            <a href={site.links.catalog} target="_blank" rel="noopener noreferrer" className="text-brand-cyan hover:underline">
              {site.links.catalog.replace(/^https?:\/\//, '')}
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
