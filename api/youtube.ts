import { saveTubeLink } from '../server/savetube.js';

export const config = { maxDuration: 60 };

interface ApiRequest {
  query: Record<string, string | string[] | undefined>;
}

interface ApiResponse {
  setHeader(name: string, value: string): void;
  status(code: number): ApiResponse;
  send(body: string): void;
  end(): void;
}

export default async function handler(req: ApiRequest, res: ApiResponse) {
  const id = String(req.query.id || '');
  const type = req.query.type === 'audio' ? 'audio' : 'video';
  const q = Number(req.query.q);
  if (!/^[\w-]{11}$/.test(id) || !Number.isInteger(q) || q < 1 || q > 4320) {
    res.status(400).send('Permintaan tidak valid.');
    return;
  }
  try {
    res.setHeader('Location', await saveTubeLink(id, type, q));
    res.setHeader('Cache-Control', 'no-store');
    res.status(302).end();
  } catch {
    res.status(502).send('Link unduhan gagal diambil. Kembali lalu coba lagi.');
  }
}
