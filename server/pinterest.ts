import type { ResolveResponse } from './types.js';

// Ambil data satu pin dari endpoint widget publik Pinterest (dipakai tombol embed).
// Mengembalikan null kalau gagal, supaya pemanggil memakai cara lama.

/* eslint-disable @typescript-eslint/no-explicit-any */
function collectVideos(node: any, out: string[] = []): string[] {
  if (!node || typeof node !== 'object') return out;
  if (node.video_list) {
    for (const v of Object.values<any>(node.video_list)) if (typeof v?.url === 'string') out.push(v.url);
  }
  for (const child of Object.values(node)) collectVideos(child, out);
  return out;
}

async function exists(url: string): Promise<boolean> {
  try {
    const res = await fetch(url, { method: 'HEAD', signal: AbortSignal.timeout(6000) });
    return res.ok;
  } catch {
    return false;
  }
}

export async function resolvePin(pageUrl: string, input: string): Promise<ResolveResponse | null> {
  const id = pageUrl.match(/\/pin\/(?:[^/]*--)?(\d+)/)?.[1];
  if (!id) return null;
  let pin: any;
  try {
    const res = await fetch(`https://widgets.pinterest.com/v3/pidgets/pins/info/?pin_ids=${id}`, {
      signal: AbortSignal.timeout(10000),
    });
    pin = ((await res.json()) as any)?.data?.[0];
  } catch {
    return null;
  }
  if (!pin || pin.error) return null;

  const images = Object.values<any>(pin.images || {}).sort((a, b) => (b.width || 0) - (a.width || 0));
  const image: string | undefined = images[0]?.url;
  const videos = collectVideos(pin);
  let video = videos.find((u) => /\.mp4/.test(u));
  if (!video) {
    // Kalau hanya ada versi streaming (.m3u8), coba cari file MP4 pasangannya
    const hls = videos.find((u) => /\/hls\/.+\.m3u8/.test(u));
    const guess = hls?.replace('/hls/', '/720p/').replace('.m3u8', '.mp4');
    if (guess && (await exists(guess))) video = guess;
    else if (hls) {
      return { ok: false, code: 'hls_only', message: 'Video pin ini hanya tersedia versi streaming, belum bisa diunduh.' };
    }
  }
  // Tidak ada video di data widget: biarkan cara lama mengecek halamannya
  if (!video) return null;

  return {
    ok: true,
    platform: 'pinterest',
    source: 'pinterest-widget',
    title: pin.title || pin.description?.trim() || 'Video Pinterest',
    thumbnail: image,
    url: input,
    items: [{ id: 'video-1', kind: 'video', label: 'Video', ext: 'mp4', url: video, thumb: image }],
  };
}
