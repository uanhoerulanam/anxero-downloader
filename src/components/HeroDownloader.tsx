import { useEffect, useRef, useState } from 'react';
import { CircleAlert, ClipboardPaste, Download, Link2, LoaderCircle, RefreshCw, Sparkles, X } from 'lucide-react';
import { site } from '../config/site';
import { detectPlatform, platformColor, platformLabel } from '../lib/platforms';
import { resolveMedia } from '../lib/client';
import type { ResolveResult } from '../lib/types';
import ResultCard from './ResultCard';

type Phase = 'idle' | 'loading' | 'success' | 'error';

const EXAMPLES = [
  { label: 'YouTube', url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ' },
  { label: 'TikTok', url: 'https://www.tiktok.com/@scout2015/video/6718335390845095173' },
];

export default function HeroDownloader() {
  const [input, setInput] = useState('');
  const [phase, setPhase] = useState<Phase>('idle');
  const [result, setResult] = useState<ResolveResult | null>(null);
  const [error, setError] = useState('');
  const [stepIndex, setStepIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const detected = input.trim() ? detectPlatform(input) : null;
  const hasPlatform = Boolean(detected && detected.id !== 'web');

  useEffect(() => {
    if (phase !== 'loading') return;
    setStepIndex(0);
    const timer = window.setInterval(() => {
      setStepIndex((i) => (i + 1) % site.texts.loadingSteps.length);
    }, 1400);
    return () => window.clearInterval(timer);
  }, [phase]);

  async function run(targetUrl: string) {
    const url = targetUrl.trim();
    if (!url || phase === 'loading') return;
    setPhase('loading');
    setResult(null);
    setError('');

    const response = await resolveMedia(url);
    if (response.ok) {
      setResult(response);
      setPhase('success');
      return;
    }
    setError(response.message);
    setPhase('error');
  }

  async function handlePaste() {
    try {
      const text = await navigator.clipboard.readText();
      if (text) {
        setInput(text);
        inputRef.current?.focus();
      }
    } catch {
      inputRef.current?.focus();
    }
  }

  function reset() {
    setInput('');
    setResult(null);
    setError('');
    setPhase('idle');
  }

  return (
    <section id="top" className="relative overflow-hidden">
      <div className="pointer-events-none absolute -top-32 left-1/2 h-[420px] w-[min(900px,120vw)] -translate-x-1/2 rounded-full bg-brand-blue/20 blur-[110px]" />

      <div className="section-wrap relative !pt-10 sm:!pt-14">
        <div className="container-fluid">
          <div className="mx-auto max-w-3xl text-center">
            <span className="chip mx-auto">
              <Sparkles size={13} />
              {site.texts.heroKicker}
            </span>

            <h1 className="fs-hero mt-5 font-bold text-brand-text">
              {site.texts.heroTitleLine1}
              <br className="sm:hidden" />{' '}
              <span className="accent-text">{site.texts.heroTitleAccent}</span>
            </h1>

            <p className="fs-body mx-auto mt-4 max-w-2xl text-brand-muted">{site.texts.heroSub}</p>
          </div>

          <div className="panel-card mx-auto mt-8 max-w-3xl p-4 sm:p-6">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void run(input);
              }}
            >
              <label htmlFor="media-url" className="mb-2 block text-sm font-semibold text-brand-text">
                {site.texts.inputLabel}
              </label>

              <div className="flex flex-col gap-2.5 sm:flex-row">
                <div className="relative min-w-0 flex-1">
                  <Link2
                    size={18}
                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-brand-muted"
                  />
                  <input
                    id="media-url"
                    ref={inputRef}
                    type="url"
                    inputMode="url"
                    autoComplete="off"
                    spellCheck={false}
                    value={input}
                    onChange={(e) => {
                      setInput(e.target.value);
                      if (phase === 'error' || phase === 'success') {
                        setPhase('idle');
                        setError('');
                        setResult(null);
                      }
                    }}
                    placeholder={site.texts.placeholder}
                    className="field-input !pl-10 !pr-10"
                  />
                  {input && (
                    <button
                      type="button"
                      onClick={reset}
                      aria-label={site.texts.clear}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-brand-muted transition-colors hover:text-brand-text"
                    >
                      <X size={17} />
                    </button>
                  )}
                </div>

                <div className="flex gap-2.5">
                  <button type="button" onClick={handlePaste} className="btn-ghost flex-none sm:px-4">
                    <ClipboardPaste size={17} />
                    <span className="sm:hidden lg:inline">{site.texts.paste}</span>
                  </button>
                  <button type="submit" disabled={phase === 'loading' || !input.trim()} className="btn-primary min-w-0 flex-1 sm:flex-none">
                    {phase === 'loading' ? <LoaderCircle size={18} className="animate-spin" /> : <Download size={18} />}
                    <span>{phase === 'loading' ? site.texts.submitting : site.texts.submit}</span>
                  </button>
                </div>
              </div>
            </form>

            <div className="mt-4 flex flex-wrap items-center gap-2 text-sm">
              {hasPlatform && detected ? (
                <>
                  <span className="text-brand-muted">{site.texts.detecting}</span>
                  <span
                    className="rounded-full px-2.5 py-1 text-xs font-bold text-brand-bg"
                    style={{ background: platformColor(detected.id) }}
                  >
                    {platformLabel(detected.id)}
                  </span>
                </>
              ) : (
                <span className="text-brand-muted">
                  {input.trim() ? site.texts.unsupportedHint : site.texts.detectingHint}
                </span>
              )}
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-brand-line/60 pt-4">
              <span className="text-xs font-semibold uppercase tracking-wide text-brand-muted">{site.texts.examples}</span>
              {EXAMPLES.map((ex) => (
                <button
                  key={ex.label}
                  type="button"
                  onClick={() => {
                    setInput(ex.url);
                    setPhase('idle');
                    setError('');
                    setResult(null);
                  }}
                  className="rounded-full border border-brand-line/80 px-3 py-1 text-xs font-semibold text-brand-text transition-colors hover:border-brand-cyan/60 hover:text-brand-cyan"
                >
                  {ex.label}
                </button>
              ))}
            </div>

            {phase === 'loading' && (
              <div className="mt-5 animate-fade-up">
                <div className="flex items-center gap-2.5 text-sm font-medium text-brand-cyan">
                  <LoaderCircle size={17} className="animate-spin" />
                  {site.texts.loadingSteps[stepIndex]}
                </div>
                <div className="mt-3 flex gap-4">
                  <div className="skeleton h-[110px] w-[150px] flex-none rounded-xl sm:w-[220px]" />
                  <div className="flex-1 space-y-2.5 pt-1">
                    <div className="skeleton h-4 w-4/5 rounded" />
                    <div className="skeleton h-4 w-3/5 rounded" />
                    <div className="skeleton h-4 w-2/5 rounded" />
                  </div>
                </div>
              </div>
            )}

            {phase === 'error' && (
              <div className="mt-5 animate-fade-up rounded-xl border border-red-400/30 bg-red-500/10 p-4">
                <div className="flex items-start gap-2.5">
                  <CircleAlert size={19} className="mt-0.5 flex-none text-red-300" />
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-brand-text">{site.texts.errorTitle}</p>
                    <p className="mt-1 text-sm leading-relaxed text-brand-muted">{error}</p>
                    <button type="button" onClick={() => void run(input)} className="btn-ghost mt-3 !py-2 text-sm">
                      <RefreshCw size={15} />
                      {site.texts.retry}
                    </button>
                  </div>
                </div>
              </div>
            )}

            {phase === 'success' && result && <ResultCard result={result} />}
          </div>

          <p className="mx-auto mt-5 max-w-2xl text-center text-sm text-brand-muted">
            {site.texts.platformsSub}
          </p>
        </div>
      </div>
    </section>
  );
}
