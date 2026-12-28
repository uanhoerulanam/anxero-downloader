// Scraper YouTube lewat SaveTube (diringkas dari savetube.js).
import { Buffer } from 'node:buffer';
import { createDecipheriv } from 'node:crypto';
import type { MediaItem, ResolveResponse } from './types.js';

const KEY = Buffer.from('C5D58EF67A7584E4A29F6C35BBC4EB12', 'hex');
const HEADERS = {
  'content-type': 'application/json',
  accept: 'application/json, text/plain, */*',
  'accept-language': 'en-US,en;q=0.9',
  origin: 'https://save-tube.com',
  'sec-fetch-dest': 'empty',
  'sec-fetch-mode': 'cors',
  'sec-fetch-site': 'cross-site',
  referer: 'https://save-tube.com/',
  'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
};

interface Format { quality?: number | string; height?: number | string }
interface Info {
  id: string; key: string; title?: string; thumbnail?: string; duration?: number;
  video_formats?: Format[]; audio_formats?: Format[];
}

export function youtubeId(url: string): string | null {
  return url.match(/(?:[?&]v=|youtu\.be\/|\/(?:shorts|live|embed|v)\/)([\w-]{11})/)?.[1] ?? null;
}

async function request(url: string, body?: unknown) {
  const res = await fetch(url, {
    method: body ? 'POST' : 'GET',
    headers: HEADERS,
    body: body ? JSON.stringify(body) : undefined,
    signal: AbortSignal.timeout(12000),
  });
  const raw = await res.text();
  try {
    return JSON.parse(raw) as unknown;
  } catch {
    throw new Error(`HTTP ${res.status} bukan JSON dari ${new URL(url).host}: ${raw.slice(0, 100)}`);
  }
}

function decrypt(payload: string): Info {
  const buf = Buffer.from(payload.replace(/\s/g, ''), 'base64');
  const d = createDecipheriv('aes-128-cbc', KEY, buf.subarray(0, 16));
  const text = Buffer.concat([d.update(buf.subarray(16)), d.final()]).toString('utf8');
  return JSON.parse(text.slice(text.indexOf('{'), text.lastIndexOf('}') + 1)) as Info;
}

async function getInfo(id: string) {
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const { cdn } = (await request('https://media.savetube.vip/api/random-cdn')) as { cdn?: string };
      if (!cdn) continue;
      const json = (await request(`https://${cdn}/v2/info`, { url: `https://www.youtube.com/watch?v=${id}` })) as { status?: boolean; data?: string; message?: string };
      if (json.status && json.data) return { cdn, info: decrypt(json.data) };
      console.error('[savetube] ditolak:', cdn, json.message);
    } catch (err) {
      console.error('[savetube] percobaan gagal:', err);
    }
  }
  throw new Error('SaveTube tidak merespons');
}

const qualities = (list: Format[] = []) =>
  [...new Set(list.map((f) => Number(f.quality || f.height)).filter(Boolean))].sort((a, b) => b - a);

export async function resolveSaveTube(url: string): Promise<ResolveResponse | null> {
  const id = youtubeId(url);
  if (!id) return null;
  try {
    const { info } = await getInfo(id);
    const item = (kind: 'video' | 'audio', q: number): MediaItem => ({
      id: `${kind}-${q}`,
      kind,
      label: kind === 'video' ? `Video ${q}p` : `Audio ${q}kbps`,
      quality: kind === 'video' ? `${q}p` : `${q}kbps`,
      ext: kind === 'video' ? 'mp4' : 'mp3',
      url: `/api/youtube?id=${id}&type=${kind}&q=${q}`,
    });
    // 720p (atau yang terdekat di bawahnya) jadi tombol utama
    const video = qualities(info.video_formats);
    const main = video.find((q) => q <= 720) ?? video.at(-1);
    const ordered = main ? [main, ...video.filter((q) => q !== main)] : [];
    const items = [...ordered.map((q) => item('video', q)), ...qualities(info.audio_formats).map((q) => item('audio', q))];
    if (!items.length) return null;
    return {
      ok: true,
      platform: 'youtube',
      source: 'savetube',
      title: info.title || 'Video YouTube',
      thumbnail: info.thumbnail || `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
      duration: Number(info.duration) || undefined,
      url,
      items,
    };
  } catch (err) {
    console.error('[savetube] resolve gagal:', err);
    return null;
  }
}

export async function saveTubeLink(id: string, type: 'video' | 'audio', quality: number): Promise<string> {
  const { cdn, info } = await getInfo(id);
  const json = (await request(`https://${cdn}/download`, {
    id: info.id, key: info.key, downloadType: type, quality: String(quality),
  })) as { status?: boolean; data?: { downloadUrl?: string } };
  const link = json.data?.downloadUrl;
  if (!json.status || !link?.startsWith('https://')) throw new Error('Link tidak tersedia');
  return link;
}
