import { aioDownload, type AioMedia } from './aio.js';
import { resolvePin } from './pinterest.js';
import { resolveSaveTube } from './savetube.js';
import type { MediaItem, ResolveResponse } from './types.js';

// Hanya host ini yang boleh diambil server.
const ALLOWED = [
  'instagram.com', 'youtube.com', 'youtu.be', 'twitter.com', 'x.com', 'facebook.com', 'fb.watch',
  'threads.net', 'threads.com', 'pinterest.com', 'pin.it', 'soundcloud.com', 'vimeo.com',
  'dailymotion.com', 'dai.ly', 'twitch.tv', 'bsky.app', 'capcut.com', 'streamable.com',
  'mediafire.com', 'drive.google.com', 'docs.google.com',
];

const allowed = (url: string) => {
  const host = new URL(url).hostname.toLowerCase();
  return ALLOWED.some((h) => host === h || host.endsWith(`.${h}`));
};

async function expandPin(url: string): Promise<string> {
  if (new URL(url).hostname !== 'pin.it') return url;
  const res = await fetch(url, { redirect: 'follow', signal: AbortSignal.timeout(10000) });
  const id = res.url.match(/pinterest\.[a-z.]+\/pin\/(?:[^/]*--)?(\d+)/)?.[1];
  return id ? `https://www.pinterest.com/pin/${id}/` : url;
}

// Link "share" Instagram harus dibuka dulu untuk mendapat alamat postingan aslinya.
async function expandInstagram(url: string): Promise<string> {
  const u = new URL(url);
  if (!/(^|\.)instagram\.com$/.test(u.hostname)) return url;
  const post = /\/(p|reel|reels|tv)\/([A-Za-z0-9_-]+)/;
  let found = u.pathname.startsWith('/share/') ? null : u.pathname.match(post);
  if (!found) {
    const res = await fetch(url, { redirect: 'follow', signal: AbortSignal.timeout(10000) });
    const last = new URL(res.url);
    // Kalau dialihkan ke halaman login, alamat aslinya ada di parameter "next"
    const path = last.searchParams.get('next') || last.pathname;
    found = path.startsWith('/share/') ? null : path.match(post);
  }
  return found ? `https://www.instagram.com/${found[1]}/${found[2]}/` : url;
}

function toItem(m: AioMedia, i: number): MediaItem {
  const kind = m.type === 'audio' ? 'audio' : m.type === 'image' || m.type === 'gif' ? 'photo' : 'video';
  const name = kind === 'audio' ? 'Audio' : kind === 'photo' ? 'Foto' : m.type === 'file' ? 'Berkas' : 'Video';
  const mime = m.mimeType?.match(/\/([a-z0-9]+)/)?.[1];
  return {
    id: `${kind}-${i}`,
    kind,
    label: m.name || `${name} ${i + 1}`,
    quality: m.quality,
    ext: mime || (kind === 'audio' ? 'mp3' : kind === 'photo' ? 'jpg' : 'mp4'),
    size: m.size || undefined,
    url: m.url,
  };
}

export async function resolveAllInOne(input: string, platform: string): Promise<ResolveResponse> {
  const fail = (message: string): ResolveResponse => ({ ok: false, code: 'allinone_failed', message });
  if (!allowed(input)) return fail('Platform ini belum didukung.');

  // YouTube: coba SaveTube dulu, kalau gagal pakai scraper lama di aio.js
  if (platform === 'youtube') {
    const yt = await resolveSaveTube(input);
    if (yt) return yt;
  }

  const pageUrl = await expandPin(input);
  if (platform === 'pinterest') {
    const pin = await resolvePin(pageUrl, input);
    if (pin) return pin;
  }
  const out = await aioDownload(await expandInstagram(pageUrl));
  if (!out.status || !out.result) {
    return fail(out.platform ? out.message || 'Gagal mengambil media.' : 'Bentuk tautan ini belum didukung.');
  }
  // Playlist HLS (.m3u8) tidak bisa diunduh langsung dari browser
  const medias = out.result.medias.filter((m) => m.quality !== 'hls' && !/\.m3u8|\/playlist/.test(m.url));
  if (!medias.length) return fail('Hanya tersedia versi streaming, tidak bisa diunduh langsung.');

  return {
    ok: true,
    platform,
    source: 'aio',
    title: out.result.title || 'Media siap diunduh',
    author: out.result.author || undefined,
    thumbnail: out.result.thumbnail || undefined,
    duration: out.result.duration || undefined,
    url: input,
    items: medias.slice(0, 20).map(toItem),
  };
}
