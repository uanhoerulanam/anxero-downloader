/**
 * AIO Downloader Scraper
 * Creator: Fatih Dev
 * Base: banyak
 * Code: https://codeku.fatihdev.bond/code/aio7x2
 * Saluran: https://whatsapp.com/channel/0029VbELLYQ5a23yXzHpFf0f
 * Note: Jangan klaim 100% hargai sikit
 */

const HEADERS = {
  'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
  'Accept-Language': 'en-US,en;q=0.9',
};

const PLATFORMS = [
  'tiktok', 'instagram', 'youtube', 'twitter', 'facebook', 'threads',
  'pinterest', 'capcut', 'spotify', 'soundcloud', 'deezer', 'applemusic',
  'bandcamp', 'mediafire', 'gdrive', 'streamable', 'vimeo', 'dailymotion',
  'twitch', 'bluesky', 'imgur', 'giphy', 'tenor', 'pixabay', 'pexels',
  'coub', 'okru', 'github', 'fdroid', 'archive',
];

function aioDetectPlatform(input) {
  const url = String(input || '').trim();
  if (/tiktok\.com\//i.test(url)) return 'tiktok';
  if (/youtube\.com\/|youtu\.be\//i.test(url)) return 'youtube';
  if (/(twitter\.com|x\.com)\/\w+\/status\/\d+/i.test(url)) return 'twitter';
  if (/facebook\.com\/|fb\.watch\//i.test(url)) return 'facebook';
  if (/pinterest\.[a-z.]+\/pin\//i.test(url)) return 'pinterest';
  if (/open\.spotify\.com\/(track|album|episode)\//i.test(url)) return 'spotify';
  if (/soundcloud\.com\/[^/]+\/[^/?#]+/i.test(url)) return 'soundcloud';
  if (/deezer\.com\/([a-z]{2}\/)?track\/\d+/i.test(url)) return 'deezer';
  if (/mediafire\.com\/file\//i.test(url)) return 'mediafire';
  if (/drive\.google\.com\/|docs\.google\.com\//i.test(url)) return 'gdrive';
  if (/streamable\.com\/[a-z0-9]+/i.test(url)) return 'streamable';
  if (/vimeo\.com\/\d+/i.test(url)) return 'vimeo';
  if (/dailymotion\.com\/video\/|dai\.ly\//i.test(url)) return 'dailymotion';
  if (/archive\.org\/(details|download)\//i.test(url)) return 'archive';
  if (/instagram\.com\/(p|reel|reels|tv)\//i.test(url)) return 'instagram';
  if (/capcut\.com\/(template-detail|t)\//i.test(url)) return 'capcut';
  if (/threads\.(com|net)\/@[\w.]+\/post\//i.test(url)) return 'threads';
  if (/imgur\.com\/(a|gallery)\//i.test(url) || /i\.imgur\.com\//i.test(url)) return 'imgur';
  if (/giphy\.com\/gifs\//i.test(url)) return 'giphy';
  if (/tenor\.com\/view\//i.test(url)) return 'tenor';
  if (/pixabay\.com\/(photos|videos|illustrations)\//i.test(url)) return 'pixabay';
  if (/pexels\.com\/(photo|video)\//i.test(url)) return 'pexels';
  if (/clips\.twitch\.tv\/|twitch\.tv\/[\w]+\/clip\//i.test(url)) return 'twitch';
  if (/bsky\.app\/profile\/[\w.-]+\/post\//i.test(url)) return 'bluesky';
  if (/coub\.com\/view\//i.test(url)) return 'coub';
  if (/music\.apple\.com\//i.test(url)) return 'applemusic';
  if (/bandcamp\.com\/(track|album)\//i.test(url)) return 'bandcamp';
  if (/ok\.ru\/video\//i.test(url)) return 'okru';
  if (/github\.com\/[\w.-]+\/[\w.-]+\/releases/i.test(url)) return 'github';
  if (/f-droid\.org\/(packages|repository\/apk)\//i.test(url)) return 'fdroid';
  return null;
}

function clean(value) {
  return String(value || '')
    .replace(/\\u002F/g, '/')
    .replace(/\\\//g, '/')
    .replace(/&amp;/g, '&')
    .trim();
}

async function getText(url, options = {}) {
  const res = await fetch(url, { headers: HEADERS, redirect: 'follow', ...options });
  return { status: res.status, finalUrl: res.url, text: await res.text() };
}

async function getJson(url, options = {}) {
  const res = await fetch(url, { headers: HEADERS, redirect: 'follow', ...options });
  const data = await res.json().catch(() => null);
  return { status: res.status, data };
}

function ok(platform, ms, result) {
  return { status: true, platform, ms, result };
}

function fail(platform, ms, message) {
  return { status: false, platform, ms, message };
}

async function aioTiktok(url) {
  const started = Date.now();
  const page = await getText(url);
  const scope = page.text.match(/<script id="__UNIVERSAL_DATA_FOR_REHYDRATION__"[^>]*>([\s\S]*?)<\/script>/);
  let item = null;
  if (scope) {
    try {
      const data = JSON.parse(scope[1])['__DEFAULT_SCOPE__'];
      const detail = data && data['webapp.video-detail'];
      item = detail && detail.itemInfo && detail.itemInfo.itemStruct;
    } catch {}
  }
  if (!item || !item.video) {
    const play = page.text.match(/"playAddr":"([^"]+)"/);
    if (!play) return fail('tiktok', Date.now() - started, 'Video TikTok tidak ditemukan atau tidak publik');
    return ok('tiktok', Date.now() - started, {
      title: null,
      author: null,
      thumbnail: null,
      medias: [{ type: 'video', quality: 'no-watermark', url: clean(play[1]) }],
    });
  }
  const video = item.video;
  const medias = [];
  if (video.playAddr) medias.push({ type: 'video', quality: `${video.ratio || 'default'}-no-watermark`, url: video.playAddr });
  if (item.music && item.music.playUrl) {
    medias.push({ type: 'audio', quality: 'music', url: item.music.playUrl });
  }
  const images = (item.imagePost && item.imagePost.images) || [];
  for (const image of images) {
    const list = image.imageURL && image.imageURL.urlList;
    if (list && list[0]) medias.push({ type: 'image', quality: 'original', url: list[0] });
  }
  return ok('tiktok', Date.now() - started, {
    id: item.id,
    title: item.desc || '',
    author: item.author ? item.author.uniqueId : null,
    duration: video.duration || null,
    thumbnail: video.cover || video.originCover || null,
    medias,
  });
}

async function aioYoutube(url) {
  const started = Date.now();
  const match = String(url).match(/(?:youtube\.com\/(?:watch\?[^#]*v=|shorts\/|live\/|embed\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/);
  if (!match) return fail('youtube', 0, 'Link YouTube tidak valid');
  const res = await getJson('https://www.youtube.com/youtubei/v1/player?prettyPrint=false', {
    method: 'POST',
    headers: { ...HEADERS, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      context: {
        client: {
          clientName: 'ANDROID_VR',
          clientVersion: '1.60.19',
          androidSdkVersion: 32,
          hl: 'en',
          gl: 'US',
        },
      },
      videoId: match[1],
    }),
  });
  const data = res.data || {};
  const playability = data.playabilityStatus || {};
  if (playability.status !== 'OK' || !data.streamingData) {
    return fail('youtube', Date.now() - started, playability.reason || 'Video YouTube tidak bisa diputar publik');
  }
  const formats = [...(data.streamingData.formats || []), ...(data.streamingData.adaptiveFormats || [])]
    .filter((format) => format.url && (/^audio/.test(format.mimeType) || /codecs="[^"]+,/.test(format.mimeType)));
  const medias = formats.map((format) => ({
    type: format.mimeType && format.mimeType.startsWith('audio') ? 'audio' : 'video',
    quality: format.qualityLabel || format.audioQuality || String(format.itag),
    mimeType: format.mimeType || null,
    size: format.contentLength ? Number(format.contentLength) : null,
    url: format.url,
  }));
  const details = data.videoDetails || {};
  return ok('youtube', Date.now() - started, {
    id: match[1],
    title: details.title || null,
    author: details.author || null,
    duration: details.lengthSeconds ? Number(details.lengthSeconds) : null,
    thumbnail: details.thumbnail && details.thumbnail.thumbnails
      ? details.thumbnail.thumbnails[details.thumbnail.thumbnails.length - 1].url
      : null,
    medias,
  });
}

async function aioTwitter(url) {
  const started = Date.now();
  const match = String(url).match(/status\/(\d+)/);
  if (!match) return fail('twitter', 0, 'Link Twitter/X tidak valid');
  const res = await getJson(`https://api.fxtwitter.com/status/${match[1]}`);
  const tweet = res.data && res.data.tweet;
  if (!tweet) return fail('twitter', Date.now() - started, 'Tweet tidak ditemukan atau tidak publik');
  const medias = [];
  const media = tweet.media || {};
  for (const photo of media.photos || []) {
    medias.push({ type: 'image', quality: 'original', width: photo.width, height: photo.height, url: photo.url });
  }
  for (const video of media.videos || []) {
    medias.push({
      type: video.type === 'gif' ? 'gif' : 'video',
      quality: video.height ? `${video.height}p` : 'default',
      width: video.width,
      height: video.height,
      duration: video.duration || null,
      thumbnail: video.thumbnail_url || null,
      url: video.url,
    });
  }
  if (!medias.length) return fail('twitter', Date.now() - started, 'Tweet ini tidak punya media');
  return ok('twitter', Date.now() - started, {
    id: tweet.id,
    title: tweet.text || '',
    author: tweet.author ? tweet.author.screen_name : null,
    thumbnail: medias[0] ? medias[0].thumbnail || medias[0].url : null,
    medias,
  });
}

async function aioFacebook(url) {
  const started = Date.now();
  const embed = `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(url)}`;
  const page = await getText(embed);
  const videos = [...new Set(
    [...page.text.matchAll(/https:\\\/\\\/video[^"']+\.mp4[^"']*/g)].map((m) => clean(m[0]))
  )];
  if (!videos.length) {
    return fail('facebook', Date.now() - started, 'Video Facebook tidak ditemukan, privat, atau bukan link video publik');
  }
  const title = page.text.match(/<title>([^<]+)<\/title>/);
  return ok('facebook', Date.now() - started, {
    title: title ? clean(title[1]) : null,
    author: null,
    thumbnail: null,
    medias: videos.map((videoUrl, index) => ({
      type: 'video',
      quality: index === 0 ? 'hd' : `alt${index}`,
      url: videoUrl,
    })),
  });
}

async function aioPinterest(url) {
  const started = Date.now();
  const page = await getText(url);
  const title = page.text.match(/<title>([^<]+)<\/title>/);
  const videos = [...new Set(
    [...page.text.matchAll(/https:\/\/v1\.pinimg\.com\/videos\/[A-Za-z0-9/._-]+\.mp4/g)].map((m) => m[0])
  )];
  const images = [...new Set(
    [...page.text.matchAll(/https:\/\/i\.pinimg\.com\/originals\/[A-Za-z0-9/._-]+/g)].map((m) => m[0])
  )];
  const cover = og(page.text, 'image') || images[0] || null;
  const medias = [
    ...videos.slice(0, 1).map((videoUrl) => ({ type: 'video', quality: 'original', url: videoUrl })),
    ...(videos.length || !cover ? [] : [cover]).map((imageUrl) => ({ type: 'image', quality: 'original', url: imageUrl })),
  ];
  if (!medias.length) return fail('pinterest', Date.now() - started, 'Media Pinterest tidak ditemukan di pin publik ini');
  return ok('pinterest', Date.now() - started, {
    title: title ? clean(title[1]) : null,
    author: null,
    thumbnail: cover,
    medias,
  });
}

async function aioSpotify(url) {
  const started = Date.now();
  const match = String(url).match(/open\.spotify\.com\/(track|album|episode)\/([A-Za-z0-9]+)/);
  if (!match) return fail('spotify', 0, 'Link Spotify tidak valid');
  const page = await getText(`https://open.spotify.com/embed/${match[1]}/${match[2]}`);
  const preview = page.text.match(/"audioPreview":\{"url":"([^"]+)"/);
  const title = page.text.match(/<title[^>]*>([^<]+)<\/title>/);
  const image = page.text.match(/"image":\{"url":"([^"]+)"/) || page.text.match(/property="og:image" content="([^"]+)"/);
  if (!preview) {
    return fail('spotify', Date.now() - started, 'Preview audio Spotify tidak tersedia untuk link ini, lagu penuh butuh akun Spotify');
  }
  return ok('spotify', Date.now() - started, {
    id: match[2],
    title: title ? clean(title[1]) : null,
    author: null,
    thumbnail: image ? clean(image[1]) : null,
    note: 'Preview resmi 30 detik dari Spotify, bukan lagu penuh',
    medias: [{ type: 'audio', quality: 'preview-30s', url: clean(preview[1]) }],
  });
}

async function aioSoundcloud(url) {
  const started = Date.now();
  const page = await getText(url);
  const scripts = [...page.text.matchAll(/src="(https:\/\/a-v2\.sndcdn\.com\/assets\/[^"]+\.js)"/g)].map((m) => m[1]);
  let clientId = null;
  for (const script of scripts.slice(-4)) {
    const js = await getText(script);
    const found = js.text.match(/client_id:"([A-Za-z0-9]+)"/) || js.text.match(/client_id=([A-Za-z0-9]{32})/);
    if (found) {
      clientId = found[1];
      break;
    }
  }
  if (!clientId) return fail('soundcloud', Date.now() - started, 'Client ID publik SoundCloud tidak ditemukan');
  const resolved = await getJson(
    `https://api-v2.soundcloud.com/resolve?url=${encodeURIComponent(url)}&client_id=${clientId}`
  );
  const track = resolved.data;
  if (!track || !track.media || !track.media.transcodings) {
    return fail('soundcloud', Date.now() - started, 'Track SoundCloud tidak ditemukan atau tidak publik');
  }
  const medias = [];
  for (const transcoding of track.media.transcodings) {
    const stream = await getJson(`${transcoding.url}?client_id=${clientId}`);
    if (stream.data && stream.data.url) {
      medias.push({
        type: 'audio',
        quality: transcoding.format.protocol,
        mimeType: transcoding.format.mime_type,
        url: stream.data.url,
      });
    }
  }
  if (track.downloadable && track.download_url) {
    medias.push({ type: 'audio', quality: 'original-download', url: `${track.download_url}?client_id=${clientId}` });
  }
  return ok('soundcloud', Date.now() - started, {
    id: track.id,
    title: track.title || null,
    author: track.user ? track.user.username : null,
    duration: track.duration ? Math.round(track.duration / 1000) : null,
    thumbnail: track.artwork_url || null,
    medias,
  });
}

async function aioDeezer(url) {
  const started = Date.now();
  const match = String(url).match(/track\/(\d+)/);
  if (!match) return fail('deezer', 0, 'Link Deezer tidak valid');
  const res = await getJson(`https://api.deezer.com/track/${match[1]}`);
  const track = res.data;
  if (!track || track.error || !track.preview) {
    return fail('deezer', Date.now() - started, 'Track Deezer tidak ditemukan atau preview tidak tersedia');
  }
  return ok('deezer', Date.now() - started, {
    id: track.id,
    title: track.title || null,
    author: track.artist ? track.artist.name : null,
    duration: track.duration || null,
    thumbnail: track.album ? track.album.cover_xl || track.album.cover_big : null,
    note: 'Preview resmi 30 detik dari Deezer, bukan lagu penuh',
    medias: [{ type: 'audio', quality: 'preview-30s', url: track.preview }],
  });
}

async function aioMediafire(url) {
  const started = Date.now();
  const page = await getText(url);
  const direct = page.text.match(/href="(https:\/\/download[^"]+)" id="downloadButton"/)
    || page.text.match(/href="(https:\/\/download\d*\.mediafire\.com\/[^"]+)"/);
  const name = page.text.match(/class="dl-btn-label" title="([^"]+)"/);
  const size = page.text.match(/File size:\s*<span>([^<]+)<\/span>/i);
  if (!direct) return fail('mediafire', Date.now() - started, 'File MediaFire tidak publik, terkunci password, atau sudah dihapus');
  return ok('mediafire', Date.now() - started, {
    title: name ? clean(name[1]) : null,
    author: null,
    size: size ? size[1] : null,
    thumbnail: null,
    medias: [{ type: 'file', quality: 'original', url: clean(direct[1]) }],
  });
}

async function aioGdrive(url) {
  const started = Date.now();
  const match = String(url).match(/(?:drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?[^#]*id=)|docs\.google\.com\/\w+\/d\/)([A-Za-z0-9_-]+)/);
  if (!match) return fail('gdrive', 0, 'Link Google Drive tidak valid');
  const id = match[1];
  const view = await getText(`https://drive.google.com/file/d/${id}/view`);
  const title = view.text.match(/<title>([^<]+?)(?: - Google Drive)?<\/title>/);
  if (view.status === 404 || /Page Not Found/i.test(view.text.slice(0, 200000))) {
    return fail('gdrive', Date.now() - started, 'File Google Drive tidak ditemukan atau tidak publik');
  }
  const downloadUrl = `https://drive.google.com/uc?export=download&id=${id}`;
  const check = await fetch(downloadUrl, { headers: HEADERS, redirect: 'manual' });
  const location = check.headers.get('location') || '';
  const contentType = check.headers.get('content-type') || '';
  const isFile = check.status === 200 && !contentType.includes('text/html');
  return ok('gdrive', Date.now() - started, {
    id,
    title: title ? clean(title[1]) : null,
    author: null,
    thumbnail: `https://drive.google.com/thumbnail?id=${id}&sz=w1000`,
    note: isFile || location
      ? 'File publik, link download langsung siap'
      : 'File Google native atau besar, buka link download untuk konfirmasi Google',
    medias: [{ type: 'file', quality: 'original', url: location || downloadUrl }],
  });
}

async function aioStreamable(url) {
  const started = Date.now();
  const match = String(url).match(/streamable\.com\/([A-Za-z0-9]+)/);
  if (!match) return fail('streamable', 0, 'Link Streamable tidak valid');
  const res = await getJson(`https://api.streamable.com/videos/${match[1]}`);
  const data = res.data;
  if (!data || !data.files) return fail('streamable', Date.now() - started, 'Video Streamable tidak ditemukan');
  const medias = Object.entries(data.files)
    .filter(([, file]) => file && file.url)
    .map(([quality, file]) => ({
      type: 'video',
      quality,
      width: file.width || null,
      height: file.height || null,
      size: file.size || null,
      url: file.url.startsWith('http') ? file.url : `https:${file.url}`,
    }));
  return ok('streamable', Date.now() - started, {
    id: match[1],
    title: data.title || null,
    author: null,
    thumbnail: data.thumbnail_url ? `https:${data.thumbnail_url}` : null,
    medias,
  });
}

async function aioVimeo(url) {
  const started = Date.now();
  const match = String(url).match(/vimeo\.com\/(\d+)/);
  if (!match) return fail('vimeo', 0, 'Link Vimeo tidak valid');
  const res = await getJson(`https://player.vimeo.com/video/${match[1]}/config`);
  const data = res.data;
  if (!data || !data.request || !data.request.files) {
    return fail('vimeo', Date.now() - started, 'Video Vimeo tidak ditemukan atau tidak publik');
  }
  const files = data.request.files;
  const medias = (files.progressive || []).map((file) => ({
    type: 'video',
    quality: file.quality || `${file.height}p`,
    width: file.width,
    height: file.height,
    url: file.url,
  }));
  const hls = files.hls && files.hls.cdns
    ? Object.values(files.hls.cdns)[0]
    : null;
  if (hls && hls.url) medias.push({ type: 'video', quality: 'hls', url: hls.url });
  if (!medias.length) return fail('vimeo', Date.now() - started, 'Stream publik Vimeo tidak tersedia untuk video ini');
  return ok('vimeo', Date.now() - started, {
    id: match[1],
    title: data.video ? data.video.title : null,
    author: data.video && data.video.owner ? data.video.owner.name : null,
    duration: data.video ? data.video.duration : null,
    thumbnail: data.video && data.video.thumbs ? data.video.thumbs['1280'] || data.video.thumbs.base : null,
    medias,
  });
}

async function aioDailymotion(url) {
  const started = Date.now();
  const match = String(url).match(/(?:dailymotion\.com\/video\/|dai\.ly\/)([A-Za-z0-9]+)/);
  if (!match) return fail('dailymotion', 0, 'Link Dailymotion tidak valid');
  const res = await getJson(`https://www.dailymotion.com/player/metadata/video/${match[1]}`);
  const data = res.data;
  if (!data || !data.qualities) return fail('dailymotion', Date.now() - started, 'Video Dailymotion tidak ditemukan');
  const medias = [];
  for (const [quality, list] of Object.entries(data.qualities)) {
    for (const item of list || []) {
      if (item.url) medias.push({ type: 'video', quality, mimeType: item.type || null, url: item.url });
    }
  }
  return ok('dailymotion', Date.now() - started, {
    id: match[1],
    title: data.title || null,
    author: data.owner && data.owner.username ? data.owner.username : null,
    duration: data.duration || null,
    thumbnail: data.poster_url || null,
    medias,
  });
}

async function aioArchive(url) {
  const started = Date.now();
  const match = String(url).match(/archive\.org\/(?:details|download)\/([^/?#]+)/);
  if (!match) return fail('archive', 0, 'Link Archive.org tidak valid');
  const id = decodeURIComponent(match[1]);
  const res = await getJson(`https://archive.org/metadata/${encodeURIComponent(id)}`);
  const data = res.data;
  if (!data || !data.files || !data.files.length) {
    return fail('archive', Date.now() - started, 'Item Archive.org tidak ditemukan');
  }
  const medias = data.files
    .filter((file) => !/(_meta\.xml|_files\.xml|_meta\.sqlite|\.torrent)$/i.test(file.name))
    .map((file) => ({
      type: 'file',
      quality: file.format || 'original',
      name: file.name,
      size: file.size ? Number(file.size) : null,
      url: `https://archive.org/download/${encodeURIComponent(id)}/${encodeURIComponent(file.name)}`,
    }));
  return ok('archive', Date.now() - started, {
    id,
    title: data.metadata ? data.metadata.title : null,
    author: data.metadata ? data.metadata.creator || null : null,
    thumbnail: `https://archive.org/services/img/${encodeURIComponent(id)}`,
    medias,
  });
}

function og(html, name) {
  const match = html.match(new RegExp(`property="og:${name}(?::secure_url)?" content="([^"]+)"`))
    || html.match(new RegExp(`content="([^"]+)" property="og:${name}(?::secure_url)?"`));
  return match ? clean(match[1]) : null;
}

async function firecrawlHtml(url) {
  const res = await fetch('https://api.firecrawl.dev/v2/scrape', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ url, formats: ['html'] }),
  });
  const data = await res.json().catch(() => null);
  return (data && data.data && data.data.html) || '';
}

async function aioInstagram(url) {
  const started = Date.now();
  const match = String(url).match(/instagram\.com\/(p|reel|reels|tv)\/([A-Za-z0-9_-]+)/);
  if (!match) return fail('instagram', 0, 'Link Instagram tidak valid');
  const kind = match[1] === 'p' ? 'p' : 'reel';
  const page = await getText(`https://oginstagram.com/${kind}/${match[2]}/`);
  const video = og(page.text, 'video');
  const image = og(page.text, 'image');
  const title = og(page.text, 'title');
  const medias = [];
  if (video) medias.push({ type: 'video', quality: 'original-no-watermark', url: video });
  if (image) medias.push({ type: 'image', quality: 'original', url: image });
  if (!medias.length) return fail('instagram', Date.now() - started, 'Media Instagram tidak ditemukan atau akun privat');
  return ok('instagram', Date.now() - started, {
    id: match[2], title, author: null, thumbnail: image, medias,
  });
}

async function aioCapcut(url) {
  const started = Date.now();
  const page = await getText(url);
  const video = og(page.text, 'video');
  const image = og(page.text, 'image');
  const title = page.text.match(/<title>([^<]+)<\/title>/);
  if (!video) return fail('capcut', Date.now() - started, 'Video template CapCut tidak ditemukan di halaman publik ini');
  return ok('capcut', Date.now() - started, {
    title: title ? clean(title[1]) : null,
    author: null,
    thumbnail: image,
    medias: [{ type: 'video', quality: 'original-no-watermark', url: video }],
  });
}

async function aioThreads(url) {
  const started = Date.now();
  const match = String(url).match(/threads\.(?:com|net)\/(@[\w.]+\/post\/[A-Za-z0-9_-]+)/);
  if (!match) return fail('threads', 0, 'Link Threads tidak valid');
  const page = await getText(`https://fzthreads.com/${match[1]}`);
  const video = og(page.text, 'video');
  const image = og(page.text, 'image');
  const title = og(page.text, 'title') || og(page.text, 'description');
  const medias = [];
  if (video) medias.push({ type: 'video', quality: 'original-no-watermark', url: video });
  if (image && image !== video) medias.push({ type: 'image', quality: 'original', url: image });
  if (!medias.length) return fail('threads', Date.now() - started, 'Media Threads tidak ditemukan atau postingan hanya teks');
  return ok('threads', Date.now() - started, {
    title, author: match[1].split('/')[0], thumbnail: image, medias,
  });
}

async function aioImgur(url) {
  const started = Date.now();
  if (/i\.imgur\.com\//i.test(url)) {
    return ok('imgur', 0, { title: null, author: null, thumbnail: url, medias: [{ type: 'image', quality: 'original', url }] });
  }
  const page = await getText(url);
  const title = page.text.match(/<title>([^<]+)<\/title>/);
  const files = [...new Set(
    [...page.text.matchAll(/https:\/\/i\.imgur\.com\/[A-Za-z0-9]+\.(?:mp4|jpg|jpeg|png|gif|webp)/g)].map((m) => m[0])
  )];
  const medias = files.map((file) => ({
    type: file.endsWith('.mp4') ? 'video' : 'image',
    quality: 'original',
    url: file,
  }));
  if (!medias.length) return fail('imgur', Date.now() - started, 'Media Imgur tidak ditemukan');
  return ok('imgur', Date.now() - started, {
    title: title ? clean(title[1]) : null, author: null, thumbnail: files[0], medias,
  });
}

async function aioGiphy(url) {
  const started = Date.now();
  const page = await getText(url);
  const image = og(page.text, 'image');
  const mp4 = page.text.match(/https:\/\/media\d*\.giphy\.com\/media\/[^"']+\/giphy\.mp4/);
  const title = page.text.match(/<title>([^<]+)<\/title>/);
  const medias = [];
  if (mp4) medias.push({ type: 'video', quality: 'original', url: clean(mp4[0]) });
  if (image) medias.push({ type: 'image', quality: 'original', url: image });
  if (!medias.length) return fail('giphy', Date.now() - started, 'GIF Giphy tidak ditemukan');
  return ok('giphy', Date.now() - started, {
    title: title ? clean(title[1]) : null, author: null, thumbnail: image, medias,
  });
}

async function aioTenor(url) {
  const started = Date.now();
  const html = await firecrawlHtml(url);
  const mp4 = html.match(/https:\/\/media\.tenor\.com\/[^"'\s]+\.mp4/);
  const gif = html.match(/https:\/\/media\.tenor\.com\/[^"'\s]+\.gif/);
  const title = html.match(/<title>([^<]+)<\/title>/);
  const medias = [];
  if (gif) medias.push({ type: 'image', quality: 'original', url: clean(gif[0]) });
  if (mp4) medias.push({ type: 'video', quality: 'original', url: clean(mp4[0]) });
  if (!medias.length) return fail('tenor', Date.now() - started, 'GIF Tenor tidak ditemukan');
  return ok('tenor', Date.now() - started, {
    title: title ? clean(title[1]) : null, author: null, thumbnail: gif ? clean(gif[0]) : null, medias,
  });
}

async function aioPixabay(url) {
  const started = Date.now();
  const html = await firecrawlHtml(url);
  const videos = [...new Set([...html.matchAll(/https:\/\/cdn\.pixabay\.com\/video\/[^"'\s]+\.mp4/g)].map((m) => clean(m[0])))];
  const images = [...new Set([...html.matchAll(/https:\/\/cdn\.pixabay\.com\/photo\/[^"'\s]+_(?:1280|1920)\.jpg/g)].map((m) => clean(m[0])))];
  const medias = [
    ...videos.map((file) => ({ type: 'video', quality: 'original', url: file })),
    ...images.slice(0, 1).map((file) => ({ type: 'image', quality: 'original', url: file })),
  ];
  if (!medias.length) return fail('pixabay', Date.now() - started, 'Media Pixabay tidak ditemukan');
  return ok('pixabay', Date.now() - started, { title: null, author: null, thumbnail: images[0] || null, medias });
}

async function aioPexels(url) {
  const started = Date.now();
  const html = await firecrawlHtml(url);
  const videos = [...new Set([...html.matchAll(/https:\/\/videos\.pexels\.com\/video-files\/[^"'\s]+\.mp4[^"'\s]*/g)].map((m) => clean(m[0])))];
  const image = html.match(/https:\/\/images\.pexels\.com\/photos\/[^"'\s]+\.jpeg[^"'\s]*/);
  const medias = videos.map((file) => ({ type: 'video', quality: 'original', url: file }));
  if (!medias.length && image) medias.push({ type: 'image', quality: 'original', url: clean(image[0]) });
  if (!medias.length) return fail('pexels', Date.now() - started, 'Media Pexels tidak ditemukan');
  return ok('pexels', Date.now() - started, {
    title: null, author: null, thumbnail: image ? clean(image[0]) : null, medias,
  });
}

async function aioTwitch(url) {
  const started = Date.now();
  const match = String(url).match(/(?:clips\.twitch\.tv\/|twitch\.tv\/[\w]+\/clip\/)([A-Za-z0-9_-]+)/);
  if (!match) return fail('twitch', 0, 'Link clip Twitch tidak valid');
  const res = await getJson('https://gql.twitch.tv/gql', {
    method: 'POST',
    headers: { ...HEADERS, 'Content-Type': 'application/json', 'Client-Id': 'kimne78kx3ncx6brgo4mv6wki5h1ko' },
    body: JSON.stringify({
      query: `query{clip(slug:"${match[1]}"){id title durationSeconds thumbnailURL broadcaster{displayName} videoQualities{quality sourceURL}}}`,
    }),
  });
  const clip = res.data && res.data.data && res.data.data.clip;
  if (!clip || !clip.videoQualities || !clip.videoQualities.length) {
    return fail('twitch', Date.now() - started, 'Clip Twitch tidak ditemukan');
  }
  return ok('twitch', Date.now() - started, {
    id: clip.id,
    title: clip.title || null,
    author: clip.broadcaster ? clip.broadcaster.displayName : null,
    duration: clip.durationSeconds || null,
    thumbnail: clip.thumbnailURL || null,
    medias: clip.videoQualities.map((item) => ({
      type: 'video', quality: `${item.quality}p-no-watermark`, url: item.sourceURL,
    })),
  });
}

async function aioBluesky(url) {
  const started = Date.now();
  const match = String(url).match(/bsky\.app\/profile\/([\w.-]+)\/post\/([A-Za-z0-9]+)/);
  if (!match) return fail('bluesky', 0, 'Link Bluesky tidak valid');
  const res = await getJson(
    `https://public.api.bsky.app/xrpc/app.bsky.feed.getPostThread?depth=0&uri=${encodeURIComponent(`at://${match[1]}/app.bsky.feed.post/${match[2]}`)}`
  );
  const post = res.data && res.data.thread && res.data.thread.post;
  if (!post) return fail('bluesky', Date.now() - started, 'Postingan Bluesky tidak ditemukan');
  const medias = [];
  const embed = (post.embed && post.embed.media) || post.embed || {};
  for (const image of embed.images || []) {
    medias.push({ type: 'image', quality: 'original', url: image.fullsize });
  }
  if (embed.playlist) medias.push({ type: 'video', quality: 'hls', url: embed.playlist });
  if (embed.external && embed.external.thumb) {
    medias.push({ type: 'image', quality: 'thumbnail', url: embed.external.thumb });
  }
  if (!medias.length) return fail('bluesky', Date.now() - started, 'Postingan Bluesky ini tidak punya media');
  return ok('bluesky', Date.now() - started, {
    id: match[2],
    title: post.record ? post.record.text : null,
    author: post.author ? post.author.handle : null,
    thumbnail: medias[0].url,
    medias,
  });
}

async function aioCoub(url) {
  const started = Date.now();
  const match = String(url).match(/coub\.com\/view\/([A-Za-z0-9]+)/);
  if (!match) return fail('coub', 0, 'Link Coub tidak valid');
  const res = await getJson(`https://coub.com/api/v2/coubs/${match[1]}`);
  const data = res.data;
  const versions = data && data.file_versions;
  if (!versions) return fail('coub', Date.now() - started, 'Coub tidak ditemukan');
  const medias = [];
  const html5 = versions.html5 || {};
  for (const [quality, file] of Object.entries(html5.video || {})) {
    if (file && file.url) medias.push({ type: 'video', quality, url: file.url });
  }
  for (const [quality, file] of Object.entries(html5.audio || {})) {
    if (file && file.url) medias.push({ type: 'audio', quality, url: file.url });
  }
  if (!medias.length) return fail('coub', Date.now() - started, 'Media Coub tidak tersedia');
  return ok('coub', Date.now() - started, {
    id: data.id,
    title: data.title || null,
    author: data.channel ? data.channel.title : null,
    thumbnail: data.image_versions && data.image_versions.template
      ? data.image_versions.template.replace('%{version}', 'big')
      : null,
    medias,
  });
}

async function aioAppleMusic(url) {
  const started = Date.now();
  const match = String(url).match(/[?&]i=(\d+)/) || String(url).match(/\/(\d+)(?:\?|$)/);
  if (!match) return fail('applemusic', 0, 'Link Apple Music tidak valid');
  const res = await getJson(`https://itunes.apple.com/lookup?id=${match[1]}&entity=song`);
  const track = res.data && res.data.results
    ? res.data.results.find((item) => item.previewUrl)
    : null;
  if (!track) return fail('applemusic', Date.now() - started, 'Preview Apple Music tidak tersedia untuk link ini');
  return ok('applemusic', Date.now() - started, {
    id: track.trackId,
    title: track.trackName || null,
    author: track.artistName || null,
    thumbnail: track.artworkUrl100 ? track.artworkUrl100.replace('100x100', '1000x1000') : null,
    note: 'Preview resmi Apple Music, bukan lagu penuh',
    medias: [{ type: 'audio', quality: 'preview', url: track.previewUrl }],
  });
}

async function aioBandcamp(url) {
  const started = Date.now();
  const page = await getText(url);
  const audio = page.text.match(/&quot;mp3-128&quot;:&quot;([^&"]+(?:&amp;[^&"]+)*)&quot;/)
    || page.text.match(/"mp3-128":"([^"]+)"/);
  const title = page.text.match(/<title>([^<]+)<\/title>/);
  const image = og(page.text, 'image');
  if (!audio) return fail('bandcamp', Date.now() - started, 'Stream Bandcamp tidak tersedia untuk link ini');
  return ok('bandcamp', Date.now() - started, {
    title: title ? clean(title[1]) : null,
    author: null,
    thumbnail: image,
    note: 'Stream mp3-128 publik Bandcamp',
    medias: [{ type: 'audio', quality: 'mp3-128', url: clean(audio[1]) }],
  });
}

async function aioOkru(url) {
  const started = Date.now();
  const page = await getText(url);
  const hls = page.text.match(/hlsManifestUrl&quot;:&quot;(https:\/\/[^"]+?\.okcdn\.ru\/video\.m3u8[^"]*?)&quot;/)
    || page.text.match(/https:\/\/[^"'\s]+\.okcdn\.ru\/video\.m3u8[^"'\s]*/);
  const image = og(page.text, 'image');
  const title = page.text.match(/<title>([^<]+)<\/title>/);
  if (!hls) return fail('okru', Date.now() - started, 'Video OK.ru tidak ditemukan atau tidak publik');
  return ok('okru', Date.now() - started, {
    title: title ? clean(title[1]) : null,
    author: null,
    thumbnail: image,
    medias: [{ type: 'video', quality: 'hls-no-watermark', url: clean(hls[1] || hls[0]).replace(/\\u0026/g, '&') }],
  });
}

async function aioGithub(url) {
  const started = Date.now();
  const match = String(url).match(/github\.com\/([\w.-]+)\/([\w.-]+)\/releases(?:\/tag\/([^/?#]+))?/);
  if (!match) return fail('github', 0, 'Link GitHub Releases tidak valid');
  const api = match[3]
    ? `https://api.github.com/repos/${match[1]}/${match[2]}/releases/tags/${match[3]}`
    : `https://api.github.com/repos/${match[1]}/${match[2]}/releases/latest`;
  const res = await getJson(api);
  const release = res.data;
  if (!release || !release.assets || !release.assets.length) {
    return fail('github', Date.now() - started, 'Release GitHub tidak ditemukan atau tidak punya file');
  }
  return ok('github', Date.now() - started, {
    title: release.name || release.tag_name || null,
    author: `${match[1]}/${match[2]}`,
    thumbnail: null,
    medias: release.assets.map((asset) => ({
      type: 'file', quality: 'original', name: asset.name, size: asset.size, url: asset.browser_download_url,
    })),
  });
}

async function aioFdroid(url) {
  const started = Date.now();
  const match = String(url).match(/f-droid\.org\/(?:packages|repository\/apk)\/([\w.]+)/);
  if (!match) return fail('fdroid', 0, 'Link F-Droid tidak valid');
  const res = await getJson(`https://f-droid.org/api/v1/packages/${match[1]}`);
  const data = res.data;
  if (!data || !data.suggestedVersionCode) {
    return fail('fdroid', Date.now() - started, 'Aplikasi F-Droid tidak ditemukan');
  }
  const version = (data.packages || []).find((item) => item.versionCode === data.suggestedVersionCode);
  return ok('fdroid', Date.now() - started, {
    id: match[1],
    title: match[1],
    author: null,
    thumbnail: null,
    medias: [{
      type: 'file',
      quality: version ? version.versionName : 'original',
      name: `${match[1]}_${data.suggestedVersionCode}.apk`,
      url: `https://f-droid.org/repo/${match[1]}_${data.suggestedVersionCode}.apk`,
    }],
  });
}




const HANDLERS = {
  tiktok: aioTiktok,
  youtube: aioYoutube,
  twitter: aioTwitter,
  facebook: aioFacebook,
  pinterest: aioPinterest,
  spotify: aioSpotify,
  soundcloud: aioSoundcloud,
  deezer: aioDeezer,
  mediafire: aioMediafire,
  gdrive: aioGdrive,
  streamable: aioStreamable,
  vimeo: aioVimeo,
  dailymotion: aioDailymotion,
  archive: aioArchive,
  instagram: aioInstagram,
  capcut: aioCapcut,
  threads: aioThreads,
  imgur: aioImgur,
  giphy: aioGiphy,
  tenor: aioTenor,
  pixabay: aioPixabay,
  pexels: aioPexels,
  twitch: aioTwitch,
  bluesky: aioBluesky,
  coub: aioCoub,
  applemusic: aioAppleMusic,
  bandcamp: aioBandcamp,
  okru: aioOkru,
  github: aioGithub,
  fdroid: aioFdroid,
};

async function aioDownload(input) {
  const url = String(input || '').trim();
  const platform = aioDetectPlatform(url);
  if (!platform) {
    return {
      status: false,
      platform: null,
      ms: 0,
      message: `Platform belum didukung, yang didukung: ${PLATFORMS.join(', ')}`,
      supported: PLATFORMS,
    };
  }
  try {
    return await HANDLERS[platform](url);
  } catch (error) {
    return { status: false, platform, ms: 0, message: error.message };
  }
}

async function aioBatch(inputs) {
  const list = Array.isArray(inputs) ? inputs : [inputs];
  const results = [];
  for (const input of list) results.push(await aioDownload(input));
  return {
    status: results.some((item) => item.status),
    result: {
      total: results.length,
      success: results.filter((item) => item.status).length,
      items: results,
    },
  };
}

function aioPlatforms() {
  return { status: true, result: PLATFORMS };
}

export { aioDownload };
