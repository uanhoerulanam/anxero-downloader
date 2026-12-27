/**
 * ============================================================
 *  ANXERO Downloader — SATU FILE PENGATURAN
 *  Ubah nama, teks, logo, dan warna cukup di file ini.
 * ============================================================
 */

export const site = {
  /* ---------- Identitas ---------- */
  name: 'ANXERO',
  nameSuffix: 'Downloader',
  tagline: 'Unduh video, audio & foto dari semua platform',
  description:
    'ANXERO Downloader — unduh video, audio, dan foto dari TikTok, Instagram, YouTube, Facebook, X, Threads, Pinterest, dan platform lain. Satu kolom, cepat, ramah HP.',
  logo: '/logo.png', // ganti file di public/logo.png
  url: 'https://anxero.my.id',
  themeColor: '#080d18',
  lang: 'id',

  /* ---------- Warna (dipakai otomatis oleh seluruh tampilan) ---------- */
  colors: {
    bg: '#080d18',
    panel: '#101a2a',
    panel2: '#142238',
    line: '#263a55',
    text: '#f5f8ff',
    muted: '#a5b4c9',
    blue: '#287cff',
    cyan: '#37d5f5',
    violet: '#8b75ff',
    green: '#31d6a2',
  },

  /* ---------- Tautan ---------- */
  links: {
    site: 'https://anxero.my.id',
    catalog: 'https://anxero.my.id',
  },

  /* ---------- Teks tampilan ---------- */
  texts: {
    nav: { how: 'Cara pakai', platforms: 'Platform', faq: 'Catatan' },
    badge: 'Gratis · Konten publik',

    heroKicker: 'Downloader serba platform',
    heroTitleLine1: 'Satu kolom,',
    heroTitleAccent: 'semua platform.',
    heroSub:
      'Tempel tautan dari TikTok, Instagram, YouTube, Facebook, X, Threads, Pinterest, dan platform lain. Platform dideteksi otomatis, lalu kamu tinggal pilih kualitas unduhan.',
    inputLabel: 'Tautan konten',
    placeholder: 'Tempel tautan video, audio, atau foto di sini…',
    paste: 'Tempel',
    clear: 'Hapus',
    submit: 'Unduh',
    submitting: 'Memproses…',
    detecting: 'Platform terdeteksi:',
    detectingHint: 'Tempel tautan untuk mendeteksi platform',
    unsupportedHint: 'Platform belum dikenali. Coba tautan lain.',
    examples: 'Coba contoh:',
    errorTitle: 'Gagal memproses tautan',
    retry: 'Coba lagi',
    resultTitle: 'Siap diunduh',
    resultOpen: 'Buka',
    download: 'Unduh',
    videoGroup: 'Video',
    audioGroup: 'Audio',
    photoGroup: 'Foto',
    quality: 'Kualitas',
    size: 'Ukuran',
    duration: 'Durasi',
    by: 'Oleh',
    noItems: 'Tidak ada berkas yang bisa diunduh dari tautan ini.',
    loadingSteps: ['Memeriksa tautan…', 'Mendeteksi platform…', 'Mengambil data media…'],
    resultNote:
      'Tautan unduhan berlaku sementara. Kalau tombol unduh tidak jalan, tempel ulang tautannya.',

    featuresTitle: 'Kenapa ANXERO Downloader',
    featuresSub: 'Alurnya dibikin sesimpel mungkin: tempel, tunggu, unduh.',
    features: [
      {
        icon: 'link',
        title: 'Satu kolom tempel',
        desc: 'Tidak ada menu bertingkat. Tempel tautan, platform langsung terbaca otomatis.',
      },
      {
        icon: 'layers',
        title: 'Semua jenis media',
        desc: 'Video, audio, sampai foto atau slideshow — semuanya muncul dalam satu kartu hasil.',
      },
      {
        icon: 'sliders',
        title: 'Pilihan kualitas',
        desc: 'Pilih resolusi video atau bitrate audio yang paling pas dengan kuota dan HP kamu.',
      },
      {
        icon: 'smartphone',
        title: 'Nyaman di HP',
        desc: 'Tombol besar, teks terbaca, dan tidak ada scroll ke samping di layar kecil.',
      },
    ],

    howTitle: 'Cara pakai',
    howSteps: [
      {
        title: 'Tempel tautan',
        desc: 'Salin tautan dari aplikasi atau browser, lalu tempel di kolom utama.',
      },
      {
        title: 'Cek hasilnya',
        desc: 'ANXERO menampilkan thumbnail, judul, nama pembuat, dan pilihan kualitas.',
      },
      {
        title: 'Pilih & unduh',
        desc: 'Ketuk salah satu tombol unduh. Berkas langsung tersimpan di perangkat kamu.',
      },
    ],

    platformsTitle: 'Platform yang didukung',
    platformsSub:
      'Deteksi otomatis untuk platform populer. Platform lain mengikuti dukungan layanan API yang dipakai.',
    platforms: [
      'TikTok',
      'Instagram',
      'YouTube',
      'Facebook',
      'X',
      'Threads',
      'Pinterest',
      'Reddit',
      'Snapchat',
      'Vimeo',
      'SoundCloud',
      'Twitch',
    ],

    faqTitle: 'Catatan penting',
    faq: [
      {
        q: 'Konten apa yang bisa diunduh?',
        a: 'Hanya konten publik. Konten yang dikunci, privat, atau butuh login tidak bisa diproses.',
      },
      {
        q: 'Apakah boleh mengunduh semua konten?',
        a: 'Hormati hak pemilik konten. Gunakan hasil unduhan untuk keperluan pribadi atau yang sudah diizinkan pemiliknya, dan cantumkan sumber bila membagikannya kembali.',
      },
      {
        q: 'Kenapa ada tautan yang gagal?',
        a: 'Bisa karena kontennya dihapus, privat, dibatasi wilayah, atau sedang di luar dukungan layanan pengambil data. Coba tautan lain atau ulangi beberapa saat lagi.',
      },
      {
        q: 'Apakah berkas disimpan di server?',
        a: 'Tidak. ANXERO hanya mengambil tautan media; berkas diunduh langsung dari sumbernya ke perangkat kamu.',
      },
    ],

    footerNote:
      'ANXERO Downloader bukan produk resmi platform mana pun. Semua merek adalah milik pemiliknya masing-masing. Gunakan secara bertanggung jawab dan hormati hak cipta pemilik konten.',
    footerMade: 'Bagian dari katalog ANXERO',
  },
} as const;

export type SiteConfig = typeof site;
