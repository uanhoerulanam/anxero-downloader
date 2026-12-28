
/**
 *  ANXERO Downloader — SATU FILE PENGATURAN
 *  Ubah nama, teks, logo, dan warna cukup di file ini.
 */

export const site = {
  name: 'ANXERO',
  nameSuffix: 'Downloader',
  tagline: 'Unduh video, audio, dan foto dari media sosial',
  description: 'ANXERO Downloader: unduh video dan foto publik dari TikTok, Instagram, Pinterest, dan Facebook.',
  logo: '/logo.png', // ganti file di public/logo.png
  url: 'https://anxero.my.id',
  themeColor: '#080d18',
  lang: 'id',

  colors: {
    bg: '#080d16',
    panel: '#111a27',
    panel2: '#152235',
    line: '#29394d',
    text: '#f5f8ff',
    muted: '#a5b4c9',
    blue: '#2878ed',
    cyan: '#42c8ee',
    violet: '#8b75ff',
    green: '#31d6a2',
  },

  links: {
    site: 'https://anxero.my.id',
    catalog: 'https://anxero.my.id',
  },

  texts: {
    nav: { how: 'Cara pakai', platforms: 'Platform', faq: 'Catatan' },
    badge: 'Gratis · Konten publik',

    heroKicker: 'Downloader media sosial',
    heroTitleLine1: 'Unduh media',
    heroTitleAccent: 'sosial',
    heroSub: 'Video, audio, dan foto dari TikTok, YouTube, Instagram, Facebook, dan lainnya. Tempel link, lalu tekan Unduh.',
    inputLabel: 'Tautan konten',
    placeholder: 'Tempel tautan di sini…',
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
    resultNote: 'Tautan unduhan berlaku sementara. Kalau tombol unduh tidak jalan, tempel ulang tautannya.',

    featuresTitle: 'Fitur',
    featuresSub: 'Tempel, tunggu, unduh.',
    features: [
      { icon: 'link', title: 'Satu kolom tempel', desc: 'Platform terbaca otomatis.' },
      { icon: 'layers', title: 'Video dan foto', desc: 'Hasil muncul dalam satu kartu.' },
      { icon: 'sliders', title: 'Pilihan kualitas', desc: 'Tersedia kalau sumbernya menyediakan.' },
      { icon: 'smartphone', title: 'Nyaman di HP', desc: 'Tombol besar dan teks terbaca.' },
    ],

    howTitle: 'Cara pakai',
    howSteps: [
      { title: 'Salin tautan', desc: 'Di aplikasinya, tekan Bagikan lalu Salin tautan.' },
      { title: 'Tempel di sini', desc: 'Kembali ke sini, tekan Tempel, lalu tekan Unduh.' },
      { title: 'Simpan file', desc: 'Tekan tombol unduh pada hasil. File masuk ke folder Unduhan di HP.' },
    ],

    platformsTitle: 'Platform yang didukung',
    platformsSub: 'Hanya konten publik yang bisa diproses.',
    platforms: ['TikTok', 'Instagram', 'Facebook', 'Pinterest'],

    faqTitle: 'Catatan penting',
    faq: [
      {
        q: 'Konten apa yang bisa diunduh?',
        a: 'Hanya konten publik. Konten yang dikunci, privat, atau butuh login tidak bisa diproses.',
      },
      {
        q: 'Apakah boleh mengunduh semua konten?',
        a: 'Hormati hak pemilik konten. Gunakan untuk keperluan pribadi atau yang sudah diizinkan, dan cantumkan sumber bila membagikannya.',
      },
      {
        q: 'Kenapa ada tautan yang gagal?',
        a: 'Bisa karena kontennya dihapus, privat, dibatasi wilayah, atau platformnya memblokir. Coba lagi beberapa saat.',
      },
      {
        q: 'Apakah berkas disimpan di server?',
        a: 'Tidak. Berkas diunduh langsung dari sumbernya ke perangkat kamu.',
      },
    ],

    footerNote:
      'ANXERO Downloader bukan produk resmi platform mana pun. Semua merek adalah milik pemiliknya masing-masing.',
    footerMade: 'Bagian dari katalog ANXERO',
  },
} as const;

export type SiteConfig = typeof site;
