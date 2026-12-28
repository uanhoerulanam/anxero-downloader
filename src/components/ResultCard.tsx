import { useState } from 'react';
import { Download, Music, Images } from 'lucide-react';
import { platformColor, platformLabel } from '../lib/platforms';
import { formatDuration } from '../lib/format';
import type { MediaItem, ResolveResult } from '../lib/types';

const NAMES = { video: 'video', audio: 'audio', photo: 'foto' } as const;

function downloadHref(item: MediaItem, title: string) {
  // Link internal (YouTube) sudah siap dipakai
  if (item.url.startsWith('/api/')) return item.url;
  const base = title.replace(/[^A-Za-z0-9 _-]/g, '').trim().slice(0, 40) || 'anxero';
  const name = `${base}.${item.ext || 'mp4'}`;
  return `/api/download?url=${encodeURIComponent(item.url)}&name=${encodeURIComponent(name)}`;
}

function Preview({ result }: { result: ResolveResult }) {
  const video = result.items.find((i) => i.kind === 'video' && !i.url.startsWith('/api/'));
  const photo = result.items.find((i) => i.kind === 'photo');
  const poster = result.thumbnail || photo?.url;
  const [viaServer, setViaServer] = useState(false);
  // YouTube diputar lewat pemutar resminya
  const youtubeId = result.platform === 'youtube'
    ? result.url.match(/(?:[?&]v=|youtu\.be\/|\/(?:shorts|live|embed)\/)([\w-]{11})/)?.[1]
    : undefined;

  if (youtubeId) {
    return (
      <iframe
        src={`https://www.youtube-nocookie.com/embed/${youtubeId}?playsinline=1`}
        title={result.title}
        allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
        allowFullScreen
        referrerPolicy="strict-origin-when-cross-origin"
        className="block aspect-video w-full border-0 bg-black"
      />
    );
  }

  return (
    <div className="relative overflow-hidden bg-black">
      {poster && (
        <img src={poster} alt="" aria-hidden className="absolute inset-0 h-full w-full scale-125 object-cover opacity-50 blur-2xl" />
      )}
      <div className="relative flex min-h-[220px] items-center justify-center">
        {video ? (
          <video
            key={String(viaServer)}
            src={viaServer ? `/api/download?lihat=1&url=${encodeURIComponent(video.url)}` : video.url}
            poster={poster}
            controls
            playsInline
            preload="metadata"
            onError={() => setViaServer(true)}
            className="max-h-[70vh] w-full"
          />
        ) : poster ? (
          <img src={poster} alt={result.title} className="max-h-[70vh] w-full object-contain" />
        ) : (
          <Music size={48} className="text-white" />
        )}
      </div>
    </div>
  );
}

export default function ResultCard({ result }: { result: ResolveResult }) {
  const [main, ...others] = result.items;
  const color = platformColor(result.platform);

  return (
    <article className="mt-5 overflow-hidden rounded-3xl border border-brand-line bg-brand-bg">
      <Preview key={result.items[0]?.url} result={result} />

      <div className="p-4">
        <div className="flex items-center gap-2 text-sm text-brand-muted">
          <span className="h-2.5 w-2.5 rounded-full" style={{ background: color }} />
          {platformLabel(result.platform)}
          {result.duration ? <span className="ml-auto">{formatDuration(result.duration)}</span> : null}
        </div>
        <h3 className="mt-2 line-clamp-2 text-lg font-semibold text-brand-text">{result.title}</h3>

        {main && (
          <a
            href={downloadHref(main, result.title)}
            className="mt-4 flex h-14 items-center justify-center gap-2 rounded-full text-base font-bold text-brand-bg active:scale-[0.98]"
            style={{ background: 'linear-gradient(90deg, var(--c-cyan), var(--c-blue))' }}
          >
            <Download size={20} />
            Unduh {NAMES[main.kind]}{result.source === 'savetube' ? ` ${main.quality}` : ''}
          </a>
        )}

        {others.length > 0 && (
          <div className="mt-3 grid grid-cols-2 gap-2">
            {others.map((item, i) => (
              <a
                key={item.url + i}
                href={downloadHref(item, result.title)}
                className="flex h-12 items-center justify-center gap-2 rounded-full border border-brand-line bg-brand-panel text-sm font-semibold text-brand-text active:scale-[0.98]"
              >
                {item.kind === 'audio' ? <Music size={16} /> : item.kind === 'photo' ? <Images size={16} /> : <Download size={16} />}
                {item.kind === 'photo' && main.kind === 'video' ? 'Sampul' : `Unduh ${NAMES[item.kind]}${result.source === 'savetube' ? ` ${item.quality}` : ''}`}
              </a>
            ))}
          </div>
        )}
      </div>
    </article>
  );
}
