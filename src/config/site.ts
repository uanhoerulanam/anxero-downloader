
/**
 *  ANXERO Downloader — SATU FILE PENGATURAN
 *  Ubah nama, teks, logo, dan warna cukup di file ini.
 */

export const site = {
  name: 'ANXERO',
  nameSuffix: 'Downloader',

  tagline: 'Unduh video dan foto dari berbagai platform sosial',

  description:
    'ANXERO Downloader adalah layanan pengunduhan media sosial untuk menyimpan video, audio, dan foto publik dari berbagai platform.',

  logo: '/logo.png',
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
    nav: {
      how: 'Cara pakai',
      platforms: 'Platform',
      faq: 'Catatan',
    },

    badge: 'Gratis · Mudah digunakan',

    heroKicker: 'ANXERO DOWNLOADER',
    heroTitleLine1: 'Pengunduh media',
    heroTitleAccent: 'sosial',

    heroSub:
      'Simpan video, audio, dan foto publik dari berbagai platform media sosial. Cukup tempel tautan untuk melihat pilihan unduhan yang tersedia.',

    inputLabel: 'Tautan konten',
    placeholder: 'Tempel tautan video atau foto di sini...',
    paste: 'Tempel',
    clear: 'Hapus',
    submit: 'Unduh',
    submitting: 'Memproses...',

    detecting: 'Platform terdeteksi:',
    detectingHint: 'Tempel tautan untuk mendeteksi platform',
    unsupportedHint: 'Platform belum dikenali. Periksa kembali tautan yang dimasukkan.',

    examples: 'Coba contoh:',

    errorTitle: 'Tidak dapat memproses tautan',
    retry: 'Coba lagi',

    resultTitle: 'Hasil unduhan',
    resultOpen: 'Buka',
    download: 'Unduh',

    videoGroup: 'Video',
    audioGroup: 'Audio',
    photoGroup: 'Foto',

    quality: 'Kualitas',
    size: 'Ukuran',
    duration: 'Durasi',
    by: 'Oleh',

    noItems: 'Tidak ada media yang tersedia untuk diunduh dari tautan ini.',

    loadingSteps: [
      'Memeriksa tautan...',
      'Mengidentifikasi platform...',
      'Mengambil informasi media...',
    ],

    resultNote:
      'Tautan unduhan memiliki masa berlaku terbatas. Jika unduhan gagal, coba proses kembali tautan tersebut.',

    featuresTitle: 'Fitur unggulan',
    featuresSub: 'Semua kebutuhan unduhan media dalam satu tempat.',

    features: [
      {
        icon: 'link',
        title: 'Deteksi otomatis',
        desc: 'Platform dikenali secara otomatis melalui tautan yang dimasukkan.',
      },
      {
        icon: 'layers',
        title: 'Beragam format media',
        desc: 'Akses pilihan unduhan video, audio, dan foto sesuai ketersediaan sumber.',
      },
      {
        icon: 'sliders',
        title: 'Pilihan kualitas',
        desc: 'Pilih kualitas media apabila tersedia dari sumber.',
      },
      {
        icon: 'smartphone',
        title: 'Responsif di semua perangkat',
        desc: 'Tampilan dirancang agar nyaman digunakan melalui HP maupun desktop.',
      },
    ],

    howTitle: 'Cara menggunakan',

    howSteps: [
      {
        title: 'Salin tautan media',
        desc: 'Buka konten yang ingin diunduh, kemudian pilih Bagikan dan Salin tautan.',
      },
      {
        title: 'Masukkan tautan',
        desc: 'Tempel tautan pada kolom yang tersedia, lalu tekan tombol Unduh.',
      },
      {
        title: 'Pilih dan unduh',
        desc: 'Pilih media atau kualitas yang tersedia, kemudian simpan ke perangkat.',
      },
    ],

    platformsTitle: 'Platform yang didukung',
    platformsSub:
      'Mendukung pengunduhan konten publik dari platform berikut.',

    platforms: [
      'TikTok',
      'Instagram',
      'Facebook',
      'Pinterest',
    ],

    faqTitle: 'Informasi dan ketentuan',

    faq: [
      {
        q: 'Konten apa saja yang dapat diunduh?',
        a: 'ANXERO Downloader memproses konten publik yang didukung oleh layanan. Konten privat, terkunci, atau yang memerlukan autentikasi khusus mungkin tidak dapat diproses.',
      },
      {
        q: 'Apakah semua konten dapat diunduh?',
        a: 'Tidak selalu. Ketersediaan unduhan bergantung pada platform, jenis konten, dan aksesibilitas sumber.',
      },
      {
        q: 'Mengapa tautan tidak dapat diproses?',
        a: 'Tautan mungkin tidak valid, konten telah dihapus, bersifat privat, dibatasi oleh platform, atau layanan sumber sedang mengalami gangguan.',
      },
      {
        q: 'Apakah berkas disimpan di server ANXERO?',
        a: 'ANXERO Downloader tidak menyediakan penyimpanan permanen untuk berkas unduhan. Proses pengunduhan bergantung pada layanan sumber yang digunakan.',
      },
      {
        q: 'Apakah layanan ini gratis?',
        a: 'ANXERO Downloader dapat digunakan secara gratis. Ketersediaan fitur mengikuti dukungan layanan dan platform terkait.',
      },
    ],

    footerNote:
      'ANXERO Downloader merupakan layanan independen dan tidak berafiliasi dengan TikTok, Instagram, Facebook, Pinterest, atau platform lainnya. Seluruh merek dagang merupakan hak milik masing-masing pemiliknya.',

    footerMade: 'Bagian dari ekosistem ANXERO',
  },
} as const;

export type SiteConfig = typeof site;
