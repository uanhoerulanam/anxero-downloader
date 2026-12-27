export interface PlatformInfo {
  id: string;
  label: string;
  color: string;
  hosts: string[];
  kind: 'tiktok' | 'allinone';
}

export const PLATFORMS: PlatformInfo[] = [
  { id: 'tiktok', label: 'TikTok', color: '#37d5f5', hosts: ['tiktok.com', 'vm.tiktok.com', 'vt.tiktok.com', 'm.tiktok.com'], kind: 'tiktok' },
  { id: 'instagram', label: 'Instagram', color: '#8b75ff', hosts: ['instagram.com', 'instagr.am', 'ddinstagram.com'], kind: 'allinone' },
  { id: 'youtube', label: 'YouTube', color: '#ff5b5b', hosts: ['youtube.com', 'youtu.be', 'music.youtube.com', 'm.youtube.com'], kind: 'allinone' },
  { id: 'facebook', label: 'Facebook', color: '#287cff', hosts: ['facebook.com', 'fb.watch', 'fb.com', 'm.facebook.com'], kind: 'allinone' },
  { id: 'x', label: 'X', color: '#f5f8ff', hosts: ['x.com', 'twitter.com', 't.co', 'mobile.twitter.com'], kind: 'allinone' },
  { id: 'threads', label: 'Threads', color: '#f5f8ff', hosts: ['threads.net', 'threads.com'], kind: 'allinone' },
  { id: 'pinterest', label: 'Pinterest', color: '#ff4d6d', hosts: ['pinterest.com', 'pin.it', 'id.pinterest.com'], kind: 'allinone' },
  { id: 'reddit', label: 'Reddit', color: '#ff7a45', hosts: ['reddit.com', 'redd.it', 'v.redd.it'], kind: 'allinone' },
  { id: 'snapchat', label: 'Snapchat', color: '#ffd43b', hosts: ['snapchat.com'], kind: 'allinone' },
  { id: 'vimeo', label: 'Vimeo', color: '#31d6a2', hosts: ['vimeo.com'], kind: 'allinone' },
  { id: 'soundcloud', label: 'SoundCloud', color: '#ff8a3d', hosts: ['soundcloud.com', 'on.soundcloud.com'], kind: 'allinone' },
  { id: 'twitch', label: 'Twitch', color: '#a970ff', hosts: ['twitch.tv', 'clips.twitch.tv'], kind: 'allinone' },
  { id: 'tumblr', label: 'Tumblr', color: '#6b8cff', hosts: ['tumblr.com'], kind: 'allinone' },
  { id: 'bilibili', label: 'Bilibili', color: '#37d5f5', hosts: ['bilibili.com', 'b23.tv'], kind: 'allinone' },
];

const UNKNOWN = (): PlatformInfo => ({
  id: 'web',
  label: 'Link',
  color: '#a5b4c9',
  hosts: [],
  kind: 'allinone',
});

export function normalizeUrl(raw: string): string | null {
  const input = raw.trim();
  if (!input) return null;
  const withProto = /^https?:\/\//i.test(input) ? input : `https://${input}`;
  try {
    const u = new URL(withProto);
    // Bersihkan parameter pelacak media sosial yang umum
    const drop = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'igshid', 'igsh', 'feature', 'si'];
    drop.forEach((k) => u.searchParams.delete(k));
    if (!u.searchParams.toString()) u.search = '';
    return u.toString();
  } catch {
    return null;
  }
}

export function detectPlatform(rawUrl: string): PlatformInfo {
  const url = normalizeUrl(rawUrl);
  if (!url) return UNKNOWN();
  let host = '';
  try {
    host = new URL(url).hostname.toLowerCase();
  } catch {
    return UNKNOWN();
  }
  const hit = PLATFORMS.find((p) => p.hosts.some((h) => host === h || host.endsWith(`.${h}`) || host === `www.${h}`));
  return hit ? { ...hit } : UNKNOWN();
}

export function platformLabel(id: string): string {
  return PLATFORMS.find((p) => p.id === id)?.label ?? 'Link';
}

export function platformColor(id: string): string {
  return PLATFORMS.find((p) => p.id === id)?.color ?? '#a5b4c9';
}
