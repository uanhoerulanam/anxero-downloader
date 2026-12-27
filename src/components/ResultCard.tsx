import { CircleCheck, Download, Music, Play, Images, Clock3 } from 'lucide-react';
import { site } from '../config/site';
import { platformColor, platformLabel } from '../lib/platforms';
import { formatBytes, formatDuration } from '../lib/format';
import type { MediaItem, ResolveResult } from '../lib/types';

function ItemIcon({ kind }: { kind: MediaItem['kind'] }) {
  if (kind === 'audio') return <Music size={16} />;
  if (kind === 'photo') return <Images size={16} />;
  return <Play size={16} />;
}

function DownloadRow({ item }: { item: MediaItem }) {
  return (
    <a
      href={item.url}
      target="_blank"
      rel="noopener noreferrer"
      download
      className="group flex items-center gap-3 rounded-xl border border-brand-line/80 bg-brand-bg/50 px-3.5 py-3 transition-all hover:border-brand-cyan/50 hover:bg-brand-panel2/70"
    >
      <span className="flex h-9 w-9 flex-none items-center justify-center rounded-lg bg-brand-blue/15 text-brand-cyan">
        <ItemIcon kind={item.kind} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-semibold text-brand-text">{item.label}</span>
        <span className="block truncate text-xs text-brand-muted">
          {[item.quality, item.size ? formatBytes(item.size) : '', item.ext?.toUpperCase()]
            .filter(Boolean)
            .join(' · ')}
        </span>
      </span>
      <span className="flex flex-none items-center gap-1.5 rounded-lg bg-brand-blue/20 px-2.5 py-1.5 text-xs font-semibold text-brand-text transition-colors group-hover:bg-brand-cyan group-hover:text-brand-bg">
        <Download size={14} />
        {site.texts.download}
      </span>
    </a>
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
    <div className="panel-card animate-fade-up mt-5 overflow-hidden p-4 sm:p-5">
      <div className="flex flex-col gap-4 sm:flex-row">
        <div className="relative w-full flex-none overflow-hidden rounded-xl bg-brand-panel2 sm:w-[240px]">
          {result.thumbnail ? (
            <img
              src={result.thumbnail}
              alt={result.title}
              className="aspect-video h-full w-full object-cover sm:aspect-auto sm:min-h-[150px]"
              loading="lazy"
            />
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
              <p className="mb-2 text-xs font-bold uppercase tracking-[0.16em] text-brand-muted">{groupTitle[kind]}</p>
              <div className="grid gap-2.5 sm:grid-cols-2">
                {list.map((item) => (
                  <DownloadRow key={item.id + item.url.slice(-12)} item={item} />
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
