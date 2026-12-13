import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const OWNER_EMAIL = 'hasanaconference.hc@gmail.com';

interface FirebaseAppletConfig {
  apiKey?: string;
}

function readFirebaseApiKey(): string | null {
  try {
    const configPath = path.resolve(__dirname, 'firebase-applet-config.json');
    if (!fs.existsSync(configPath)) return null;
    const parsed = JSON.parse(fs.readFileSync(configPath, 'utf8')) as FirebaseAppletConfig;
    return parsed.apiKey || null;
  } catch {
    return null;
  }
}

async function verifyOwnerToken(authHeader: string | undefined): Promise<{ uid: string; email: string } | null> {
  if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
  const idToken = authHeader.slice(7).trim();
  if (!idToken || idToken.length > 4096) return null;

  const apiKey = readFirebaseApiKey();
  if (!apiKey) return null;

  try {
    const res = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idToken }),
      }
    );
    if (!res.ok) return null;
    const data = (await res.json()) as {
      users?: Array<{ localId?: string; email?: string; emailVerified?: boolean }>;
    };
    const user = data.users?.[0];
    if (!user || !user.localId || !user.email || !user.emailVerified) return null;
    if (user.email.toLowerCase() !== OWNER_EMAIL) return null;
    return { uid: user.localId, email: user.email };
  } catch {
    return null;
  }
}

