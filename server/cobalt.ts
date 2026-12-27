import type { MediaItem, ResolveResponse } from './types.js';

interface CobaltError {
  code?: string;
  context?: Record<string, unknown>;
}

interface CobaltResponse {
  status?: string;
  url?: string;
  filename?: string;
  audio?: string;
  audioFilename?: string;
  picker?: { type?: string; url?: string; thumb?: string }[];
  tunnel?: string[];
  output?: { filename?: string };
  error?: CobaltError;
}

const ERROR_TEXT: Record<string, string> = {
  'error.api.link.invalid': 'Tautan tidak dikenali atau tidak didukung.',
  'error.api.link.unsupported': 'Platform ini belum didukung layanan pengambil data.',
  'error.api.content.too_long': 'Konten terlalu panjang untuk diproses.',
  'error.api.content.video.unavailable': 'Konten tidak tersedia (privat, dihapus, atau dibatasi wilayah).',
  'error.api.fetch.rate_limit': 'Layanan sedang dibatasi. Tunggu sebentar lalu coba lagi.',
  'error.api.rate_limit': 'Terlalu banyak permintaan. Tunggu sebentar lalu coba lagi.',
  'error.api.auth.missing': 'Layanan butuh kunci API. Periksa pengaturan Environment Variables.',
  'error.api.auth.invalid': 'Kunci API tidak valid. Periksa Environment Variables.',
  'error.api.auth.jwt.missing': 'Layanan butuh sesi. Periksa pengaturan Environment Variables.',
  'error.api.unknown': 'Layanan gagal memproses tautan ini.',
};

function humanError(res: CobaltResponse): string {
  const code = res.error?.code || '';
  if (code && ERROR_TEXT[code]) return ERROR_TEXT[code];
  if (code.includes('auth')) return 'Layanan butuh kunci API yang valid. Periksa Environment Variables.';
  if (code.includes('rate_limit')) return 'Terlalu banyak permintaan. Tunggu sebentar lalu coba lagi.';
  return 'Layanan all-in-one gagal memproses tautan ini. Coba lagi beberapa saat.';
}

function qualityLabel(value: string): string {
  if (value === 'max') return 'Kualitas terbaik';
  return `${value}p`;
}

async function callCobalt(body: Record<string, unknown>): Promise<CobaltResponse | null> {
  const base = process.env.COBALT_API_URL;
  if (!base) return null;
  const headers: Record<string, string> = {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  };
  if (process.env.COBALT_API_KEY) {
    const scheme = process.env.COBALT_AUTH_SCHEME || 'Api-Key';
    headers.Authorization = `${scheme} ${process.env.COBALT_API_KEY}`;
  }
  try {
    const res = await fetch(base, {
      method: 'POST',
      headers,
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(25000),
    });
    return (await res.json()) as CobaltResponse;
  } catch {
    return null;
  }
}

interface VideoMeta {
  title?: string;
  author?: string;
  thumbnail?: string;
}

async function fetchYouTubeMeta(url: string): Promise<VideoMeta> {
  try {
    const res = await fetch(
      `https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(url)}`,
      { signal: AbortSignal.timeout(8000), headers: { Accept: 'application/json' } }
    );
    if (!res.ok) return {};
    const j = (await res.json()) as { title?: string; author_name?: string; thumbnail_url?: string };
    return { title: j.title, author: j.author_name, thumbnail: j.thumbnail_url };
  } catch {
    return {};
  }
}

export async function resolveWithCobalt(url: string, platform: string): Promise<ResolveResponse> {
  if (!process.env.COBALT_API_URL) {
    return {
      ok: false,
      code: 'allinone_not_configured',
      message:
        'Layanan all-in-one belum dikonfigurasi. Isi COBALT_API_URL (dan COBALT_API_KEY bila perlu) di Environment Variables.',
    };
  }

  const videoQualities =
    platform === 'youtube'
      ? (process.env.COBALT_QUALITIES || '1080,720,480').split(',').map((q) => q.trim()).filter(Boolean)
      : ['max'];

  const [videoResults, audioResult, meta] = await Promise.all([
    Promise.all(videoQualities.map((q) => callCobalt({ url, videoQuality: q, downloadMode: 'auto' }))),
    callCobalt({ url, downloadMode: 'audio', audioFormat: 'mp3', audioBitrate: '128' }),
    platform === 'youtube' ? fetchYouTubeMeta(url) : Promise.resolve<VideoMeta>({}),
  ]);

  const items: MediaItem[] = [];
  let pickerAudio: MediaItem | null = null;
  let thumbnail: string | undefined = meta.thumbnail;

  videoResults.forEach((res, idx) => {
    if (!res) return;
    const q = videoQualities[idx];

    if (res.status === 'picker' && res.picker?.length) {
      res.picker.forEach((p, i) => {
        if (!p.url) return;
        const isPhoto = p.type === 'photo' || p.type === 'gif';
        items.push({
          id: `${isPhoto ? 'photo' : 'video'}-${i + 1}`,
          kind: isPhoto ? 'photo' : 'video',
          label: isPhoto ? `Foto ${i + 1}` : `Video ${i + 1}`,
          quality: isPhoto ? undefined : qualityLabel(q),
          ext: isPhoto ? 'jpg' : 'mp4',
          url: p.url,
          thumb: p.thumb || thumbnail,
        });
      });
      if (!thumbnail && res.picker[0].thumb) thumbnail = res.picker[0].thumb;
      if (res.audio) {
        pickerAudio = {
          id: 'audio-1',
          kind: 'audio',
          label: 'Audio (MP3)',
          ext: 'mp3',
          url: res.audio,
        };
      }
      return;
    }

    const directUrl = res.url || res.tunnel?.[0];
    if ((res.status === 'tunnel' || res.status === 'redirect' || res.status === 'local-processing') && directUrl) {
      items.push({
        id: `video-${q}`,
        kind: 'video',
        label: `Video ${qualityLabel(q)}`,
        quality: qualityLabel(q),
        ext: 'mp4',
        url: directUrl,
        thumb: thumbnail,
      });
    }
  });

  if (audioResult?.url) {
    items.push({
      id: 'audio-1',
      kind: 'audio',
      label: 'Audio (MP3)',
      ext: 'mp3',
      url: audioResult.url,
    });
  } else if (pickerAudio) {
    items.push(pickerAudio);
  }

  if (items.length === 0) {
    const firstError = videoResults.find((r) => r && r.status === 'error') || audioResult;
    return {
      ok: false,
      code: 'allinone_failed',
      message: firstError ? humanError(firstError) : 'Layanan all-in-one tidak mengembalikan berkas.',
    };
  }

  // Buang duplikat URL (misal 1080 & max menghasilkan tautan sama)
  const seen = new Set<string>();
  const unique = items.filter((it) => {
    if (seen.has(it.url)) return false;
    seen.add(it.url);
    return true;
  });

  return {
    ok: true,
    platform,
    source: 'allinone',
    title: meta.title || 'Media siap diunduh',
    author: meta.author,
    thumbnail,
    url,
    items: unique,
  };
}
