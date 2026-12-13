import React, { useEffect, useState } from 'react';
import { Check, Copy, Download, FileText, Loader2, MessageCircle, Send, X } from 'lucide-react';
import { COMPANY_INFO } from '../data/companyData';
import { submitClientMessage } from '../lib/cmsService';

export interface BriefDraft {
  picName: string;
  organization: string;
  contact: string;
  eventType: string;
  scale: string;
  location: string;
  targetDate: string;
  needs: string[];
  notes: string;
}

const DEFAULT_DRAFT: BriefDraft = {
  picName: '',
  organization: '',
  contact: '',
  eventType: 'MICE / Seminar / Konferensi',
  scale: '100 – 500 Peserta',
  location: '',
  targetDate: '',
  needs: ['Konsep & Rundown Acara', 'RAB & Kelengkapan Tender'],
  notes: '',
};

const NEED_OPTIONS = [
  'Konsep & Rundown Acara',
  'Panggung, Rigging & Lighting',
  'Sound System & Multimedia LED',
  'Talent, Artis & MC Profesional',
  'Dokumentasi Video Multi-Cam',
  'RAB & Kelengkapan Tender',
];

const EVENT_TYPES = [
  'MICE / Seminar / Konferensi',
  'Festival Budaya / Konser Musik',
  'Exhibition / Expo / Bazar UMKM',
  'Product Launching / Grand Opening',
  'Company / Customer Gathering',
  'Produksi Video & Profil Perusahaan',
];

const SCALE_OPTIONS = [
  '< 100 Peserta (Eksklusif / Rapat)',
  '100 – 500 Peserta (Seminar / Gathering)',
  '500 – 2.500 Peserta (Konferensi / Expo)',
  '2.500 – 25.000+ Pengunjung (Festival / Konser)',
];

const STORAGE_KEY = 'ban_event_brief_draft_v1';

interface BriefProposalModalProps {
  isOpen: boolean;
  onClose: () => void;
  preselectedTopic?: string;
  brandName?: string;
  whatsappNumber?: string;
  whatsappDisplay?: string;
}

