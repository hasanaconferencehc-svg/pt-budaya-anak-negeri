import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Clock,
  Globe,
  Maximize2,
  Newspaper,
  RefreshCw,
  Search,
  SlidersHorizontal,
  User,
  X,
} from 'lucide-react';
import { NewsArticleItem, NewsCategory } from '../data/companyData';
import { NusantaraSatuLogo } from './NusantaraSatuLogo';

type NewsFilter = 'Semua' | 'Indonesia Hari Ini' | NewsCategory;

interface NewsSectionProps {
  articles: NewsArticleItem[];
  liveArticles: NewsArticleItem[];
  liveUpdatedLabel: string;
  loadingLive: boolean;
  brandName: string;
  isOwner: boolean;
  onSelectArticle: (article: NewsArticleItem) => void;
  onOpenOwnerNewsroom: () => void;
  onRefreshLive: () => void;
}

const NEWS_CATEGORIES: NewsFilter[] = [
  'Semua',
  'Indonesia Hari Ini',
  'Nasional',
  'MICE & Korporat',
  'Festival & Budaya',
  'Rilis Resmi',
  'Liputan Daerah',
];

export function NewsSection({
  articles,
  liveArticles,
  liveUpdatedLabel,
  loadingLive,
  brandName,
  isOwner,
  onSelectArticle,
  onOpenOwnerNewsroom,
  onRefreshLive,
}: NewsSectionProps) {
  const [categoryFilter, setCategoryFilter] = useState<NewsFilter>('Semua');
  const [searchQuery, setSearchQuery] = useState('');
  const [portalOpen, setPortalOpen] = useState(false);
  const [showIdentity, setShowIdentity] = useState(false);

  const publishedEditorial = useMemo(
    () => articles.filter((a) => a.status === 'terbit'),
    [articles]
  );

  const mergedPool = useMemo(() => {
    const seen = new Set<string>();
    const out: NewsArticleItem[] = [];
    for (const item of [...publishedEditorial, ...liveArticles]) {
      const key = item.title.trim().toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      out.push(item);
    }
    return out;
  }, [publishedEditorial, liveArticles]);

  const filteredArticles = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const baseList =
      categoryFilter === 'Indonesia Hari Ini'
        ? liveArticles.length > 0
          ? liveArticles
          : publishedEditorial.filter((a) => a.category === 'Nasional')
        : categoryFilter === 'Semua'
          ? mergedPool
          : mergedPool.filter((a) => a.category === categoryFilter);

    return baseList.filter((item) => {
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q) ||
        item.cityDateline.toLowerCase().includes(q) ||
        item.author.toLowerCase().includes(q)
      );
    });
  }, [mergedPool, liveArticles, publishedEditorial, categoryFilter, searchQuery]);

  const leadArticle = useMemo(() => {
    if (filteredArticles.length === 0) return null;
    return filteredArticles.find((a) => a.isHeadline) || filteredArticles[0];
  }, [filteredArticles]);

  const secondaryArticles = useMemo(() => {
    if (!leadArticle) return [];
    return filteredArticles.filter((a) => a.id !== leadArticle.id);
  }, [filteredArticles, leadArticle]);

  const todayEdition = useMemo(() => {
    try {
      return new Intl.DateTimeFormat('id-ID', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        timeZone: 'Asia/Jakarta',
      }).format(new Date());
    } catch {
      return 'Edisi Nasional';
    }
  }, []);

  const handleImgError = (e: React.SyntheticEvent<HTMLImageElement>) => {
    const target = e.currentTarget;
    if (!target.src.includes('/assets/portfolio/forum-auditorium.jpg')) {
      target.src = '/assets/portfolio/forum-auditorium.jpg';
    }
  };

  const renderNewsroomBody = (isFullscreen: boolean) => (
    <div className="space-y-7">
      {/* Masthead & Redaksi Header */}
      <div className="border-b-2 border-stone-900 dark:border-slate-700 pb-5">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="flex items-start gap-3.5 sm:gap-4">
            <NusantaraSatuLogo size="lg" className="mt-0.5" />
            <div>
              <p className="text-[11px] sm:text-xs font-semibold uppercase tracking-[0.18em] text-[#6f2282] dark:text-purple-300">
                Media Online Nasional Resmi · {brandName} · {todayEdition}
              </p>
              <h2 className="mt-1 font-editorial-serif text-3xl sm:text-5xl font-extrabold tracking-tight text-stone-900 dark:text-white">
                NUSANTARA SATU NEGERI
              </h2>
              <p className="mt-1.5 text-xs sm:text-sm text-stone-600 dark:text-slate-300 max-w-2xl">
                Berita nasional &amp; kabar Indonesia hari ini, agenda MICE kementerian, festival budaya Nusantara, serta rilis resmi {brandName}.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setShowIdentity((v) => !v)}
              aria-expanded={showIdentity}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                showIdentity
                  ? 'border-[#6f2282] bg-[#6f2282] text-white'
                  : 'border-stone-300 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-purple-400 text-stone-800 dark:text-slate-100'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Arti Nama &amp; Logo</span>
            </button>

            <button
              type="button"
              onClick={onRefreshLive}
              disabled={loadingLive}
              className="inline-flex items-center gap-1.5 rounded-full border border-stone-300 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-purple-400 text-stone-800 dark:text-slate-100 px-3.5 py-2 text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
              title="Ambil pembaruan berita Indonesia hari ini"
            >
              <RefreshCw className={`w-3.5 h-3.5 text-[#0284c7] ${loadingLive ? 'animate-spin' : ''}`} />
              <span>{loadingLive ? 'Memperbarui...' : 'Perbarui Berita Hari Ini'}</span>
            </button>

            {isOwner && (
              <button
                type="button"
                onClick={() => {
                  if (isFullscreen) setPortalOpen(false);
                  onOpenOwnerNewsroom();
                }}
                className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 text-xs font-semibold shadow-xs whitespace-nowrap shrink-0 cursor-pointer"
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                <span>Kelola Redaksi</span>
              </button>
            )}

            {!isFullscreen ? (
              <button
                type="button"
                onClick={() => setPortalOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-full bg-stone-900 dark:bg-white text-white dark:text-slate-900 hover:bg-[#6f2282] dark:hover:bg-purple-200 px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Maximize2 className="w-3.5 h-3.5" />
                <span>Buka Portal Penuh</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setPortalOpen(false)}
                className="inline-flex items-center gap-1.5 rounded-full border border-stone-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-stone-800 dark:text-slate-100 px-4 py-2 text-xs font-semibold cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
                <span>Tutup Mode Portal</span>
              </button>
            )}
          </div>
        </div>

        {/* Desk Filter & Search Row */}
        <div className="mt-5 pt-4 border-t border-stone-200 dark:border-slate-800 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 lg:pb-0">
            {NEWS_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  categoryFilter === cat
                    ? 'bg-[#6f2282] text-white'
                    : 'text-stone-600 dark:text-slate-300 hover:bg-stone-100 dark:hover:bg-slate-800'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="relative w-full lg:w-64 shrink-0">
            <Search className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari berita, daerah, topik..."
              className="w-full rounded-xl border border-stone-200 dark:border-slate-700 bg-white dark:bg-slate-900 pl-8 pr-3 py-2 text-xs text-stone-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
          </div>
        </div>

        {showIdentity && (
          <div className="mt-5 pt-6 border-t border-stone-200 dark:border-slate-800 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-4 flex flex-col items-center lg:items-start text-center lg:text-left gap-3">
              <NusantaraSatuLogo size="xl" />
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#6f2282] dark:text-purple-300">
                  Identitas &amp; Filosofi Resmi
                </p>
                <h3 className="mt-1 font-editorial-serif text-xl font-bold text-stone-900 dark:text-white">
                  NUSANTARA SATU NEGERI
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-stone-600 dark:text-slate-300">
                  Kanal pers &amp; publikasi nasional binaan {brandName} untuk menyatukan informasi pembangunan, budaya, MICE, dan suara daerah di seluruh Indonesia.
                </p>
              </div>
            </div>

            <div className="lg:col-span-8 space-y-5">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-widest text-stone-500 dark:text-slate-400 mb-3">
                  Arti Nama Media
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 border-t border-stone-200 dark:border-slate-800 pt-3">
                  <div>
                    <p className="font-editorial-serif text-base font-bold text-stone-900 dark:text-white">
                      01. Nusantara
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-stone-600 dark:text-slate-300">
                      Jangkauan liputan seluruh kepulauan dari Sabang sampai Merauke, merangkul keragaman budaya, potensi daerah, dan ekonomi kreatif lokal.
                    </p>
                  </div>
                  <div>
                    <p className="font-editorial-serif text-base font-bold text-stone-900 dark:text-white">
                      02. Satu
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-stone-600 dark:text-slate-300">
                      Satu standar integritas fakta yang berimbang, semangat persatuan bangsa, serta satu portal terpadu untuk berita nasional dan agenda instansi.
                    </p>
                  </div>
                  <div>
                    <p className="font-editorial-serif text-base font-bold text-stone-900 dark:text-white">
                      03. Negeri
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-stone-600 dark:text-slate-300">
                      Pengabdian bagi kedaulatan informasi publik Indonesia sekaligus meneruskan spirit karya {brandName} di panggung nasional.
                    </p>
                  </div>
                </div>
              </div>

              <div>
                <p className="text-[11px] font-bold uppercase tracking-widest text-stone-500 dark:text-slate-400 mb-3">
                  Filosofi Unsur Logo
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 border-t border-stone-200 dark:border-slate-800 pt-3 text-xs text-stone-600 dark:text-slate-300 leading-relaxed">
                  <div>
                    <span className="font-semibold text-stone-900 dark:text-white">Perisai Segi Delapan</span>
                    {' — '}Melambangkan 8 penjuru mata angin dan keteguhan menjaga kebenaran jurnalistik.
                  </div>
                  <div>
                    <span className="font-semibold text-stone-900 dark:text-white">Pena &amp; Surya Emas</span>
                    {' — '}Pena bermakna jurnalisme independen; cahaya terbit melambangkan kabar Indonesia yang mencerahkan.
                  </div>
                  <div>
                    <span className="font-semibold text-stone-900 dark:text-white">Busur &amp; Tiga Ombak</span>
                    {' — '}Simbol keterhubungan barat, tengah, dan timur Indonesia dalam satu wadah maritim dan budaya.
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Latest Wire Strip */}
      <div className="border-b border-stone-200 dark:border-slate-800 pb-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 text-xs">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 min-w-0">
          <span className="font-mono-code font-bold uppercase tracking-widest text-rose-700 dark:text-rose-400 shrink-0">
            WARTA INDONESIA HARI INI
          </span>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-stone-700 dark:text-slate-300">
            {(liveArticles.length > 0 ? liveArticles : publishedEditorial).slice(0, 3).map((item, idx) => (
              <React.Fragment key={item.id}>
                {idx > 0 && <span className="text-stone-300 dark:text-slate-700 hidden sm:inline">·</span>}
                <button
                  type="button"
                  onClick={() => onSelectArticle(item)}
                  className="hover:text-[#6f2282] dark:hover:text-purple-300 font-medium text-left line-clamp-1 cursor-pointer"
                >
                  {item.title}
                </button>
              </React.Fragment>
            ))}
          </div>
        </div>

        {liveUpdatedLabel && (
          <span className="text-[11px] font-medium text-stone-500 dark:text-slate-400 shrink-0 tabular-nums">
            Diperbarui: {liveUpdatedLabel}
          </span>
        )}
      </div>

      {!leadArticle ? (
        <div className="rounded-2xl border border-dashed border-stone-300 dark:border-slate-700 p-10 text-center text-sm text-stone-500 dark:text-slate-400">
          Belum ada berita yang cocok dengan filter atau kata kunci pencarian tersebut.
        </div>
      ) : (
        <>
          {/* TIER 1: LEAD HEADLINE STORY */}
          <article className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch rounded-2xl bg-white/95 dark:bg-slate-900/95 border border-stone-200/90 dark:border-slate-800 overflow-hidden shadow-sm">
            <div className="lg:col-span-7 relative min-h-[240px] sm:min-h-[320px] bg-stone-900 overflow-hidden group">
              <img
                src={leadArticle.coverImage}
                alt={leadArticle.title}
                referrerPolicy="no-referrer"
                onError={handleImgError}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />
              <div className="absolute bottom-3.5 left-4 right-4 text-[11px] font-medium text-stone-200">
                {leadArticle.imageCaption || `${leadArticle.cityDateline} — Dokumentasi Nusantara Satu Negeri`}
              </div>
            </div>

            <div className="lg:col-span-5 p-5 sm:p-7 flex flex-col justify-between space-y-4">
              <div className="space-y-3">
                <p className="text-[11px] font-bold uppercase tracking-widest text-[#6f2282] dark:text-purple-300">
                  BERITA UTAMA · {leadArticle.category} · {leadArticle.cityDateline}
                </p>

                <button
                  type="button"
                  onClick={() => onSelectArticle(leadArticle)}
                  className="text-left block group cursor-pointer"
                >
                  <h3 className="font-editorial-serif text-xl sm:text-2xl font-bold text-stone-900 dark:text-white leading-snug group-hover:text-[#6f2282] dark:group-hover:text-purple-300 transition-colors">
                    {leadArticle.title}
                  </h3>
                </button>

                <p className="font-editorial-body text-sm text-stone-600 dark:text-slate-300 leading-relaxed">
                  {leadArticle.summary}
                </p>
              </div>

              <div className="pt-4 border-t border-stone-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
                <div className="text-xs text-stone-500 dark:text-slate-400 space-y-0.5">
                  <p className="font-semibold text-stone-700 dark:text-slate-200 inline-flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5 text-[#6f2282] dark:text-purple-300" />
                    <span>{leadArticle.author}</span>
                  </p>
                  <p className="tabular-nums">
                    {leadArticle.publishedDate} · {leadArticle.readMinutes} menit baca
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => onSelectArticle(leadArticle)}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0284c7] dark:text-sky-400 hover:underline cursor-pointer shrink-0"
                >
                  <span>Baca Laporan Lengkap</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </article>

          {/* TIER 2: SECONDARY FEATURE CARDS */}
          {secondaryArticles.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {(isFullscreen ? secondaryArticles : secondaryArticles.slice(0, 6)).map((item) => (
                <article
                  key={item.id}
                  className="rounded-2xl bg-white/95 dark:bg-slate-900/95 border border-stone-200/80 dark:border-slate-800 overflow-hidden shadow-2xs flex flex-col justify-between group hover:border-purple-300 dark:hover:border-purple-700 transition-all"
                >
                  <div>
                    <button
                      type="button"
                      onClick={() => onSelectArticle(item)}
                      className="block w-full aspect-[16/10] bg-stone-900 overflow-hidden cursor-pointer"
                    >
                      <img
                        src={item.coverImage}
                        alt={item.title}
                        referrerPolicy="no-referrer"
                        onError={handleImgError}
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    </button>

                    <div className="p-5 space-y-2.5">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-[#6f2282] dark:text-purple-300">
                        {item.category} · {item.cityDateline}
                      </p>
                      <button
                        type="button"
                        onClick={() => onSelectArticle(item)}
                        className="text-left block cursor-pointer"
                      >
                        <h3 className="font-editorial-serif text-base sm:text-lg font-bold text-stone-900 dark:text-white leading-snug group-hover:text-[#6f2282] dark:group-hover:text-purple-300 transition-colors line-clamp-3">
                          {item.title}
                        </h3>
                      </button>
                      <p className="text-xs sm:text-sm text-stone-600 dark:text-slate-300 line-clamp-3 leading-relaxed">
                        {item.summary}
                      </p>
                    </div>
                  </div>

                  <div className="px-5 py-3.5 border-t border-stone-100 dark:border-slate-800 flex items-center justify-between gap-2 text-xs text-stone-500 dark:text-slate-400">
                    <span className="inline-flex items-center gap-1 tabular-nums truncate">
                      <Clock className="w-3 h-3 shrink-0" />
                      {item.publishedDate}
                    </span>
                    <button
                      type="button"
                      onClick={() => onSelectArticle(item)}
                      className="inline-flex items-center gap-1 font-bold text-[#0284c7] dark:text-sky-400 hover:underline shrink-0 cursor-pointer"
                    >
                      <span>Baca</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}

          {/* TIER 3: INDEKS BERITA NASIONAL & LIVE WIRE INDONESIA HARI INI */}
          {!isFullscreen && secondaryArticles.length > 6 && (
            <div className="rounded-2xl bg-[#FBF9F5] dark:bg-slate-900/90 border border-stone-200 dark:border-slate-800 p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <h3 className="font-editorial-serif text-lg font-bold text-stone-900 dark:text-white flex items-center gap-2">
                  <Globe className="w-4 h-4 text-[#0284c7]" />
                  <span>Indeks Kabar Nasional &amp; Berita Indonesia Hari Ini</span>
                </h3>
                <button
                  type="button"
                  onClick={() => setPortalOpen(true)}
                  className="text-xs font-bold text-[#0284c7] dark:text-sky-400 hover:underline cursor-pointer"
                >
                  Lihat Semua ({filteredArticles.length} Berita) →
                </button>
              </div>
              <div className="divide-y divide-stone-200 dark:divide-slate-800">
                {secondaryArticles.slice(6, 12).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onSelectArticle(item)}
                    className="w-full py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-left group cursor-pointer"
                  >
                    <div className="min-w-0">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-stone-500 dark:text-slate-400">
                        {item.category} · {item.cityDateline} · {item.publishedDate}
                      </p>
                      <p className="mt-0.5 font-editorial-serif text-sm sm:text-base font-bold text-stone-900 dark:text-white group-hover:text-[#6f2282] dark:group-hover:text-purple-300 transition-colors">
                        {item.title}
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#0284c7] dark:text-sky-400 shrink-0">
                      <span>Selengkapnya</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Direct Live Wire Showcase if category is 'Semua' and live articles exist separately */}
          {!isFullscreen && categoryFilter === 'Semua' && liveArticles.length > 0 && (
            <div className="rounded-2xl bg-white/90 dark:bg-slate-900/90 border border-stone-200 dark:border-slate-800 p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <h3 className="font-editorial-serif text-base sm:text-lg font-bold text-stone-900 dark:text-white flex items-center gap-2">
                  <Newspaper className="w-4 h-4 text-[#6f2282] dark:text-purple-300" />
                  <span>Kanal Berita Indonesia Terkini (Live ANTARA News)</span>
                </h3>
                <button
                  type="button"
                  onClick={() => setCategoryFilter('Indonesia Hari Ini')}
                  className="text-xs font-bold text-[#6f2282] dark:text-purple-300 hover:underline cursor-pointer"
                >
                  Filter Khusus Indonesia Hari Ini →
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {liveArticles.slice(0, 6).map((liveItem) => (
                  <button
                    key={liveItem.id}
                    type="button"
                    onClick={() => onSelectArticle(liveItem)}
                    className="rounded-xl border border-stone-200/80 dark:border-slate-800 bg-[#FBF9F5] dark:bg-slate-800/40 hover:border-purple-300 p-3 flex items-start gap-3 text-left transition-colors cursor-pointer group"
                  >
                    <img
                      src={liveItem.coverImage}
                      alt={liveItem.title}
                      referrerPolicy="no-referrer"
                      onError={handleImgError}
                      className="w-20 h-16 rounded-lg object-cover shrink-0 bg-stone-200"
                    />
                    <div className="min-w-0">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-[#0284c7] dark:text-sky-400">
                        {liveItem.publishedDate} · {liveItem.category}
                      </p>
                      <p className="mt-0.5 font-editorial-serif text-xs sm:text-sm font-bold text-stone-900 dark:text-white group-hover:text-[#6f2282] dark:group-hover:text-purple-300 line-clamp-2">
                        {liveItem.title}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );

  return (
    <>
      <section id="berita" className="max-w-6xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
        <div className="rounded-3xl bg-[#FBF9F5]/95 dark:bg-slate-950/90 border border-stone-200/90 dark:border-slate-800 p-6 sm:p-9 shadow-sm">
          {renderNewsroomBody(false)}
        </div>
      </section>

      {/* FULLSCREEN NATIONAL PORTAL OVERLAY MODE FOR NUSANTARA SATU NEGERI */}
      {portalOpen && (
        <div
          className="fixed inset-0 z-40 bg-[#FBF9F5] dark:bg-slate-950 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-label="Portal Nusantara Satu Negeri"
        >
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-10">
            {renderNewsroomBody(true)}
          </div>
        </div>
      )}
    </>
  );
}