function validateMagicBytes(buffer: Buffer, kind: 'photos' | 'documents', ext: string): boolean {
  if (buffer.length < 12) return false;
  if (kind === 'documents') {
    return ext === '.pdf' && buffer.subarray(0, 5).toString('ascii') === '%PDF-';
  }
  // Photos: JPEG, PNG, WEBP
  if (ext === '.jpg' || ext === '.jpeg') {
    return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  }
  if (ext === '.png') {
    return buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4e && buffer[3] === 0x47;
  }
  if (ext === '.webp') {
    return (
      buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
      buffer.subarray(8, 12).toString('ascii') === 'WEBP'
    );
  }
  return false;
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '16mb' }));

  const uploadsRoot = path.resolve(__dirname, 'public', 'uploads');
  fs.mkdirSync(path.join(uploadsRoot, 'photos'), { recursive: true });
  fs.mkdirSync(path.join(uploadsRoot, 'documents'), { recursive: true });

  // Serve uploaded assets safely
  app.use('/uploads', express.static(uploadsRoot, { dotfiles: 'deny' }));

  interface LiveNewsEntry {
    id: string;
    title: string;
    slug: string;
    category: 'Nasional' | 'MICE & Korporat' | 'Festival & Budaya' | 'Rilis Resmi' | 'Liputan Daerah';
    cityDateline: string;
    author: string;
    summary: string;
    content: string;
    coverImage: string;
    imageCaption: string;
    publishedDate: string;
    readMinutes: number;
    isHeadline: boolean;
    status: 'terbit';
    sourceUrl: string;
    sourceLabel: string;
    tags: string[];
  }

  let cachedLiveNews: { timestamp: number; updatedAtLabel: string; items: LiveNewsEntry[] } | null = null;

  const decodeXmlText = (raw: string): string =>
    raw
      .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
      .replace(/<[^>]+>/g, ' ')
      .replace(/&amp;/g, '&')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&quot;/g, '"')
      .replace(/&#39;|&apos;/g, "'")
      .replace(/&nbsp;/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();

  const extractTag = (block: string, tag: string): string => {
    const match = block.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)<\\/${tag}>`, 'i'));
    return match ? match[1] : '';
  };

  const formatIndoDateTime = (rawDate: string): string => {
    const parsed = new Date(rawDate);
    if (Number.isNaN(parsed.getTime())) return 'Hari Ini';
    try {
      return new Intl.DateTimeFormat('id-ID', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        timeZone: 'Asia/Jakarta',
      }).format(parsed) + ' WIB';
    } catch {
      return parsed.toDateString();
    }
  };

  const fetchAntaraFeed = async (
    feedUrl: string,
    defaultCategory: LiveNewsEntry['category'],
    tagLabel: string
  ): Promise<LiveNewsEntry[]> => {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 6000);
    try {
      const response = await fetch(feedUrl, {
        signal: controller.signal,
        headers: { 'User-Agent': 'NusantaraSatuNegeriPortal/1.0' },
      });
      if (!response.ok) return [];
      const xml = await response.text();
      const itemMatches = xml.match(/<item>[\s\S]*?<\/item>/gi) || [];
      const parsed: LiveNewsEntry[] = [];

      for (const block of itemMatches.slice(0, 8)) {
        const title = decodeXmlText(extractTag(block, 'title'));
        const link = decodeXmlText(extractTag(block, 'link'));
        const pubDate = decodeXmlText(extractTag(block, 'pubDate'));
        const contentEncoded = decodeXmlText(extractTag(block, 'content:encoded'));
        const desc = decodeXmlText(extractTag(block, 'description'));
        const mediaMatch =
          block.match(/<media:content[^>]+url=["']([^"']+)["']/i) ||
          block.match(/<enclosure[^>]+url=["']([^"']+)["']/i) ||
          block.match(/<img[^>]+src=["']([^"']+)["']/i);
        const mediaDesc = decodeXmlText(extractTag(block, 'media:description'));
        const rawImage = mediaMatch ? mediaMatch[1].trim() : '';
        const coverImage = /^https?:\/\/.+/.test(rawImage)
          ? rawImage
          : '/assets/portfolio/forum-auditorium.jpg';

        if (!title || !/^https?:\/\/.+/.test(link)) continue;

        const bodyText = contentEncoded.length > desc.length ? contentEncoded : desc;
        const cleanSummary = (bodyText || title).slice(0, 260);
        const slugBase = title
          .toLowerCase()
          .replace(/[^a-z0-9\s-]/g, '')
          .trim()
          .replace(/\s+/g, '-')
          .slice(0, 80);

        parsed.push({
          id: `live-${slugBase.slice(0, 48) || Date.now()}`,
          title,
          slug: slugBase || `berita-${Date.now()}`,
          category: defaultCategory,
          cityDateline: 'INDONESIA HARI INI',
          author: 'ANTARA · Nusantara Satu Negeri',
          summary: cleanSummary,
          content: `${bodyText || title}\n\nLaporan ini disiarkan melalui kanal Kabar Nasional Hari Ini pada portal NUSANTARA SATU NEGERI — PT. Budaya Anak Negeri. Untuk membaca naskah jurnalistik lengkap beserta pembaruan di lapangan, silakan kunjungi tautan sumber resmi di bawah ini.`,
          coverImage,
          imageCaption: mediaDesc || `Dokumentasi Kantor Berita Nasional ANTARA — ${title}`,
          publishedDate: formatIndoDateTime(pubDate),
          readMinutes: 2,
          isHeadline: false,
          status: 'terbit',
          sourceUrl: link,
          sourceLabel: 'ANTARA News (Kantor Berita Indonesia)',
          tags: ['Indonesia Hari Ini', 'Nasional', tagLabel],
        });
      }
      return parsed;
    } catch {
      return [];
    } finally {
      clearTimeout(timeout);
    }
  };

  app.get('/api/berita-nasional', async (req, res) => {
    const forceRefresh = req.query.refresh === '1';
    const now = Date.now();
    if (!forceRefresh && cachedLiveNews && now - cachedLiveNews.timestamp < 10 * 60 * 1000) {
      res.json({
        updatedAtLabel: cachedLiveNews.updatedAtLabel,
        items: cachedLiveNews.items,
      });
      return;
    }

    const [topNews, terkiniNews, ekonomiNews] = await Promise.all([
      fetchAntaraFeed('https://www.antaranews.com/rss/top-news.xml', 'Nasional', 'Top News'),
      fetchAntaraFeed('https://www.antaranews.com/rss/terkini.xml', 'Nasional', 'Terkini'),
      fetchAntaraFeed('https://www.antaranews.com/rss/ekonomi.xml', 'MICE & Korporat', 'Ekonomi'),
    ]);

    const seenTitles = new Set<string>();
    const combined: LiveNewsEntry[] = [];
    for (const item of [...topNews, ...terkiniNews, ...ekonomiNews]) {
      const key = item.title.toLowerCase();
      if (seenTitles.has(key)) continue;
      seenTitles.add(key);
      combined.push(item);
      if (combined.length >= 12) break;
    }

    const updatedAtLabel = new Intl.DateTimeFormat('id-ID', {
      weekday: 'long',
      day: '2-digit',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      timeZone: 'Asia/Jakarta',
    }).format(new Date()) + ' WIB';

    if (combined.length > 0) {
      combined[0].isHeadline = true;
      cachedLiveNews = { timestamp: now, updatedAtLabel, items: combined };
    }

    res.json({
      updatedAtLabel,
      items: combined.length > 0 ? combined : cachedLiveNews?.items || [],
    });
  });

  // Authenticated Owner File/Photo Upload Route
  app.post('/api/upload', async (req, res) => {
    const owner = await verifyOwnerToken(req.headers.authorization);
    if (!owner) {
      res.status(401).json({ error: 'Akses ditolak. Silakan masuk sebagai Pemilik Web terverifikasi.' });
      return;
    }

    const body = req.body as {
      fileName?: unknown;
      folder?: unknown;
      base64Data?: unknown;
    };

    if (
      typeof body.fileName !== 'string' ||
      typeof body.base64Data !== 'string' ||
      (body.folder !== 'photos' && body.folder !== 'documents')
    ) {
      res.status(400).json({ error: 'Parameter upload tidak valid.' });
      return;
    }

    const folder = body.folder;
    const ext = path.extname(body.fileName).toLowerCase();
    const allowedExts = folder === 'photos' ? ['.jpg', '.jpeg', '.png', '.webp'] : ['.pdf'];
    if (!allowedExts.includes(ext)) {
      res.status(400).json({
        error:
          folder === 'photos'
            ? 'Format foto harus JPG, PNG, atau WEBP.'
            : 'Format dokumen harus PDF.',
      });
      return;
    }

    const rawBase64 = body.base64Data.includes(',')
      ? body.base64Data.slice(body.base64Data.indexOf(',') + 1)
      : body.base64Data;

    const buffer = Buffer.from(rawBase64, 'base64');
    const maxBytes = folder === 'photos' ? 5 * 1024 * 1024 : 11 * 1024 * 1024;
    if (buffer.length === 0 || buffer.length > maxBytes) {
      res.status(400).json({
        error:
          folder === 'photos'
            ? 'Ukuran foto maksimal 5 MB.'
            : 'Ukuran dokumen PDF maksimal 11 MB.',
      });
      return;
    }

    if (!validateMagicBytes(buffer, folder, ext)) {
      res.status(400).json({ error: 'Isi berkas tidak sesuai dengan format yang diizinkan.' });
      return;
    }

    const baseName = path
      .basename(body.fileName, ext)
      .toLowerCase()
      .replace(/[^a-z0-9_-]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 60) || 'berkas';

    const safeFileName = `${baseName}-${Date.now()}${ext}`;
    const targetDir = path.resolve(uploadsRoot, folder);
    const resolvedPath = path.resolve(targetDir, safeFileName);

    if (!resolvedPath.startsWith(targetDir + path.sep)) {
      res.status(400).json({ error: 'Lokasi file tidak valid.' });
      return;
    }

    fs.writeFileSync(resolvedPath, buffer);
    res.json({
      url: `/uploads/${folder}/${safeFileName}`,
      fileName: safeFileName,
      sizeBytes: buffer.length,
    });
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
