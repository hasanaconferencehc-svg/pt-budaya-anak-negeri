import { CheckCircle2, MapPin, MessageCircle, X } from 'lucide-react';
import { useState } from 'react';
import { PortfolioItem } from '../data/companyData';

interface PortfolioModalProps {
  item: PortfolioItem | null;
  onClose: () => void;
  onRequestSimilar: (topic: string) => void;
}

export function PortfolioModal({ item, onClose, onRequestSimilar }: PortfolioModalProps) {
  const [activePhotoIndex, setActivePhotoIndex] = useState(0);

  if (!item) return null;

  const photos = item.gallery.length > 0 ? item.gallery : [item.image];
  const currentPhoto = photos[activePhotoIndex % photos.length] || item.image;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 backdrop-blur-sm p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="portfolio-modal-title"
    >
      <div className="relative w-full max-w-3xl rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden my-8">
        <div className="relative aspect-[16/9] bg-slate-900 overflow-hidden">
          <img
            src={currentPhoto}
            alt={item.title}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />
          <button
            type="button"
            onClick={onClose}
            className="absolute top-4 right-4 w-9 h-9 rounded-full bg-black/50 hover:bg-black/75 text-white flex items-center justify-center backdrop-blur-sm cursor-pointer"
            aria-label="Tutup detail portofolio"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="absolute bottom-4 left-5 right-5">
            <p className="text-xs font-semibold text-amber-300">
              {item.category} · {item.year} · {item.scale}
            </p>
            <h3 id="portfolio-modal-title" className="text-xl sm:text-2xl font-bold text-white mt-1">
              {item.title}
            </h3>
          </div>
        </div>

        {photos.length > 1 && (
          <div className="flex items-center gap-2 px-6 pt-4">
            {photos.map((photo, idx) => (
              <button
                key={photo}
                type="button"
                onClick={() => setActivePhotoIndex(idx)}
                className={`h-14 w-24 rounded-lg overflow-hidden border-2 transition-all cursor-pointer ${
                  idx === activePhotoIndex % photos.length
                    ? 'border-[#7e22ce] shadow-sm'
                    : 'border-transparent opacity-70 hover:opacity-100'
                }`}
              >
                <img src={photo} alt={`${item.title} foto ${idx + 1}`} className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        )}

        <div className="p-6 space-y-5">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600 dark:text-slate-300">
            <span className="font-semibold text-[#6f2282] dark:text-purple-300">{item.client}</span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
              {item.location}
            </span>
          </div>

          <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">{item.description}</p>

          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2.5">
              Lingkup Pekerjaan &amp; Produksi
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {item.deliverables.map((deliv) => (
                <div
                  key={deliv}
                  className="flex items-start gap-2 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700/70 px-3.5 py-2.5 text-xs font-medium text-slate-700 dark:text-slate-200"
                >
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                  <span>{deliv}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="rounded-full border border-slate-200 dark:border-slate-700 px-4 py-2 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
            >
              Tutup
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                onRequestSimilar(item.title);
              }}
              className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#7e22ce] to-[#9333ea] text-white px-5 py-2.5 text-xs font-semibold shadow-sm cursor-pointer"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span>Ajukan Konsep Acara Serupa</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
