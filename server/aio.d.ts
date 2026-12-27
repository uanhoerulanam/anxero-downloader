export interface AioMedia { type: string; quality?: string; url: string; size?: number | null; name?: string; mimeType?: string | null }
export function aioDownload(url: string): Promise<{
  status: boolean; platform: string | null; message?: string;
  result?: { title?: string | null; author?: string | null; thumbnail?: string | null; duration?: number | null; medias: AioMedia[] };
}>;
