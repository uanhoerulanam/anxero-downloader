// Meneruskan file media sebagai unduhan, supaya tombol Unduh langsung menyimpan.
export const config = { runtime: 'edge' };

// Hanya server media ini yang boleh diteruskan.
const HOSTS = [
  'cdninstagram.com', 'fbcdn.net', 'oginstagram.com', 'fzthreads.com', 'pinimg.com',
  'tikwm.com', 'tiktokcdn.com', 'tiktokcdn-us.com', 'tiktokv.com', 'tiktok.com',
  'muscdn.com', 'ibyteimg.com', 'twimg.com', 'sndcdn.com', 'vimeocdn.com',
];

function allowed(u: URL) {
  return u.protocol === 'https:' && HOSTS.some((h) => u.hostname === h || u.hostname.endsWith(`.${h}`));
}

export default async function handler(req: Request): Promise<Response> {
  const q = new URL(req.url).searchParams;
  const range = req.headers.get('range');
  try {
    let target = new URL(q.get('url') || '');
    for (let hop = 0; hop < 5; hop++) {
      if (!allowed(target)) return new Response('Sumber file ini belum didukung.', { status: 403 });
      const res = await fetch(target, {
        redirect: 'manual',
        headers: { 'User-Agent': 'Mozilla/5.0', ...(range ? { Range: range } : {}) },
      });
      const next = res.headers.get('location');
      if (res.status >= 300 && res.status < 400 && next) {
        target = new URL(next, target);
        continue;
      }
      const type = res.headers.get('content-type') || '';
      if (!res.ok || !/^(video|audio|image|application\/octet-stream)/.test(type) || type.includes('svg')) {
        return new Response('File tidak bisa diambil. Tempel ulang tautannya.', { status: 502 });
      }
      const headers = new Headers({ 'Content-Type': type, 'X-Content-Type-Options': 'nosniff' });
      for (const h of ['content-length', 'content-range', 'accept-ranges']) {
        const v = res.headers.get(h);
        if (v) headers.set(h, v);
      }
      if (!q.has('lihat')) {
        const name = (q.get('name') || 'anxero').replace(/[^A-Za-z0-9 ._-]/g, '').slice(0, 80) || 'anxero';
        headers.set('Content-Disposition', `attachment; filename="${name}"`);
      }
      return new Response(res.body, { status: res.status, headers });
    }
  } catch {
    /* alamat tidak valid atau sumber tidak merespons */
  }
  return new Response('File tidak bisa diambil.', { status: 502 });
}
