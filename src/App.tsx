import { useEffect } from 'react';
import { site } from './config/site';
import Header from './components/Header';
import HeroDownloader from './components/HeroDownloader';
import SiteFooter from './components/SiteFooter';

export default function App() {
  useEffect(() => {
    const root = document.documentElement;
    const c = site.colors;
    root.style.setProperty('--c-bg', c.bg);
    root.style.setProperty('--c-panel', c.panel);
    root.style.setProperty('--c-panel2', c.panel2);
    root.style.setProperty('--c-line', c.line);
    root.style.setProperty('--c-text', c.text);
    root.style.setProperty('--c-muted', c.muted);
    root.style.setProperty('--c-blue', c.blue);
    root.style.setProperty('--c-cyan', c.cyan);
    root.style.setProperty('--c-violet', c.violet);
    root.style.setProperty('--c-green', c.green);
    root.style.setProperty('--primary', c.blue);
    root.style.setProperty('--accent', c.cyan);
    document.title = `${site.name} ${site.nameSuffix} — ${site.tagline}`;
  }, []);

  // Di dalam anxero.my.id, judul atas dan footer disembunyikan
  const embedded = window.self !== window.top;

  return (
    <div className="min-h-screen">
      {!embedded && <Header />}
      <main>
        <HeroDownloader />
      </main>
      {!embedded && <SiteFooter />}
    </div>
  );
}
