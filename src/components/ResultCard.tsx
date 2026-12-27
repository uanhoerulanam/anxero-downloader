import { useState } from 'react';
import { CircleCheck, Download, Play, Clock3 } from 'lucide-react';
import { site } from '../config/site';
import { platformColor, platformLabel } from '../lib/platforms';
import { formatBytes, formatDuration } from '../lib/format';
import type { MediaItem, ResolveResult } from '../lib/types';

function DownloadRow({ item, title }: { item: MediaItem; title: string }) {
  const [state, setState] = useState<'idle' | 'busy' | 'done' | 'manual'>('idle');
  const [percent, setPercent] = useState<number | null>(null);
  const info = [item.quality, item.size ? formatBytes(item.size) : '', item.ext?.toUpperCase()].filter(Boolean).join(', ');

  async function save() {
    setState('busy');
    setPercent(null);
    try {
      const res = await fetch(item.url, { referrerPolicy: 'no-referrer' });
      if (!res.ok || !res.body) throw new Error('fetch');
      const total = Number(res.headers.get('content-length')) || item.size || 0;
      const reader = res.body.getReader();
      const chunks: BlobPart[] = [];
      let got = 0;
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        chunks.push(value);
        got += value.length;
        if (total) setPercent(Math.min(99, Math.round((got / total) * 100)));
      }
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob(chunks));
      a.download = `${title.replace(/[^\p{L}\p{N} _-]/gu, '').slice(0, 50).trim() || 'anxero'}.${item.ext || 'mp4'}`;
      a.click();
      window.setTimeout(() => URL.revokeObjectURL(a.href), 60000);
      setState('done');
    } catch {
      // Sebagian sumber melarang diambil langsung: tawarkan buka file
      setState('manual');
    }
  }

  const label = `Unduh ${item.kind === 'audio' ? 'audio' : item.kind === 'photo' ? 'foto' : 'video'}`;
  return (
    <div>
      {state === 'manual' ? (
        <a href={item.url} target="_blank" rel="noopener noreferrer" className="dl-btn">
          <Download size={18} /> Buka file
        </a>
      ) : (
        <button type="button" className="dl-btn" onClick={() => void save()} disabled={state === 'busy'}>
          <Download size={18} />
          {state === 'busy' ? `Mengunduh ${percent === null ? '…' : `${percent}%`}` : state === 'done' ? 'Tersimpan, unduh lagi' : label}
        </button>
      )}
      <p className="mt-1.5 text-center text-xs text-brand-muted">
        {state === 'manual' ? 'Di halaman yang terbuka, tekan lama lalu pilih Unduh.' : info}
      </p>
    </div>
  );
}

export default function ResultCard({ result }: { result: ResolveResult }) {
  const groups: MediaItem['kind'][] = ['video', 'audio', 'photo'];
  const groupTitle: Record<MediaItem['kind'], string> = {
    video: site.texts.videoGroup,
    audio: site.texts.audioGroup,
    photo: site.texts.photoGroup,
  };

  return (
    <div className="panel-card mt-5 overflow-hidden p-4 sm:p-5">
      <div className="flex flex-col gap-4 sm:flex-row">
        <div className="relative w-full flex-none overflow-hidden rounded-xl bg-brand-panel2 sm:w-[240px]">
          {result.thumbnail ? (
            <img src={result.thumbnail} alt={result.title} className="max-h-[360px] w-full object-contain" loading="lazy" />
          ) : (
            <div className="flex aspect-video items-center justify-center text-brand-muted sm:h-full">
              <Play size={30} />
            </div>
          )}
          <span
            className="absolute left-2.5 top-2.5 rounded-full px-2.5 py-1 text-[0.7rem] font-bold uppercase tracking-wide text-brand-bg"
            style={{ background: platformColor(result.platform) }}
          >
            {platformLabel(result.platform)}
          </span>
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 text-brand-green">
            <CircleCheck size={17} />
            <span className="text-sm font-semibold">{site.texts.resultTitle}</span>
          </div>
          <h3 className="fs-subheading mt-1.5 line-clamp-2 font-semibold text-brand-text">{result.title}</h3>
          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-brand-muted">
            {result.author && (
              <span className="truncate">
                {site.texts.by} {result.author}
              </span>
            )}
            {result.duration ? (
              <span className="inline-flex items-center gap-1">
                <Clock3 size={14} />
                {formatDuration(result.duration)}
              </span>
            ) : null}
          </div>
        </div>
      </div>

      <div className="mt-5 space-y-4">
        {groups.map((kind) => {
          const list = result.items.filter((it) => it.kind === kind);
          if (!list.length) return null;
          return (
            <div key={kind}>
              <p className="mb-2 text-xs font-bold text-brand-muted">{groupTitle[kind]}</p>
              <div className="grid gap-2.5 sm:grid-cols-2">
                {list.map((item) => (
                  <DownloadRow key={item.id + item.url.slice(-12)} item={item} title={result.title} />
                ))}
              </div>
            </div>
          );
        })}
      </div>

      <p className="mt-4 text-xs leading-relaxed text-brand-muted">{site.texts.resultNote}</p>
    </div>
  );
}
