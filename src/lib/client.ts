import { detectPlatform, normalizeUrl } from './platforms';
import type { MediaItem, ResolveResponse } from './types';

const rawApiBase: unknown = import.meta.env.VITE_API_BASE;
const rawTikwmBase: unknown = import.meta.env.VITE_TIKWM_BASE;

const API_BASE = (typeof rawApiBase === 'string' ? rawApiBase : '').replace(/\/+$/, '');
const TIKWM_BASE = (typeof rawTikwmBase === 'string' && rawTikwmBase ? rawTikwmBase : 'https://www.tikwm.com').replace(/\/+$/, '');

interface TikwmData {
  title?: string;
  cover?: string;
  origin_cover?: string;
  duration?: number;
  play?: string;
  hdplay?: string;
  size?: number;
  hd_size?: number;
  music?: string;
  images?: string[];
  author?: { unique_id?: string; nickname?: string; avatar?: string };
  music_info?: { title?: string; play?: string };
}

function fileExt(url: string, fallback: string): string {
  try {
    const m = new URL(url).pathname.match(/\.([a-z0-9]{2,4})$/i);
    return m ? m[1].toLowerCase() : fallback;
  } catch {
    return fallback;
  }
}

function mapTikwm(data: TikwmData, url: string): ResolveResponse {
  const items: MediaItem[] = [];
  const images = Array.isArray(data.images) && data.images.length ? data.images : null;

  if (images) {
    images.forEach((src, i) => {
      items.push({ id: `photo-${i + 1}`, kind: 'photo', label: `Foto ${i + 1}`, ext: fileExt(src, 'jpg'), url: src, thumb: src });
    });
  } else {
    if (data.hdplay) {
      items.push({
        id: 'video-hd',
        kind: 'video',
        label: 'Video HD',
        quality: 'HD',
        ext: fileExt(data.hdplay, 'mp4'),
        size: data.hd_size || undefined,
        url: data.hdplay,
        thumb: data.origin_cover || data.cover,
      });
    }
    if (data.play) {
      items.push({
        id: 'video-sd',
        kind: 'video',
        label: data.hdplay ? 'Video standar' : 'Video',
        quality: data.hdplay ? 'SD' : 'HD',
        ext: fileExt(data.play, 'mp4'),
        size: data.size || undefined,
        url: data.play,
        thumb: data.origin_cover || data.cover,
      });
    }
  }

  const audio = data.music || data.music_info?.play;
  if (audio) {
    items.push({
      id: 'audio-1',
      kind: 'audio',
      label: data.music_info?.title ? `Audio — ${data.music_info.title}` : 'Audio (MP3)',
      ext: 'mp3',
      url: audio,
    });
  }

  if (!items.length) {
    return { ok: false, code: 'no_media', message: 'Tidak ada berkas yang bisa diunduh dari tautan ini.' };
  }

  return {
    ok: true,
    platform: 'tiktok',
    source: 'tikwm-direct',
    title: (data.title || 'Video TikTok').trim(),
    author: data.author?.nickname || data.author?.unique_id,
    authorAvatar: data.author?.avatar,
    thumbnail: data.origin_cover || data.cover || images?.[0],
    duration: data.duration,
    url,
    items,
  };
}

/** Panggil backend /api/resolve (Vercel). Kalau tidak tersedia (hosting statis),
 *  TikTok diambil langsung dari sumber publiknya. */
export async function resolveMedia(rawUrl: string): Promise<ResolveResponse> {
  const url = normalizeUrl(rawUrl);
  if (!url) {
    return { ok: false, code: 'invalid_url', message: 'Tautan tidak valid. Periksa kembali tautannya.' };
  }

  const platform = detectPlatform(url);

  try {
    const res = await fetch(`${API_BASE}/api/resolve`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ url }),
    });

    if (res.status === 404 || res.status === 405) {
      throw new Error('api_unavailable');
    }

    const contentType = res.headers.get('content-type') || '';
    if (!contentType.includes('json')) {
      throw new Error('api_unavailable');
    }

    const json: unknown = await res.json();
    if (json && typeof json === 'object' && 'ok' in json && typeof json.ok === 'boolean') {
      if (json.ok === false && 'message' in json && typeof json.message === 'string') {
        return { ok: false, code: 'upstream', message: json.message };
      }
      if (json.ok && 'items' in json && Array.isArray(json.items)) {
        return json as ResolveResponse;
      }
    }
    throw new Error('bad_response');
  } catch (err) {
    const apiMissing = err instanceof Error && err.message === 'api_unavailable';
    if (apiMissing && platform.id === 'tiktok') {
      return resolveTikTokDirect(url);
    }
    if (err instanceof Error && err.message === 'bad_response') {
      return { ok: false, code: 'bad_response', message: 'Layanan mengembalikan data yang tidak dikenali. Coba lagi.' };
    }
    if (apiMissing) {
      return {
        ok: false,
        code: 'api_unavailable',
        message: 'Backend /api belum aktif di hosting ini. Deploy ke Vercel dengan Environment Variables agar semua platform jalan.',
      };
    }
    return { ok: false, code: 'network', message: 'Gagal terhubung ke layanan. Periksa internet lalu coba lagi.' };
  }
}

async function resolveTikTokDirect(url: string): Promise<ResolveResponse> {
  try {
    const endpoint = `${TIKWM_BASE}/api/?url=${encodeURIComponent(url)}&hd=1`;
    const res = await fetch(endpoint, { headers: { Accept: 'application/json' } });
    const json = (await res.json()) as { code?: number; data?: TikwmData };
    if (json.code !== 0 || !json.data) {
      return { ok: false, code: 'tiktok_failed', message: 'Tautan TikTok tidak bisa diproses. Pastikan kontennya publik.' };
    }
    return mapTikwm(json.data, url);
  } catch {
    return { ok: false, code: 'network', message: 'Gagal menghubungi layanan TikTok. Coba lagi sebentar.' };
  }
}
