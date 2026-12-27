import { detectPlatform, normalizeUrl } from '../server/types.js';
import { resolveTikTok } from '../server/tiktok.js';
import { resolveWithCobalt } from '../server/cobalt.js';

interface ApiRequest {
  method?: string;
  body?: unknown;
}

interface ApiResponse {
  setHeader(name: string, value: string): void;
  status(code: number): ApiResponse;
  json(body: unknown): void;
  end(): void;
}

function readUrlFromBody(body: unknown): string {
  if (typeof body === 'string') {
    try {
      const parsed: unknown = JSON.parse(body);
      if (parsed && typeof parsed === 'object' && 'url' in parsed && typeof parsed.url === 'string') {
        return parsed.url;
      }
      return '';
    } catch {
      return '';
    }
  }
  if (body && typeof body === 'object' && 'url' in body && typeof body.url === 'string') {
    return body.url;
  }
  return '';
}

export default async function handler(req: ApiRequest, res: ApiResponse) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.status(204).end();
    return;
  }
  if (req.method !== 'POST') {
    res.status(405).json({ ok: false, code: 'method_not_allowed', message: 'Gunakan POST.' });
    return;
  }

  const url = normalizeUrl(readUrlFromBody(req.body));

  if (!url) {
    res.status(400).json({ ok: false, code: 'invalid_url', message: 'Tautan tidak valid. Periksa kembali tautannya.' });
    return;
  }

  const { id, kind } = detectPlatform(url);

  try {
    const result = kind === 'tiktok' ? await resolveTikTok(url) : await resolveWithCobalt(url, id);
    res.status(result.ok ? 200 : 422).json({ ...result, url });
  } catch {
    res.status(500).json({ ok: false, code: 'server_error', message: 'Terjadi kesalahan di server. Coba lagi.' });
  }
}
