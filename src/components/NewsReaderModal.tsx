import React, { useState } from 'react';
import {
  ArrowRight,
  Check,
  Clock,
  Copy,
  ExternalLink,
  FileText,
  MapPin,
  Share2,
  User,
  X,
} from 'lucide-react';
import { NewsArticleItem } from '../data/companyData';
import { NusantaraSatuLogo } from './NusantaraSatuLogo';

interface NewsReaderModalProps {
  article: NewsArticleItem | null;
  relatedArticles: NewsArticleItem[];
  brandName: string;
  onClose: () => void;
  onSelectArticle: (article: NewsArticleItem) => void;
  onCollaborate: (topic: string) => void;
}

export function NewsReaderModal({
  article,
  relatedArticles,
  brandName,
  onClose,
  onSelectArticle,
  onCollaborate,
}: NewsReaderModalProps) {
  const [copiedLink, setCopiedLink] = useState(false);

  if (!article) return null;

  const blocks = article.content
    .split(/\n\s*\n/)
    .map((b) => b.trim())
    .filter(Boolean);

  const shareText = `${article.title}\n\nBaca selengkapnya di NUSANTARA SATU NEGERI — ${brandName}`;
  const shareUrl =
    article.sourceUrl ||
    (typeof window !== 'undefined' ? `${window.location.origin}${window.location.pathname}#berita` : '');

  const handleCopyShare = async () => {
    try {
      await navigator.clipboard.writeText(`${article.title} — ${shareUrl}`);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  let renderedParagraphIndex = 0;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 backdrop-blur-sm p-2 sm:p-5 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="news-reader-title"
    >
      <div className="relative w-full max-w-4xl max-h-[92vh] rounded-2xl bg-[#FBF9F5] dark:bg-slate-900 border border-stone-200 dark:border-slate-800 shadow-2xl flex flex-col overflow-hidden">
        {/* Top Masthead Bar */}
        <div className="px-5 sm:px-7 py-3.5 border-b border-stone-200 dark:border-slate-800 bg-white/95 dark:bg-slate-950/90 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <NusantaraSatuLogo size="xs" />
            <span className="font-editorial-serif font-extrabold text-sm sm:text-base tracking-tight text-stone-900 dark:text-white truncate">
              NUSANTARA SATU NEGERI
            </span>
            <span className="hidden sm:inline text-xs text-stone-400">·</span>
            <span className="hidden sm:inline text-xs font-medium text-stone-500 dark:text-slate-400 truncate">
              Media Resmi {brandName}
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <a
              href={`https://wa.me/?text=${encodeURIComponent(`${shareText}\n${shareUrl}`)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 px-3 py-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100"
              title="Bagikan ke WhatsApp"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Bagikan WA</span>
            </a>
            <button
              type="button"
              onClick={handleCopyShare}
              className="inline-flex items-center gap-1.5 rounded-full border border-stone-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-1.5 text-xs font-semibold text-stone-700 dark:text-slate-200 hover:border-purple-300 cursor-pointer"
            >
              {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              <span className="hidden sm:inline">{copiedLink ? 'Tersalin' : 'Salin Info'}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-full border border-stone-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-stone-700 dark:text-slate-200 flex items-center justify-center hover:bg-stone-100 cursor-pointer"
              aria-label="Tutup berita"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Scrollable Editorial Article Body */}
        <div className="flex-1 overflow-y-auto px-5 sm:px-10 py-7 sm:py-9 space-y-7">
          <header className="max-w-2xl mx-auto space-y-4">
            {/* Unboxed editorial kicker line */}
            <p className="text-xs font-semibold uppercase tracking-widest text-[#6f2282] dark:text-purple-300 flex flex-wrap items-center gap-x-2 gap-y-1">
              <span>{article.category}</span>
              <span className="text-stone-400">·</span>
              <span className="inline-flex items-center gap-1 text-stone-600 dark:text-slate-300">
                <MapPin className="w-3 h-3" />
                {article.cityDateline}
              </span>
              <span className="text-stone-400">·</span>
              <span className="text-stone-500 dark:text-slate-400">{article.publishedDate}</span>
            </p>

            <h1
              id="news-reader-title"
              className="font-editorial-serif text-2xl sm:text-4xl font-bold text-stone-900 dark:text-white leading-[1.2] tracking-tight"
            >
              {article.title}
            </h1>

            <p className="font-editorial-body text-base sm:text-lg text-stone-600 dark:text-slate-300 leading-relaxed">
              {article.summary}
            </p>

            <div className="pt-3 border-t border-stone-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs text-stone-500 dark:text-slate-400">
              <span className="inline-flex items-center gap-1.5 font-medium text-stone-700 dark:text-slate-200">
                <User className="w-3.5 h-3.5 text-[#6f2282] dark:text-purple-300" />
                Oleh {article.author}
              </span>
              <span className="inline-flex items-center gap-1.5 tabular-nums">
                <Clock className="w-3.5 h-3.5" />
                Estimasi baca {article.readMinutes} menit
              </span>
            </div>
          </header>

          {/* Hero Photograph + Figure Caption */}
          <figure className="max-w-3xl mx-auto">
            <div className="rounded-xl overflow-hidden bg-stone-200 dark:bg-slate-800 border border-stone-200 dark:border-slate-700 aspect-[16/9]">
              <img
                src={article.coverImage}
                alt={article.title}
                referrerPolicy="no-referrer"
                onError={(e) => {
                  const target = e.currentTarget;
                  if (!target.src.includes('/assets/portfolio/forum-auditorium.jpg')) {
                    target.src = '/assets/portfolio/forum-auditorium.jpg';
                  }
                }}
                className="w-full h-full object-cover"
              />
            </div>
            {article.imageCaption && (
              <figcaption className="mt-2.5 text-xs font-editorial-body italic text-stone-500 dark:text-slate-400 leading-relaxed">
                {article.imageCaption}
              </figcaption>
            )}
          </figure>

          {/* Editorial Prose Column (65-75ch optimal line measure) */}
          <article className="max-w-2xl mx-auto space-y-5">
            {blocks.map((block, idx) => {
              if (block.startsWith('## ')) {
                return (
                  <h2
                    key={idx}
                    className="font-editorial-serif text-xl sm:text-2xl font-bold text-stone-900 dark:text-white pt-3"
                  >
                    {block.replace(/^##\s+/, '')}
                  </h2>
                );
              }
              const isLeadParagraph = renderedParagraphIndex === 0;
              renderedParagraphIndex += 1;
              return (
                <p
                  key={idx}
                  className={`font-editorial-body text-[15px] sm:text-[17px] text-stone-800 dark:text-slate-200 leading-[1.85] ${
                    isLeadParagraph
                      ? 'first-letter:font-editorial-serif first-letter:text-5xl first-letter:font-bold first-letter:float-left first-letter:mr-3 first-letter:mt-1 first-letter:leading-none first-letter:text-[#6f2282] dark:first-letter:text-purple-300'
                      : ''
                  }`}
                >
                  {block}
                </p>
              );
            })}

            {article.sourceUrl && (
              <div className="rounded-xl bg-stone-100/80 dark:bg-slate-800/70 border border-stone-200 dark:border-slate-700 p-4 flex flex-wrap items-center justify-between gap-3">
                <div className="text-xs text-stone-600 dark:text-slate-300">
                  <p className="font-bold text-stone-900 dark:text-white">
                    Sumber Berita Nasional: {article.sourceLabel || 'Kantor Berita Nasional'}
                  </p>
                  <p className="mt-0.5">Terhubung langsung dengan kabar Indonesia hari ini.</p>
                </div>
                <a
                  href={article.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full bg-stone-900 dark:bg-white text-white dark:text-slate-900 px-4 py-2 text-xs font-semibold hover:bg-[#6f2282] dark:hover:bg-purple-200 transition-colors"
                >
                  <span>Baca Naskah Asli</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            )}

            {article.tags && article.tags.length > 0 && (
              <div className="pt-5 border-t border-stone-200 dark:border-slate-800 text-xs text-stone-500 dark:text-slate-400 flex flex-wrap items-center gap-x-4 gap-y-1">
                <span className="font-semibold uppercase tracking-wider text-stone-700 dark:text-slate-300">
                  Topik:
                </span>
                {article.tags.map((tag) => (
                  <span key={tag} className="font-medium text-[#6f2282] dark:text-purple-300">
                    #{tag.replace(/\s+/g, '')}
                  </span>
                ))}
              </div>
            )}

            {/* Editorial Collaboration CTA Box */}
            <div className="mt-6 rounded-2xl bg-white dark:bg-slate-800/70 border border-stone-200 dark:border-slate-700 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#6f2282] dark:text-purple-300">
                  Layanan &amp; Liputan Resmi {brandName}
                </p>
                <p className="mt-1 text-sm font-semibold text-stone-900 dark:text-white">
                  Ingin menyelenggarakan event atau publikasi nasional serupa untuk instansi Anda?
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onCollaborate(`Kolaborasi Terkait Berita: ${article.title.slice(0, 60)}`);
                }}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#7e22ce] to-[#9333ea] hover:from-[#6b21a8] hover:to-[#7e22ce] text-white px-5 py-2.5 text-xs font-semibold shadow-sm shrink-0 cursor-pointer"
              >
                <FileText className="w-3.5 h-3.5" />
                <span>Diskusikan Kerja Sama</span>
              </button>
            </div>
          </article>

          {/* Related Dispatches */}
          {relatedArticles.length > 0 && (
            <section className="max-w-3xl mx-auto pt-6 border-t border-stone-200 dark:border-slate-800">
              <h3 className="font-editorial-serif text-lg font-bold text-stone-900 dark:text-white mb-4">
                Berita Lainnya di NUSANTARA SATU NEGERI
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {relatedArticles.slice(0, 4).map((rel) => (
                  <button
                    key={rel.id}
                    type="button"
                    onClick={() => onSelectArticle(rel)}
                    className="text-left rounded-xl bg-white dark:bg-slate-800/60 border border-stone-200 dark:border-slate-700 hover:border-purple-300 dark:hover:border-purple-700 p-4 transition-colors cursor-pointer group"
                  >
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-[#6f2282] dark:text-purple-300">
                      {rel.category} · {rel.publishedDate}
                    </p>
                    <p className="mt-1 font-editorial-serif text-sm font-bold text-stone-900 dark:text-white group-hover:text-[#6f2282] dark:group-hover:text-purple-300 line-clamp-2">
                      {rel.title}
                    </p>
                    <span className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-[#0284c7] dark:text-sky-400">
                      <span>Baca berita</span>
                      <ArrowRight className="w-3 h-3" />
                    </span>
                  </button>
                ))}
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
