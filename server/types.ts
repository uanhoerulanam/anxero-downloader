export type MediaKind = 'video' | 'audio' | 'photo';

export interface MediaItem {
  id: string;
  kind: MediaKind;
  label: string;
  quality?: string;
  ext?: string;
  size?: number;
  url: string;
  thumb?: string;
}

export interface ResolveResult {
  ok: true;
  platform: string;
  source: string;
  title: string;
  author?: string;
  authorAvatar?: string;
  thumbnail?: string;
  duration?: number;
  url: string;
  items: MediaItem[];
}

export interface ResolveError {
  ok: false;
  code: string;
  message: string;
}

export type ResolveResponse = ResolveResult | ResolveError;

/* ---------- Deteksi platform (salinan ringan, dipakai di server) ---------- */

const TIKTOK_HOSTS = ['tiktok.com', 'vm.tiktok.com', 'vt.tiktok.com', 'm.tiktok.com'];

const PLATFORM_HOSTS: Record<string, string[]> = {
  tiktok: TIKTOK_HOSTS,
  instagram: ['instagram.com', 'instagr.am', 'ddinstagram.com'],
  youtube: ['youtube.com', 'youtu.be', 'music.youtube.com', 'm.youtube.com'],
  facebook: ['facebook.com', 'fb.watch', 'fb.com', 'm.facebook.com'],
  x: ['x.com', 'twitter.com', 't.co', 'mobile.twitter.com'],
  threads: ['threads.net', 'threads.com'],
  pinterest: ['pinterest.com', 'pin.it', 'id.pinterest.com'],
  reddit: ['reddit.com', 'redd.it', 'v.redd.it'],
  snapchat: ['snapchat.com'],
  vimeo: ['vimeo.com'],
  soundcloud: ['soundcloud.com', 'on.soundcloud.com'],
  twitch: ['twitch.tv', 'clips.twitch.tv'],
  tumblr: ['tumblr.com'],
  bilibili: ['bilibili.com', 'b23.tv'],
};

export function normalizeUrl(raw: string): string | null {
  const input = (raw || '').trim();
  if (!input) return null;
  const withProto = /^https?:\/\//i.test(input) ? input : `https://${input}`;
  try {
    const u = new URL(withProto);
    const drop = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'igshid', 'igsh', 'feature', 'si'];
    drop.forEach((k) => u.searchParams.delete(k));
    if (!u.searchParams.toString()) u.search = '';
    return u.toString();
  } catch {
    return null;
  }
}

export function detectPlatform(url: string): { id: string; kind: 'tiktok' | 'allinone' } {
  let host = '';
  try {
    host = new URL(url).hostname.toLowerCase();
  } catch {
    return { id: 'web', kind: 'allinone' };
  }
  for (const [id, hosts] of Object.entries(PLATFORM_HOSTS)) {
    const matched = hosts.some((h) => host === h || host.endsWith(`.${h}`));
    if (matched) return { id, kind: id === 'tiktok' ? 'tiktok' : 'allinone' };
  }
  return { id: 'web', kind: 'allinone' };
}
