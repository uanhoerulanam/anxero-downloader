import { site } from '../config/site';

export default function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-brand-line/70 bg-brand-bg">
      <div className="section-wrap !py-0">
        <div className="container-fluid flex h-[64px] items-center justify-between gap-3">
          <a href="#top" className="flex min-w-0 items-center gap-2.5">
            <img src={site.logo} alt={`${site.name} logo`} className="h-9 w-9 flex-none rounded-xl object-cover" />
            <span className="flex items-baseline gap-1.5 truncate">
              <span className="font-title text-[1.05rem] font-bold tracking-tight text-brand-text">{site.name}</span>
              <span className="text-[0.72rem] font-semibold text-brand-muted">{site.nameSuffix}</span>
            </span>
          </a>

          <nav className="hidden items-center gap-6 text-sm font-medium text-brand-muted md:flex">
            <a href="#cara" className="hover:text-brand-text">
              {site.texts.nav.how}
            </a>
            <a href="#catatan" className="hover:text-brand-text">
              {site.texts.nav.faq}
            </a>
          </nav>
        </div>
      </div>
    </header>
  );
}
