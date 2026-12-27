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
