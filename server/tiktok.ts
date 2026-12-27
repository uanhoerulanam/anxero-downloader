import type { MediaItem, ResolveResponse } from './types.js';

interface TikTokData {
  id?: string;
  title?: string;
  cover?: string;
  origin_cover?: string;
  duration?: number;
  play?: string;
  hdplay?: string;
  wmplay?: string;
  size?: number;
  hd_size?: number;
  wm_size?: number;
  music?: string;
  images?: string[];
  author?: { unique_id?: string; nickname?: string; avatar?: string };
  music_info?: { title?: string; play?: string };
}

function extFromUrl(u: string, fallback: string): string {
  try {
    const p = new URL(u).pathname;
    const m = p.match(/\.([a-z0-9]{2,4})$/i);
    return m ? m[1].toLowerCase() : fallback;
  } catch {
    return fallback;
  }
}

export async function resolveTikTok(url: string): Promise<ResolveResponse> {
  const base = (process.env.TIKWM_API_BASE || 'https://www.tikwm.com').replace(/\/+$/, '');
  const endpoint = new URL(`${base}/api/`);
  endpoint.searchParams.set('url', url);
  endpoint.searchParams.set('hd', '1');
  if (process.env.TIKWM_API_KEY) endpoint.searchParams.set('key', process.env.TIKWM_API_KEY);

  let payload: { code?: number; msg?: string; data?: TikTokData };
  try {
    const res = await fetch(endpoint.toString(), {
      headers: { Accept: 'application/json', 'User-Agent': 'ANXERO-Downloader/1.0' },
      signal: AbortSignal.timeout(20000),
    });
    payload = (await res.json()) as typeof payload;
  } catch {
    return { ok: false, code: 'upstream_timeout', message: 'Layanan TikTok tidak merespons. Coba lagi sebentar.' };
  }

  if (payload.code !== 0 || !payload.data) {
    return {
      ok: false,
      code: 'tiktok_failed',
      message: 'Tautan TikTok tidak bisa diproses. Pastikan kontennya publik dan masih tersedia.',
    };
  }

  const d = payload.data;
  const items: MediaItem[] = [];
  const images = Array.isArray(d.images) && d.images.length > 0 ? d.images : null;

  if (images) {
    images.forEach((src, i) => {
      items.push({
        id: `photo-${i + 1}`,
        kind: 'photo',
        label: `Foto ${i + 1}`,
        ext: extFromUrl(src, 'jpg'),
        url: src,
        thumb: src,
      });
    });
  } else {
    if (d.hdplay) {
      items.push({
        id: 'video-hd',
        kind: 'video',
        label: 'Video HD',
        quality: 'HD',
        ext: extFromUrl(d.hdplay, 'mp4'),
        size: d.hd_size || undefined,
        url: d.hdplay,
        thumb: d.origin_cover || d.cover,
      });
    }
    if (d.play) {
      items.push({
        id: 'video-sd',
        kind: 'video',
        label: d.hdplay ? 'Video standar' : 'Video',
        quality: d.hdplay ? 'SD' : 'HD',
        ext: extFromUrl(d.play, 'mp4'),
        size: d.size || undefined,
        url: d.play,
        thumb: d.origin_cover || d.cover,
      });
    }
    if (d.wmplay && !d.play && !d.hdplay) {
      items.push({
        id: 'video-wm',
        kind: 'video',
        label: 'Video (watermark)',
        ext: extFromUrl(d.wmplay, 'mp4'),
        size: d.wm_size || undefined,
        url: d.wmplay,
        thumb: d.origin_cover || d.cover,
      });
    }
  }

  const audioUrl = d.music || d.music_info?.play;
  if (audioUrl) {
    items.push({
      id: 'audio-1',
      kind: 'audio',
      label: d.music_info?.title ? `Audio — ${d.music_info.title}` : 'Audio (MP3)',
      ext: 'mp3',
      url: audioUrl,
    });
  }

  if (items.length === 0) {
    return { ok: false, code: 'no_media', message: 'Tidak ada berkas yang bisa diunduh dari tautan ini.' };
  }

  const author = d.author?.nickname || d.author?.unique_id || undefined;

  return {
    ok: true,
    platform: 'tiktok',
    source: 'tikwm',
    title: (d.title || 'Video TikTok').trim(),
    author,
    authorAvatar: d.author?.avatar || undefined,
    thumbnail: d.origin_cover || d.cover || images?.[0],
    duration: d.duration || undefined,
    url,
    items,
  };
}