export function BriefProposalModal({
  isOpen,
  onClose,
  preselectedTopic,
  brandName = COMPANY_INFO.name,
  whatsappNumber = COMPANY_INFO.whatsappNumber,
  whatsappDisplay = COMPANY_INFO.whatsappDisplay,
}: BriefProposalModalProps) {
  const [draft, setDraft] = useState<BriefDraft>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return { ...DEFAULT_DRAFT, ...JSON.parse(saved) };
    } catch {
      // ignore storage errors
    }
    return DEFAULT_DRAFT;
  });

  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [savedToInbox, setSavedToInbox] = useState(false);
  const [copied, setCopied] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (preselectedTopic) {
      setDraft((prev) => ({
        ...prev,
        notes: prev.notes
          ? prev.notes
          : `Tertarik kolaborasi terkait: ${preselectedTopic}`,
      }));
    }
  }, [preselectedTopic]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(draft));
    } catch {
      // ignore storage errors
    }
  }, [draft]);

  if (!isOpen) return null;

  const toggleNeed = (item: string) => {
    setDraft((prev) => ({
      ...prev,
      needs: prev.needs.includes(item)
        ? prev.needs.filter((n) => n !== item)
        : [...prev.needs, item],
    }));
  };

  const formatSummaryText = () => {
    const needsText = draft.needs.length > 0 ? draft.needs.join(', ') : '-';
    return [
      `BRIEF KERJA SAMA EVENT — ${brandName}`,
      `==========================================`,
      `Nama PIC        : ${draft.picName || '-'}`,
      `Instansi/Perush.: ${draft.organization || '-'}`,
      `Kontak (WA/Email): ${draft.contact || '-'}`,
      `Jenis Acara     : ${draft.eventType}`,
      `Estimasi Skala  : ${draft.scale}`,
      `Lokasi Rencana  : ${draft.location || 'Akan didiskusikan'}`,
      `Tanggal / Bulan : ${draft.targetDate || 'Fleksibel'}`,
      `Kebutuhan Utama : ${needsText}`,
      `Catatan Tambahan: ${draft.notes || '-'}`,
      `==========================================`,
      `Mohon bantuannya untuk penjadwalan konsultasi awal & estimasi RAB.`,
    ].join('\n');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.picName.trim() || !draft.organization.trim() || !draft.contact.trim()) {
      setErrorMsg('Mohon lengkapi Nama PIC, Instansi/Perusahaan, dan Nomor WA atau Email.');
      return;
    }
    setErrorMsg('');
    setSubmitting(true);
    try {
      await submitClientMessage({
        picName: draft.picName,
        organization: draft.organization,
        contact: draft.contact,
        eventType: draft.eventType,
        scale: draft.scale,
        location: draft.location,
        targetDate: draft.targetDate,
        needs: draft.needs,
        notes: draft.notes,
        source: 'brief_modal',
      });
      setSavedToInbox(true);
    } catch {
      setSavedToInbox(false);
    } finally {
      setSubmitting(false);
      setSubmitted(true);
    }
  };

  const handleWhatsAppSend = () => {
    const text = encodeURIComponent(formatSummaryText());
    window.open(`https://wa.me/${whatsappNumber}?text=${text}`, '_blank', 'noopener,noreferrer');
  };

  const handleCopySummary = async () => {
    try {
      await navigator.clipboard.writeText(formatSummaryText());
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      // fallback
    }
  };

  const handleDownloadBrief = () => {
    const blob = new Blob([formatSummaryText()], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Brief-Event-${(draft.organization || 'Klien').replace(/\s+/g, '-')}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-sm p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="brief-modal-title"
    >
      <div className="relative w-full max-w-2xl rounded-2xl bg-white dark:bg-slate-900 border border-purple-100 dark:border-slate-800 shadow-2xl overflow-hidden my-8">
        <div className="ban-top-banner px-6 py-4 border-b border-purple-100/80 dark:border-slate-800 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#6f2282] text-white flex items-center justify-center shrink-0">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h3 id="brief-modal-title" className="text-lg font-bold text-slate-900 dark:text-white">
                Ajukan Brief &amp; Permintaan Proposal
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-300">
                Konsultasi konsep awal &amp; penyusunan RAB transparan tanpa biaya
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-white/80 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white flex items-center justify-center border border-slate-200 dark:border-slate-700 cursor-pointer"
            aria-label="Tutup jendela brief"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 max-h-[78vh] overflow-y-auto">
          {!submitted ? (
            <form onSubmit={handleSubmit} className="space-y-4">
              {errorMsg && (
                <div className="rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 px-4 py-3 text-sm text-rose-700 dark:text-rose-300">
                  {errorMsg}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    Nama Lengkap / PIC *
                  </label>
                  <input
                    type="text"
                    value={draft.picName}
                    onChange={(e) => setDraft({ ...draft, picName: e.target.value })}
                    placeholder="Contoh: Ibu Rina Pratama"
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-800 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    Instansi / BUMN / Perusahaan *
                  </label>
                  <input
                    type="text"
                    value={draft.organization}
                    onChange={(e) => setDraft({ ...draft, organization: e.target.value })}
                    placeholder="Contoh: Kemenparekraf / PT Bank ..."
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-800 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    Nomor WhatsApp / Email Aktif *
                  </label>
                  <input
                    type="text"
                    value={draft.contact}
                    onChange={(e) => setDraft({ ...draft, contact: e.target.value })}
                    placeholder="0812-xxxx-xxxx / email@instansi.go.id"
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-800 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    Jenis Acara
                  </label>
                  <select
                    value={draft.eventType}
                    onChange={(e) => setDraft({ ...draft, eventType: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-800 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                  >
                    {EVENT_TYPES.map((type) => (
                      <option key={type} value={type}>
                        {type}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    Estimasi Skala Peserta
                  </label>
                  <select
                    value={draft.scale}
                    onChange={(e) => setDraft({ ...draft, scale: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-800 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                  >
                    {SCALE_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    Kota / Lokasi Acara
                  </label>
                  <input
                    type="text"
                    value={draft.location}
                    onChange={(e) => setDraft({ ...draft, location: e.target.value })}
                    placeholder="Jakarta, Lampung, Bali..."
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-800 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    Perkiraan Waktu
                  </label>
                  <input
                    type="text"
                    value={draft.targetDate}
                    onChange={(e) => setDraft({ ...draft, targetDate: e.target.value })}
                    placeholder="Contoh: Agustus 2026"
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-800 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                  />
                </div>
              </div>

              <div>
                <span className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
                  Kebutuhan Layanan Utama
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {NEED_OPTIONS.map((option) => {
                    const active = draft.needs.includes(option);
                    return (
                      <button
                        key={option}
                        type="button"
                        onClick={() => toggleNeed(option)}
                        className={`flex items-center gap-2.5 rounded-xl px-3.5 py-2 text-xs font-medium text-left border transition-colors cursor-pointer ${
                          active
                            ? 'bg-purple-50 dark:bg-purple-950/50 border-purple-300 dark:border-purple-700 text-[#6f2282] dark:text-purple-200'
                            : 'bg-white dark:bg-slate-800/70 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-purple-200'
                        }`}
                      >
                        <span
                          className={`w-4 h-4 rounded flex items-center justify-center shrink-0 ${
                            active
                              ? 'bg-[#6f2282] text-white'
                              : 'border border-slate-300 dark:border-slate-600'
                          }`}
                        >
                          {active && <Check className="w-3 h-3" />}
                        </span>
                        <span>{option}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Catatan Khusus / Gambaran Konsep
                </label>
                <textarea
                  rows={3}
                  value={draft.notes}
                  onChange={(e) => setDraft({ ...draft, notes: e.target.value })}
                  placeholder="Tuliskan kebutuhan tender, spesifikasi panggung, jumlah booth, atau target output acara..."
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-800 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100 dark:border-slate-800">
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Pesan otomatis terkirim ke kotak masuk tim kami.
                </p>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#7e22ce] to-[#9333ea] hover:from-[#6b21a8] hover:to-[#7e22ce] text-white px-6 py-2.5 text-sm font-semibold shadow-sm cursor-pointer disabled:opacity-60"
                >
                  {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                  <span>{submitting ? 'Mengirim Brief...' : 'Kirim Brief & Siapkan Ringkasan'}</span>
                </button>
              </div>
            </form>
          ) : (
            <div className="space-y-4">
              <div className="rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 p-4 flex items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-emerald-600 text-white flex items-center justify-center shrink-0">
                  <Check className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-emerald-900 dark:text-emerald-200">
                    {savedToInbox
                      ? `Brief Tersimpan di Kotak Masuk ${brandName}`
                      : `Brief Anda Siap Dikirim ke Tim ${brandName}`}
                  </h4>
                  <p className="text-xs text-emerald-700 dark:text-emerald-300 mt-0.5">
                    Klik tombol WhatsApp di bawah untuk respons instan bersama tim kami ({whatsappDisplay}).
                  </p>
                </div>
              </div>

              <pre className="rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-4 text-xs font-mono-code text-slate-700 dark:text-slate-300 whitespace-pre-wrap leading-relaxed overflow-x-auto">
                {formatSummaryText()}
              </pre>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setSubmitted(false)}
                  className="rounded-full border border-slate-200 dark:border-slate-700 px-4 py-2 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                >
                  Ubah Data Brief
                </button>

                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={handleCopySummary}
                    className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 cursor-pointer"
                  >
                    {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copied ? 'Tersalin' : 'Salin Teks'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleDownloadBrief}
                    className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Unduh .TXT</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleWhatsAppSend}
                    className="inline-flex items-center gap-2 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-2.5 text-xs font-semibold shadow-sm cursor-pointer"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>Kirim via WhatsApp Sekarang</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
