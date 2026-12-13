import { Download, ExternalLink, ShieldAlert, X } from 'lucide-react';
import { OfficialDocument } from '../data/companyData';

interface PdfPreviewModalProps {
  document: OfficialDocument | null;
  onClose: () => void;
}

export function PdfPreviewModal({ document: doc, onClose }: PdfPreviewModalProps) {
  if (!doc) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-sm p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pdf-modal-title"
    >
      <div className="relative w-full max-w-5xl h-[88vh] rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col overflow-hidden">
        <div className="ban-top-banner px-5 py-3.5 border-b border-purple-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 id="pdf-modal-title" className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
              {doc.title}
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-300">{doc.meta}</p>
          </div>
          <div className="flex items-center gap-2">
            <a
              href={doc.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-3.5 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Buka Tab Baru</span>
            </a>
            <a
              href={doc.url}
              download={doc.fileName}
              className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#7e22ce] to-[#9333ea] text-white px-4 py-1.5 text-xs font-semibold shadow-sm"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Unduh PDF</span>
            </a>
            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-white/80 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 flex items-center justify-center cursor-pointer"
              aria-label="Tutup pratinjau dokumen"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {doc.hasPrivacyNotice && (
          <div className="bg-amber-50 dark:bg-amber-950/40 border-b border-amber-200 dark:border-amber-800 px-5 py-2.5 flex items-center gap-2.5 text-xs text-amber-900 dark:text-amber-200">
            <ShieldAlert className="w-4 h-4 shrink-0 text-amber-600 dark:text-amber-400" />
            <span>
              Dokumen arsip lengkap untuk keperluan verifikasi pengadaan &amp; tender resmi klien/instansi. Dilarang menyebarluaskan data pribadi pengurus di luar keperluan administrasi kerja sama.
            </span>
          </div>
        )}

        <div className="flex-1 bg-slate-100 dark:bg-slate-950">
          <iframe
            src={doc.url}
            title={doc.title}
            className="w-full h-full border-0"
          />
        </div>
      </div>
    </div>
  );
}
