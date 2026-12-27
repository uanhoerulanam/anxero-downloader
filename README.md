# ANXERO Downloader

Downloader serba platform: satu kolom tempel tautan, platform terdeteksi otomatis, hasil tampil dengan thumbnail, judul, nama pembuat, dan pilihan kualitas (video / audio / foto).

- Nama, teks, logo, dan warna: semua diatur dari **satu file** → `src/config/site.ts`
- Backend: `/api/resolve` (serverless function)
- TikTok → TikWM · Platform lain → API all-in-one (dokumentasi cobalt)
- API key disimpan di Environment Variables, bukan di kode

## Struktur folder

```
anxero-downloader/
├─ api/
│  └─ resolve.ts            Endpoint POST /api/resolve (deteksi platform + normalize hasil)
├─ server/
│  ├─ types.ts              Tipe data + deteksi platform
│  ├─ tiktok.ts             Pengambil data TikTok (TikWM)
│  └─ cobalt.ts             Pengambil data platform lain (API all-in-one)
├─ src/
│  ├─ config/site.ts        ★ SATU FILE PENGATURAN (nama, teks, logo, warna)
│  ├─ lib/
│  │  ├─ platforms.ts       Daftar platform + deteksi dari URL
│  │  ├─ client.ts          Panggilan ke /api/resolve (+ fallback TikTok)
│  │  ├─ format.ts          Format ukuran & durasi
│  │  └─ types.ts           Tipe data frontend
│  ├─ components/
│  │  ├─ Header.tsx
│  │  ├─ HeroDownloader.tsx Kolom tempel + status loading/error + hasil
│  │  ├─ ResultCard.tsx     Thumbnail, judul, kualitas, tombol unduh
│  │  ├─ FeatureGrid.tsx
│  │  ├─ HowTo.tsx
│  │  ├─ PlatformStrip.tsx
│  │  ├─ FaqSection.tsx
│  │  └─ SiteFooter.tsx
│  ├─ App.tsx
│  ├─ main.tsx
│  └─ index.css             Design system (variabel warna, ukuran, komponen)
├─ public/
│  └─ logo.png              Logo (ganti dari sini)
├─ index.html
├─ package.json
├─ vercel.json
├─ tailwind.config.js
├─ vite.config.ts
├─ .env.example
└─ README.md
```

## Cara ganti nama, teks, logo, warna

Semua di `src/config/site.ts`:

- `name` / `nameSuffix` → nama aplikasi
- `texts.*` → semua tulisan di halaman (judul, tombol, pesan error, cara pakai, FAQ)
- `logo` → ganti file `public/logo.png` (boleh juga ganti path-nya di sini)
- `colors.*` → palet warna; otomatis dipakai seluruh halaman

Setelah diubah, jalankan `npm run build` (atau biarkan Vercel yang build).

## Environment Variables (di Vercel)

Buka **Project → Settings → Environment Variables**, lalu isi:

| Nama | Isi | Wajib? |
|---|---|---|
| `TIKWM_API_BASE` | `https://www.tikwm.com` | tidak (ada default) |
| `TIKWM_API_KEY` | kunci TikWM kalau punyamu pakai kunci | tidak |
| `COBALT_API_URL` | alamat API all-in-one milikmu | ya, untuk platform selain TikTok |
| `COBALT_API_KEY` | kunci API all-in-one | sesuai perlu |
| `COBALT_AUTH_SCHEME` | `Api-Key` (default) atau `Bearer` | tidak |
| `COBALT_QUALITIES` | `1080,720,480` (khusus YouTube) | tidak |

Catatan: `COBALT_*` mengikuti dokumentasi API cobalt (POST JSON). Kalau kamu pakai penyedia all-in-one lain, kirim dokumentasinya — adapter-nya cukup diganti di `server/cobalt.ts`, bagian yang lain tidak berubah.

## Deploy ke Vercel (langkah singkat)

**Cara A — lewat GitHub (paling gampang):**

1. Buat repository baru di GitHub, upload semua file folder ini (tanpa `node_modules` dan `dist`).
2. Buka vercel.com → **Add New → Project** → pilih repository tadi.
3. Framework otomatis terdeteksi **Vite** (biarkan default). Build Command `npm run build`, Output Directory `dist`.
4. Buka **Environment Variables**, isi variabel di tabel atas (minimal `COBALT_API_URL` kalau mau platform selain TikTok jalan).
5. Klik **Deploy**, tunggu 1–2 menit.
6. Selesai — domain `xxx.vercel.app` aktif. Mau pakai domain sendiri? Buka **Settings → Domains**.

**Cara B — dari komputer sendiri (Vercel CLI):**

```bash
npm install
npm install -g vercel
vercel login
vercel            # deploy preview
vercel --prod     # deploy production
vercel env add COBALT_API_URL   # lalu isi nilainya
```

Setiap kali mengubah Environment Variables, lakukan **Redeploy** supaya nilainya terbaca.

## Jalan di komputer sendiri

```bash
npm install
npm run dev      # buka http://localhost:5173
```

Untuk mencoba endpoint `/api/resolve` di lokal, pakai `vercel dev` (butuh Vercel CLI).

## Batasan yang perlu diketahui

- Hanya konten publik. Konten privat/terkunci tidak bisa diproses.
- Thumbnail, judul, dan nama pembuat diambil dari sumbernya bila tersedia; untuk sebagian platform hanya tautan unduhan yang tersedia.
- Tautan unduhan dari sumber bersifat sementara — kalau gagal, tempel ulang tautannya.
- Hormati hak pemilik konten: gunakan untuk keperluan pribadi atau yang sudah diizinkan, dan cantumkan sumber bila membagikan ulang.
