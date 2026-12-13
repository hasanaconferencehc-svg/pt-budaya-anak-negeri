import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import {
  AlertTriangle,
  ArrowRight,
  Building2,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Copy,
  Download,
  Eye,
  FileCheck2,
  FileText,
  Handshake,
  Loader2,
  Lock,
  LogOut,
  Mail,
  MapPin,
  MessageCircle,
  Moon,
  Phone,
  Search,
  Send,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Sun,
  Users,
} from 'lucide-react';
import { BrandLogo } from './components/BrandLogo';
import { BriefProposalModal } from './components/BriefProposalModal';
import { MapsSection } from './components/MapsSection';
import { NewsReaderModal } from './components/NewsReaderModal';
import { NewsSection } from './components/NewsSection';
import { OwnerAuthModal } from './components/OwnerAuthModal';
import { DashboardTab, OwnerDashboardModal } from './components/OwnerDashboardModal';
import { PdfPreviewModal } from './components/PdfPreviewModal';
import { PortfolioModal } from './components/PortfolioModal';
import {
  COLLABORATION_PILLARS,
  COMPANY_INFO,
  DEFAULT_DOCUMENTS,
  DEFAULT_KBLI_LIST,
  DEFAULT_LEGAL_RECORDS,
  DEFAULT_NEWS_ARTICLES,
  DEFAULT_PORTFOLIO_ITEMS,
  DEFAULT_SERVICES,
  DEFAULT_SITE_CONTENT,
  KbliItem,
  LegalRecord,
  MapPinItem,
  NewsArticleItem,
  OfficialDocument,
  PortfolioItem,
  ServiceItem,
  SiteContentConfig,
} from './data/companyData';
import { loadPublicCmsData, submitClientMessage } from './lib/cmsService';
import { OWNER_EMAIL, auth, signOut } from './lib/firebase';

type ServiceFilter = 'Semua' | 'MICE & Korporat' | 'Konser & Festival' | 'Produksi & Multimedia';
type PortfolioFilter = 'Semua' | 'Festival & Hiburan' | 'MICE & Pemerintahan' | 'Produksi & Teknis';
type KbliGroupFilter = 'Semua' | 'EO, MICE & Kreatif' | 'IT & Penunjang' | 'Perdagangan & Boga';

export function App() {
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    try {
      return localStorage.getItem('ban_theme') === 'dark';
    } catch {
      return false;
    }
  });

  // Dynamic CMS state (loaded from Firestore with rich company defaults)
  const [siteContent, setSiteContent] = useState<SiteContentConfig>(DEFAULT_SITE_CONTENT);
  const [services, setServices] = useState<ServiceItem[]>(DEFAULT_SERVICES);
  const [portfolio, setPortfolio] = useState<PortfolioItem[]>(DEFAULT_PORTFOLIO_ITEMS);
  const [legalRecords, setLegalRecords] = useState<LegalRecord[]>(DEFAULT_LEGAL_RECORDS);
  const [kbliList, setKbliList] = useState<KbliItem[]>(DEFAULT_KBLI_LIST);
  const [documents, setDocuments] = useState<OfficialDocument[]>(DEFAULT_DOCUMENTS);
  const [mapPins, setMapPins] = useState<MapPinItem[]>([]);
  const [newsArticles, setNewsArticles] = useState<NewsArticleItem[]>(DEFAULT_NEWS_ARTICLES);
  const [liveNewsArticles, setLiveNewsArticles] = useState<NewsArticleItem[]>([]);
  const [liveNewsUpdatedLabel, setLiveNewsUpdatedLabel] = useState('');
  const [loadingLiveNews, setLoadingLiveNews] = useState(false);

  // Auth & Owner modals
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [dashboardOpen, setDashboardOpen] = useState(false);
  const [dashboardInitialTab, setDashboardInitialTab] = useState<DashboardTab>('messages');

  // Google Maps Demo Key quota banner state
  const [gmpQuotaExceeded, setGmpQuotaExceeded] = useState(false);

  const [activeSlide, setActiveSlide] = useState(0);
  const [serviceFilter, setServiceFilter] = useState<ServiceFilter>('Semua');
  const [portfolioFilter, setPortfolioFilter] = useState<PortfolioFilter>('Semua');
  const [kbliFilter, setKbliGroupFilter] = useState<KbliGroupFilter>('Semua');
  const [kbliSearch, setKbliSearch] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const [briefModalOpen, setBriefModalOpen] = useState(false);
  const [briefTopic, setBriefTopic] = useState<string | undefined>(undefined);
  const [selectedPortfolio, setSelectedPortfolio] = useState<PortfolioItem | null>(null);
  const [selectedArticle, setSelectedArticle] = useState<NewsArticleItem | null>(null);
  const [previewDoc, setPreviewDoc] = useState<OfficialDocument | null>(null);

  // Quick inline brief form state in #kontak
  const [quickPic, setQuickPic] = useState('');
  const [quickOrg, setQuickOrg] = useState('');
  const [quickContact, setQuickContact] = useState('');
  const [quickEventType, setQuickEventType] = useState('MICE / Seminar / Konferensi');
  const [quickMessage, setQuickMessage] = useState('');
  const [quickError, setQuickError] = useState('');
  const [quickSubmitting, setQuickSubmitting] = useState(false);
  const [quickSent, setQuickSent] = useState(false);
  const [quickSavedToInbox, setQuickSavedToInbox] = useState(false);

  const isOwner = Boolean(
    currentUser?.emailVerified &&
      currentUser?.email?.toLowerCase() === OWNER_EMAIL.toLowerCase()
  );

  const refreshCms = useCallback(async () => {
    const bundle = await loadPublicCmsData();
    setSiteContent(bundle.siteContent);
    setServices(bundle.services);
    setPortfolio(bundle.portfolio);
    setLegalRecords(bundle.legalRecords);
    setKbliList(bundle.kbliList);
    setDocuments(bundle.documents);
    setMapPins(bundle.mapPins);
    setNewsArticles(bundle.newsArticles);
    try {
      if (!localStorage.getItem('ban_theme')) {
        setDarkMode(bundle.siteContent.defaultTheme === 'dark');
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  const fetchLiveNationalNews = useCallback(async (forceRefresh = false) => {
    setLoadingLiveNews(true);
    try {
      const url = forceRefresh ? '/api/berita-nasional?refresh=1' : '/api/berita-nasional';
      const res = await fetch(url);
      if (!res.ok) return;
      const data = (await res.json()) as {
        updatedAtLabel?: string;
        items?: NewsArticleItem[];
      };
      if (Array.isArray(data.items)) {
        setLiveNewsArticles(data.items);
      }
      if (data.updatedAtLabel) {
        setLiveNewsUpdatedLabel(data.updatedAtLabel);
      }
    } catch {
      // Keep default national articles when offline
    } finally {
      setLoadingLiveNews(false);
    }
  }, []);

  useEffect(() => {
    void refreshCms();
    void fetchLiveNationalNews(false);
  }, [refreshCms, fetchLiveNationalNews]);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    const handleQuotaExceeded = () => setGmpQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', handleQuotaExceeded);
    return () => window.removeEventListener('gmp-quota-exceeded', handleQuotaExceeded);
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem('ban_theme', darkMode ? 'dark' : 'light');
    } catch {
      // ignore storage errors
    }
  }, [darkMode]);

  const heroSlides = useMemo(() => {
    const selected = portfolio.filter((p) => p.showInHero !== false);
    const list = selected.length > 0 ? selected : portfolio;
    return list.map((p) => ({
      id: p.id,
      image: p.image,
      meta: `${p.scale || p.category} · ${p.location}`,
      title: p.title,
      portfolioId: p.id,
    }));
  }, [portfolio]);

  useEffect(() => {
    if (heroSlides.length <= 1) return;
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % heroSlides.length);
    }, 6500);
    return () => clearInterval(timer);
  }, [heroSlides.length]);

  const safeSlideIndex = heroSlides.length > 0 ? activeSlide % heroSlides.length : 0;
  const currentHeroSlide = heroSlides[safeSlideIndex] || {
    id: 'fallback',
    image: DEFAULT_PORTFOLIO_ITEMS[0].image,
    meta: DEFAULT_PORTFOLIO_ITEMS[0].scale,
    title: DEFAULT_PORTFOLIO_ITEMS[0].title,
    portfolioId: DEFAULT_PORTFOLIO_ITEMS[0].id,
  };

  const kpiCards = useMemo(
    () => [
      {
        value: siteContent.stat1Value,
        label: siteContent.stat1Label,
        accentClass: 'border-t-[#7e22ce]',
        valueClass: 'text-[#6f2282] dark:text-purple-300',
      },
      {
        value: siteContent.stat2Value,
        label: siteContent.stat2Label,
        accentClass: 'border-t-[#0ea5e9]',
        valueClass: 'text-[#0284c7] dark:text-sky-400',
      },
      {
        value: siteContent.stat3Value,
        label: siteContent.stat3Label,
        accentClass: 'border-t-[#e11d48]',
        valueClass: 'text-[#e11d48] dark:text-rose-400',
      },
      {
        value: siteContent.stat4Value,
        label: siteContent.stat4Label,
        accentClass: 'border-t-[#16a34a]',
        valueClass: 'text-[#15803d] dark:text-emerald-400',
      },
    ],
    [siteContent]
  );

  const filteredServices = useMemo(() => {
    if (serviceFilter === 'Semua') return services;
    return services.filter((s) => s.category === serviceFilter);
  }, [services, serviceFilter]);

  const filteredPortfolio = useMemo(() => {
    if (portfolioFilter === 'Semua') return portfolio;
    return portfolio.filter((p) => p.category === portfolioFilter);
  }, [portfolio, portfolioFilter]);

  const filteredKbli = useMemo(() => {
    return kbliList.filter((item) => {
      const matchesGroup = kbliFilter === 'Semua' || item.group === kbliFilter;
      const q = kbliSearch.trim().toLowerCase();
      const matchesQuery =
        !q || item.code.toLowerCase().includes(q) || item.title.toLowerCase().includes(q);
      return matchesGroup && matchesQuery;
    });
  }, [kbliList, kbliFilter, kbliSearch]);

  const openBriefWithTopic = (topic?: string) => {
    setBriefTopic(topic);
    setBriefModalOpen(true);
  };

  const handleCopyValue = async (key: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedId(key);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      // fallback ignore
    }
  };

  const whatsappDirectUrl = (customText?: string) => {
    const msg =
      customText ||
      `Halo tim ${siteContent.brandName}, kami tertarik berkonsultasi mengenai penyelenggaraan acara dan kerja sama Event Organizer.`;
    return `https://wa.me/${siteContent.whatsappNumber}?text=${encodeURIComponent(msg)}`;
  };

  const handleQuickContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickPic.trim() || !quickOrg.trim() || !quickContact.trim()) {
      setQuickError('Mohon isi Nama PIC, Instansi/Perusahaan, dan Nomor WA atau Email.');
      return;
    }
    setQuickError('');
    setQuickSubmitting(true);
    try {
      await submitClientMessage({
        picName: quickPic,
        organization: quickOrg,
        contact: quickContact,
        eventType: quickEventType,
        notes: quickMessage,
        source: 'kontak_cepat',
      });
      setQuickSavedToInbox(true);
    } catch {
      setQuickSavedToInbox(false);
    } finally {
      setQuickSubmitting(false);
      setQuickSent(true);
    }
  };

  return (
    <div id="beranda" className="min-h-screen flex flex-col ban-page-canvas relative overflow-x-hidden">
      {/* Subtle repeating diagonal brand watermark across canvas */}
      <div
        className="pointer-events-none fixed inset-0 ban-watermark-overlay z-0"
        aria-hidden="true"
      />

      {/* GOOGLE MAPS DEMO API KEY QUOTA WARNING BANNER (Case A compliance) */}
      {gmpQuotaExceeded && (
        <div
          role="alert"
          className="relative z-40 bg-amber-100 dark:bg-amber-950 border-b border-amber-300 dark:border-amber-800 px-4 py-2.5 text-xs font-medium text-amber-950 dark:text-amber-100 flex flex-wrap items-center justify-center gap-2 text-center"
        >
          <AlertTriangle className="w-4 h-4 text-amber-700 dark:text-amber-300 shrink-0" />
          <span>
            Google Maps Demo API Key quota exceeded. To ensure uninterrupted functionality, add your own Google Maps Platform API key.{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-bold hover:text-amber-700 dark:hover:text-amber-200"
            >
              See setup instructions
            </a>
            .
          </span>
        </div>
      )}

      {/* TOP BRAND BANNER preserving PT. Budaya Anak Negeri exact visual identity */}
      <header className="relative z-20 ban-top-banner border-b border-purple-100/70 dark:border-slate-800/80">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-5 pb-4 sm:pt-6 sm:pb-5 text-center">
          <div className="flex flex-col sm:flex-row items-center justify-center gap-2 sm:gap-4">
            <BrandLogo size="lg" />
            <h1 className="font-brand-script text-3xl sm:text-5xl font-bold text-[#752b91] dark:text-purple-300 tracking-wide drop-shadow-xs">
              {siteContent.brandName}
            </h1>
          </div>
          <p className="mt-2.5 max-w-3xl mx-auto text-xs sm:text-sm font-medium text-[#522469] dark:text-purple-200/90 leading-relaxed">
            {siteContent.bannerSubtitle}
          </p>
        </div>
      </header>

      {/* STICKY NAVIGATION BAR */}
      <div className="sticky top-0 z-30 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800 shadow-2xs">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-3">
          <a
            href="#beranda"
            className="text-sm sm:text-base font-bold text-[#6f2282] dark:text-purple-300 whitespace-nowrap shrink-0"
          >
            {siteContent.brandName}
          </a>

          <nav className="hidden lg:flex items-center gap-5 text-sm font-medium text-slate-600 dark:text-slate-300">
            <a
              href="#beranda"
              className="hover:text-[#6f2282] dark:hover:text-purple-300 transition-colors whitespace-nowrap shrink-0"
            >
              Beranda
            </a>
            <a
              href="#layanan"
              className="hover:text-[#6f2282] dark:hover:text-purple-300 transition-colors whitespace-nowrap shrink-0"
            >
              Layanan
            </a>
            <a
              href="#portofolio"
              className="hover:text-[#6f2282] dark:hover:text-purple-300 transition-colors whitespace-nowrap shrink-0"
            >
              Portofolio
            </a>
            <a
              href="#berita"
              className="hover:text-[#6f2282] dark:hover:text-purple-300 transition-colors whitespace-nowrap shrink-0 font-semibold text-[#6f2282] dark:text-purple-300"
            >
              Berita
            </a>
            <a
              href="#legalitas"
              className="hover:text-[#6f2282] dark:hover:text-purple-300 transition-colors whitespace-nowrap shrink-0"
            >
              Legalitas
            </a>
            <a
              href="#lokasi"
              className="hover:text-[#6f2282] dark:hover:text-purple-300 transition-colors whitespace-nowrap shrink-0"
            >
              Lokasi
            </a>
            <a
              href="#kontak"
              className="hover:text-[#6f2282] dark:hover:text-purple-300 transition-colors whitespace-nowrap shrink-0"
            >
              Kontak
            </a>
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setDarkMode((prev) => !prev)}
              className="w-9 h-9 rounded-full bg-amber-50 dark:bg-slate-800 border border-amber-200/80 dark:border-slate-700 text-amber-600 dark:text-amber-300 flex items-center justify-center hover:scale-105 transition-transform cursor-pointer shrink-0"
              aria-label={darkMode ? 'Aktifkan mode terang' : 'Aktifkan mode gelap'}
              title={darkMode ? 'Mode Terang' : 'Mode Gelap'}
            >
              {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            {isOwner ? (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setDashboardInitialTab('messages');
                    setDashboardOpen(true);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white px-3.5 py-2 text-xs font-semibold shadow-sm whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <SlidersHorizontal className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Panel Pemilik</span>
                  <span className="sm:hidden">CMS</span>
                </button>
                <button
                  type="button"
                  onClick={() => void signOut(auth)}
                  className="w-9 h-9 rounded-full border border-rose-200 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-300 flex items-center justify-center hover:bg-rose-100 cursor-pointer shrink-0"
                  title="Keluar (Logout Pemilik)"
                  aria-label="Keluar (Logout Pemilik)"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setAuthModalOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:border-purple-300 text-slate-700 dark:text-slate-200 px-3 py-2 text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
                title="Login khusus pemilik website"
              >
                <Lock className="w-3.5 h-3.5 text-[#6f2282] dark:text-purple-300" />
                <span className="hidden sm:inline">Login Pemilik</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => openBriefWithTopic()}
              className="rounded-full bg-gradient-to-r from-[#7e22ce] to-[#9333ea] hover:from-[#6b21a8] hover:to-[#7e22ce] text-white px-4 sm:px-5 py-2 text-xs sm:text-sm font-semibold shadow-sm transition-all whitespace-nowrap shrink-0 cursor-pointer"
            >
              Konsultasi Event
            </button>
          </div>
        </div>

        {/* Mobile/Tablet secondary horizontal link bar */}
        <nav
          aria-label="Navigasi seluler"
          className="lg:hidden border-t border-slate-100 dark:border-slate-800/80 px-4 py-2 flex items-center justify-between gap-4 overflow-x-auto text-xs font-medium text-slate-600 dark:text-slate-300"
        >
          <a href="#beranda" className="hover:text-[#6f2282] whitespace-nowrap shrink-0">
            Beranda
          </a>
          <a href="#layanan" className="hover:text-[#6f2282] whitespace-nowrap shrink-0">
            Layanan
          </a>
          <a href="#portofolio" className="hover:text-[#6f2282] whitespace-nowrap shrink-0">
            Portofolio
          </a>
          <a href="#berita" className="font-semibold text-[#6f2282] dark:text-purple-300 whitespace-nowrap shrink-0">
            Berita
          </a>
          <a href="#legalitas" className="hover:text-[#6f2282] whitespace-nowrap shrink-0">
            Legalitas
          </a>
          <a href="#lokasi" className="hover:text-[#6f2282] whitespace-nowrap shrink-0">
            Lokasi
          </a>
          <a href="#kontak" className="hover:text-[#6f2282] whitespace-nowrap shrink-0">
            Kontak
          </a>
        </nav>
      </div>

      {/* FLOATING RIGHT-EDGE WHATSAPP TAB */}
      {siteContent.showFloatingWhatsapp && (
        <a
          href={whatsappDirectUrl()}
          target="_blank"
          rel="noopener noreferrer"
          className="fixed right-0 top-1/2 -translate-y-1/2 z-40 bg-[#16a34a] hover:bg-[#15803d] text-white rounded-l-xl px-2 py-3.5 shadow-lg flex flex-col items-center gap-2 transition-transform hover:-translate-x-0.5"
          aria-label={`Hubungi WhatsApp ${siteContent.brandName}`}
        >
          <MessageCircle className="w-4 h-4 shrink-0" />
          <span
            className="text-[11px] font-bold tracking-widest uppercase select-none"
            style={{ writingMode: 'vertical-rl' }}
          >
            WHATSAPP
          </span>
        </a>
      )}

      <main className="relative z-10 flex-1">
        {/* HERO SECTION */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-8 sm:pt-12 pb-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            {/* Hero Left Copy & Collaboration Card */}
            <div className="lg:col-span-7 space-y-5">
              <p className="text-xs sm:text-sm font-semibold">
                <span className="text-[#6f2282] dark:text-purple-300">
                  {siteContent.heroEyebrowLeft}
                </span>
                <span className="mx-2 text-slate-400">·</span>
                <span className="text-[#0284c7] dark:text-sky-400">
                  {siteContent.heroEyebrowRight}
                </span>
              </p>

              <h2 className="text-3xl sm:text-4xl lg:text-[42px] font-extrabold leading-[1.16] tracking-tight text-balance">
                <span className="bg-gradient-to-r from-[#6f2282] via-[#b8326a] to-[#e0483a] bg-clip-text text-transparent">
                  {siteContent.heroGradientTitle}
                </span>{' '}
                <span className="text-slate-900 dark:text-white">
                  {siteContent.heroMainTitle}
                </span>
              </h2>

              <p className="text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed max-w-2xl">
                {siteContent.heroDescription}
              </p>

              {/* Collaboration Highlight Card */}
              <div className="rounded-2xl bg-white/95 dark:bg-slate-900/95 border border-purple-100/90 dark:border-slate-800 shadow-sm p-5 sm:p-6">
                <h3 className="text-base sm:text-[17px] font-bold text-[#6f2282] dark:text-purple-300">
                  {siteContent.collabTitle}
                </h3>
                <p className="mt-1.5 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {siteContent.collabDescription}
                </p>

                <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2.5 text-xs sm:text-[13px] font-semibold text-slate-700 dark:text-slate-200">
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                    {siteContent.collabPoint1}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-sky-500 shrink-0" />
                    {siteContent.collabPoint2}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-purple-600 dark:text-purple-400 shrink-0" />
                    {siteContent.collabPoint3}
                  </span>
                </div>
              </div>

              {/* Hero CTA Row */}
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <a
                  href={whatsappDirectUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#7e22ce] to-[#9333ea] hover:from-[#6b21a8] hover:to-[#7e22ce] text-white px-5 sm:px-6 py-3 text-xs sm:text-sm font-semibold shadow-md transition-all"
                >
                  <MessageCircle className="w-4 h-4 shrink-0" />
                  <span>{siteContent.ctaPrimaryLabel}</span>
                </a>

                <button
                  type="button"
                  onClick={() => openBriefWithTopic()}
                  className="inline-flex items-center gap-2 rounded-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-purple-300 dark:hover:border-purple-700 text-slate-800 dark:text-slate-100 px-5 sm:px-6 py-3 text-xs sm:text-sm font-semibold shadow-2xs transition-all cursor-pointer"
                >
                  <FileText className="w-4 h-4 text-slate-600 dark:text-slate-300 shrink-0" />
                  <span>{siteContent.ctaSecondaryLabel}</span>
                </button>

                <a
                  href="#portofolio"
                  className="inline-flex items-center gap-1.5 px-2 py-2 text-xs sm:text-sm font-semibold text-[#0284c7] dark:text-sky-400 hover:underline whitespace-nowrap"
                >
                  <span>Lihat Portofolio</span>
                  <ArrowRight className="w-4 h-4" />
                </a>
              </div>
            </div>

            {/* Hero Right Showcase Carousel Card */}
            <div className="lg:col-span-5">
              <div className="relative rounded-2xl overflow-hidden bg-slate-900 border-4 border-white/90 dark:border-slate-800 shadow-xl aspect-[4/3] sm:aspect-[16/13] group">
                <img
                  src={currentHeroSlide.image}
                  alt={currentHeroSlide.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />

                {heroSlides.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        setActiveSlide((prev) => (prev - 1 + heroSlides.length) % heroSlides.length)
                      }
                      className="absolute left-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/45 hover:bg-black/75 text-white flex items-center justify-center opacity-80 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity cursor-pointer"
                      aria-label="Slide acara sebelumnya"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveSlide((prev) => (prev + 1) % heroSlides.length)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/45 hover:bg-black/75 text-white flex items-center justify-center opacity-80 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity cursor-pointer"
                      aria-label="Slide acara berikutnya"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </>
                )}

                <div className="absolute bottom-0 inset-x-0 p-4 sm:p-5">
                  <p className="text-[11px] sm:text-xs font-semibold text-amber-400">
                    {currentHeroSlide.meta}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      const found = portfolio.find((p) => p.id === currentHeroSlide.portfolioId);
                      if (found) setSelectedPortfolio(found);
                    }}
                    className="mt-1 text-left text-base sm:text-lg font-bold text-white hover:text-amber-200 transition-colors cursor-pointer"
                  >
                    {currentHeroSlide.title}
                  </button>

                  <div className="mt-3 flex items-center gap-1.5">
                    {heroSlides.map((slide, idx) => (
                      <button
                        key={slide.id}
                        type="button"
                        onClick={() => setActiveSlide(idx)}
                        className={`h-1.5 rounded-full transition-all cursor-pointer ${
                          idx === safeSlideIndex
                            ? 'w-7 bg-amber-400'
                            : 'w-2.5 bg-white/40 hover:bg-white/70'
                        }`}
                        aria-label={`Tampilkan slide ${slide.title}`}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* KPI STATS ROW directly below hero */}
          <div className="mt-8 grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-5">
            {kpiCards.map((stat, idx) => (
              <div
                key={`${stat.value}-${idx}`}
                className={`rounded-2xl bg-white/95 dark:bg-slate-900/95 border border-slate-200/70 dark:border-slate-800 border-t-4 ${stat.accentClass} px-4 py-4 sm:px-6 sm:py-5 shadow-sm hover:-translate-y-0.5 transition-transform`}
              >
                <p className={`text-xl sm:text-2xl lg:text-[26px] font-extrabold tabular-nums ${stat.valueClass}`}>
                  {stat.value}
                </p>
                <p className="mt-1 text-xs sm:text-sm font-medium text-slate-600 dark:text-slate-300">
                  {stat.label}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* VALUE PROPOSITION & 4-STEP COLLABORATION WORKFLOW */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-10">
          <div className="rounded-3xl bg-white/90 dark:bg-slate-900/90 border border-purple-100/90 dark:border-slate-800 p-6 sm:p-8 shadow-sm">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6">
              <div>
                <p className="text-xs sm:text-sm font-semibold text-[#6f2282] dark:text-purple-300 inline-flex items-center gap-1.5">
                  <Handshake className="w-4 h-4" />
                  <span>Alur Kemitraan Profesional &amp; Bebas Repot</span>
                </p>
                <h2 className="mt-1 text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                  Mengapa Kementerian, BUMN &amp; Korporasi Memilih Kami Sebagai Mitra?
                </h2>
              </div>
              <button
                type="button"
                onClick={() => openBriefWithTopic('Presentasi Konsep & Penawaran Kerja Sama')}
                className="inline-flex items-center gap-2 rounded-full bg-purple-50 dark:bg-purple-950/60 border border-purple-200 dark:border-purple-800 px-4 py-2 text-xs font-bold text-[#6f2282] dark:text-purple-200 hover:bg-purple-100 cursor-pointer shrink-0"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Jadwalkan Paparan Konsep Gratis</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {COLLABORATION_PILLARS.map((item) => (
                <div
                  key={item.step}
                  className="rounded-2xl bg-slate-50/80 dark:bg-slate-800/50 border border-slate-200/70 dark:border-slate-700/70 p-4 sm:p-5 space-y-2"
                >
                  <span className="inline-block font-mono-code text-xs font-bold text-[#0284c7] dark:text-sky-400">
                    LANGKAH {item.step}
                  </span>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white leading-snug">
                    {item.title}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    {item.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* LAYANAN SECTION */}
        <section id="layanan" className="max-w-6xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-xs sm:text-sm font-semibold text-[#6f2282] dark:text-purple-300">
                Ruang Lingkup Layanan Terintegrasi
              </p>
              <h2 className="mt-1 text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                Solusi Event Organizer, MICE &amp; Produksi Satu Pintu
              </h2>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 max-w-2xl">
                Pilih kebutuhan acara Anda—mulai dari rapat kerja kementerian, konferensi, pameran,
                hingga konser berskala puluhan ribu pengunjung.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-xl bg-white/90 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-2xs">
              {(['Semua', 'MICE & Korporat', 'Konser & Festival', 'Produksi & Multimedia'] as ServiceFilter[]).map(
                (tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setServiceFilter(tab)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                      serviceFilter === tab
                        ? 'bg-[#6f2282] text-white shadow-xs'
                        : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    {tab}
                  </button>
                )
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredServices.map((service) => (
              <div
                key={service.id}
                className="rounded-2xl bg-white/95 dark:bg-slate-900/95 border border-purple-100/80 dark:border-slate-800 p-5 sm:p-6 shadow-sm flex flex-col justify-between hover:border-purple-300 dark:hover:border-purple-700 hover:-translate-y-0.5 transition-all"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span className="font-mono-code font-semibold text-[#6f2282] dark:text-purple-300">
                      {service.code} · {service.category}
                    </span>
                  </div>
                  <h3 className="mt-2 text-lg font-bold text-slate-900 dark:text-white">
                    {service.title}
                  </h3>
                  <p className="mt-2 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {service.summary}
                  </p>
                  <ul className="mt-4 space-y-1.5">
                    {service.highlights.map((hl) => (
                      <li
                        key={hl}
                        className="flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                        <span>{hl}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => openBriefWithTopic(service.title)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#6f2282] dark:text-purple-300 hover:underline cursor-pointer"
                  >
                    <span>Ajukan Layanan Ini</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                  <a
                    href={whatsappDirectUrl(
                      `Halo tim ${siteContent.brandName}, kami ingin konsultasi terkait layanan ${service.title}.`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:underline"
                  >
                    Chat WA
                  </a>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* PORTOFOLIO SECTION */}
        <section id="portofolio" className="max-w-6xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-xs sm:text-sm font-semibold text-[#0284c7] dark:text-sky-400">
                Rekam Jejak &amp; Dokumentasi Nyata
              </p>
              <h2 className="mt-1 text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                Portofolio Kolaborasi &amp; Event Nasional
              </h2>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 max-w-2xl">
                Dokumentasi lapangan dari proyek festival wisata daerah, forum resmi kementerian,
                rapat koordinasi, hingga dukungan produksi audio-visual.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-xl bg-white/90 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-2xs">
              {(['Semua', 'Festival & Hiburan', 'MICE & Pemerintahan', 'Produksi & Teknis'] as PortfolioFilter[]).map(
                (tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setPortfolioFilter(tab)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                      portfolioFilter === tab
                        ? 'bg-[#0284c7] text-white shadow-xs'
                        : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    {tab}
                  </button>
                )
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredPortfolio.map((item) => (
              <article
                key={item.id}
                className="rounded-2xl bg-white/95 dark:bg-slate-900/95 border border-slate-200/80 dark:border-slate-800 shadow-sm overflow-hidden flex flex-col justify-between group hover:border-purple-300 dark:hover:border-purple-700 hover:-translate-y-0.5 transition-all"
              >
                <div>
                  <div className="relative aspect-[16/10] bg-slate-900 overflow-hidden">
                    <img
                      src={item.image}
                      alt={item.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />
                    <p className="absolute bottom-3 left-4 right-4 text-[11px] font-semibold text-amber-300">
                      {item.category} · {item.year} · {item.location}
                    </p>
                  </div>

                  <div className="p-5">
                    <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white leading-snug">
                      {item.title}
                    </h3>
                    <p className="mt-1 text-xs font-medium text-[#6f2282] dark:text-purple-300">
                      {item.client}
                    </p>
                    <p className="mt-2.5 text-xs sm:text-sm text-slate-600 dark:text-slate-300 line-clamp-3 leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                </div>

                <div className="px-5 pb-5 pt-2 flex items-center justify-between border-t border-slate-100 dark:border-slate-800/80">
                  <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 truncate max-w-[60%]">
                    {item.scale}
                  </span>
                  <button
                    type="button"
                    onClick={() => setSelectedPortfolio(item)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#0284c7] dark:text-sky-400 hover:underline shrink-0 cursor-pointer"
                  >
                    <span>Detail &amp; Galeri</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* NUSANTARA SATU NEGERI — MEDIA ONLINE NASIONAL PT. BUDAYA ANAK NEGERI */}
        <NewsSection
          articles={newsArticles}
          liveArticles={liveNewsArticles}
          liveUpdatedLabel={liveNewsUpdatedLabel}
          loadingLive={loadingLiveNews}
          brandName={siteContent.brandName}
          isOwner={isOwner}
          onSelectArticle={(article) => setSelectedArticle(article)}
          onOpenOwnerNewsroom={() => {
            setDashboardInitialTab('news');
            setDashboardOpen(true);
          }}
          onRefreshLive={() => void fetchLiveNationalNews(true)}
        />

        {/* LEGALITAS, NIB & OFFICIAL DOCUMENT CENTER SECTION */}
        <section id="legalitas" className="max-w-6xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
          <div className="mb-8">
            <p className="text-xs sm:text-sm font-semibold text-[#6f2282] dark:text-purple-300">
              Transparansi Administrasi &amp; Kesiapan Tender
            </p>
            <h2 className="mt-1 text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Legalitas Perusahaan, NIB &amp; Pusat Dokumen Resmi
            </h2>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 max-w-3xl">
              Data badan usaha terverifikasi sejak 2011 dan diperbarui untuk memudahkan tim
              pengadaan korporat, BUMN, maupun instansi pemerintah melakukan verifikasi administrasi.
            </p>
          </div>

          {/* Corporate Identity & Management Summary */}
          <div className="rounded-2xl bg-white/95 dark:bg-slate-900/95 border border-purple-100 dark:border-slate-800 border-t-4 border-t-[#7e22ce] p-5 sm:p-6 shadow-sm mb-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-purple-50 dark:bg-purple-950/60 text-[#6f2282] dark:text-purple-300 flex items-center justify-center shrink-0">
                  <Building2 className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    Badan Usaha &amp; Permodalan
                  </p>
                  <p className="text-sm font-bold text-slate-900 dark:text-white mt-0.5">
                    {siteContent.brandName}
                  </p>
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">
                    Berdiri {siteContent.foundedDate} · Modal Dasar &amp; Disetor{' '}
                    <span className="font-semibold">{siteContent.capital}</span>
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-sky-50 dark:bg-sky-950/60 text-sky-600 dark:text-sky-400 flex items-center justify-center shrink-0">
                  <Users className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    Susunan Pengurus (Akta 21 Nov 2024)
                  </p>
                  <p className="text-sm font-bold text-slate-900 dark:text-white mt-0.5">
                    Direktur: {siteContent.director}
                  </p>
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">
                    Komisaris: {siteContent.commissioner}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    Status Perizinan OSS RBA &amp; Pajak
                  </p>
                  <p className="text-sm font-bold text-slate-900 dark:text-white mt-0.5">
                    PMDN · PKP Aktif · {kbliList.length} KBLI Terbit
                  </p>
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">
                    {siteContent.address}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Copyable Legal Identifiers Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
            {legalRecords.map((rec) => (
              <div
                key={rec.id || rec.label}
                className="rounded-2xl bg-white/95 dark:bg-slate-900/95 border border-slate-200/80 dark:border-slate-800 p-4 sm:p-5 shadow-2xs flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                      {rec.label}
                    </span>
                    {rec.copyable && (
                      <button
                        type="button"
                        onClick={() => handleCopyValue(rec.label, rec.value)}
                        className="inline-flex items-center gap-1 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-purple-50 dark:hover:bg-purple-950/50 px-2 py-1 text-[11px] font-semibold text-slate-600 dark:text-slate-300 transition-colors cursor-pointer shrink-0"
                        title={`Salin ${rec.label}`}
                      >
                        {copiedId === rec.label ? (
                          <>
                            <Check className="w-3 h-3 text-emerald-600" />
                            <span className="text-emerald-600">Tersalin</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3 h-3" />
                            <span>Salin</span>
                          </>
                        )}
                      </button>
                    )}
                  </div>
                  <p className="mt-1.5 font-mono-code text-sm sm:text-base font-bold text-slate-900 dark:text-white break-all">
                    {rec.value}
                  </p>
                </div>
                <p className="mt-2 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {rec.detail}
                </p>
              </div>
            ))}
          </div>

          {/* Official PDF Document Center */}
          <div className="mb-10">
            <h3 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
              <FileCheck2 className="w-5 h-5 text-[#6f2282] dark:text-purple-300" />
              <span>Akses &amp; Unduh Berkas Resmi Perusahaan (PDF)</span>
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {documents.map((docItem) => (
                <div
                  key={docItem.id}
                  className="rounded-2xl bg-white/95 dark:bg-slate-900/95 border border-purple-100 dark:border-slate-800 p-5 shadow-sm flex flex-col justify-between"
                >
                  <div>
                    <p className="text-xs font-semibold text-[#0284c7] dark:text-sky-400">
                      {docItem.meta}
                    </p>
                    <h4 className="mt-1 text-base font-bold text-slate-900 dark:text-white">
                      {docItem.title}
                    </h4>
                    <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      {docItem.subtitle}
                    </p>
                    <ul className="mt-3.5 space-y-1.5">
                      {docItem.highlights.map((h) => (
                        <li
                          key={h}
                          className="flex items-start gap-2 text-xs text-slate-700 dark:text-slate-300"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                          <span>{h}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => setPreviewDoc(docItem)}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-full border border-purple-200 dark:border-purple-800 bg-purple-50/70 dark:bg-purple-950/40 hover:bg-purple-100 dark:hover:bg-purple-900/50 text-[#6f2282] dark:text-purple-200 px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Pratinjau</span>
                    </button>
                    <a
                      href={docItem.url}
                      download={docItem.fileName}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-full bg-gradient-to-r from-[#7e22ce] to-[#9333ea] hover:from-[#6b21a8] hover:to-[#7e22ce] text-white px-3.5 py-2 text-xs font-semibold shadow-2xs transition-all"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Unduh PDF</span>
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Searchable KBLI Explorer */}
          <div className="rounded-2xl bg-white/95 dark:bg-slate-900/95 border border-slate-200/80 dark:border-slate-800 p-5 sm:p-6 shadow-sm">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-5">
              <div>
                <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                  Daftar {kbliList.length} Klasifikasi Baku Lapangan Usaha (KBLI) — NIB {COMPANY_INFO.nib}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                  Cari kode KBLI atau bidang usaha untuk memastikan kesesuaian dengan paket pengadaan Anda.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
                <div className="relative">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={kbliSearch}
                    onChange={(e) => setKbliSearch(e.target.value)}
                    placeholder="Cari kode (82301) / jasa..."
                    className="w-full sm:w-56 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800 pl-9 pr-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800">
                  {(['Semua', 'EO, MICE & Kreatif', 'IT & Penunjang', 'Perdagangan & Boga'] as KbliGroupFilter[]).map(
                    (grp) => (
                      <button
                        key={grp}
                        type="button"
                        onClick={() => setKbliGroupFilter(grp)}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                          kbliFilter === grp
                            ? 'bg-white dark:bg-slate-900 text-[#6f2282] dark:text-purple-300 shadow-2xs'
                            : 'text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        {grp}
                      </button>
                    )
                  )}
                </div>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    <th className="py-2.5 pr-4 font-semibold">Kode KBLI</th>
                    <th className="py-2.5 pr-4 font-semibold">Judul Klasifikasi Usaha</th>
                    <th className="py-2.5 pr-4 font-semibold hidden sm:table-cell">Kategori</th>
                    <th className="py-2.5 font-semibold text-right">Status OSS</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-xs sm:text-sm">
                  {filteredKbli.map((item) => (
                    <tr key={item.id || item.code} className="hover:bg-purple-50/40 dark:hover:bg-slate-800/40">
                      <td className="py-3 pr-4 font-mono-code font-bold tabular-nums text-[#6f2282] dark:text-purple-300 whitespace-nowrap">
                        {item.code}
                      </td>
                      <td className="py-3 pr-4 text-slate-800 dark:text-slate-200 font-medium">
                        {item.title}
                      </td>
                      <td className="py-3 pr-4 text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap hidden sm:table-cell">
                        {item.group}
                      </td>
                      <td className="py-3 text-right text-xs font-semibold text-emerald-600 dark:text-emerald-400 whitespace-nowrap">
                        {item.status}
                      </td>
                    </tr>
                  ))}
                  {filteredKbli.length === 0 && (
                    <tr>
                      <td colSpan={4} className="py-6 text-center text-xs text-slate-500 dark:text-slate-400">
                        Tidak ditemukan kode KBLI yang cocok dengan pencarian &ldquo;{kbliSearch}&rdquo;.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* INTERACTIVE GOOGLE MAPS SECTION */}
        <MapsSection
          brandName={siteContent.brandName}
          address={siteContent.address}
          mapQuery={siteContent.mapQuery}
          mapPins={mapPins}
        />

        {/* KONTAK & AJUKAN KERJA SAMA SECTION */}
        <section id="kontak" className="max-w-6xl mx-auto px-4 sm:px-6 pt-8 pb-16 sm:pb-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Contact Info Column */}
            <div className="lg:col-span-5 space-y-5">
              <div>
                <p className="text-xs sm:text-sm font-semibold text-[#0284c7] dark:text-sky-400">
                  Hubungi Tim Kami
                </p>
                <h2 className="mt-1 text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                  Mari Diskusikan Agenda Acara Anda
                </h2>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  Tim kami siap merespons cepat permintaan presentasi konsep, penawaran harga / RAB,
                  maupun kelengkapan administrasi pengadaan.
                </p>
              </div>

              <div className="space-y-3.5">
                <div className="rounded-2xl bg-white/95 dark:bg-slate-900/95 border border-slate-200/80 dark:border-slate-800 p-4 flex items-start gap-3.5 shadow-2xs">
                  <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                    <MessageCircle className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                      WhatsApp &amp; Konsultasi Cepat
                    </p>
                    <a
                      href={whatsappDirectUrl()}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-base font-bold text-emerald-600 dark:text-emerald-400 hover:underline tabular-nums"
                    >
                      {siteContent.whatsappDisplay}
                    </a>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      Respon cepat proposal, jadwal survei &amp; konsultasi konsep
                    </p>
                  </div>
                </div>

                <div className="rounded-2xl bg-white/95 dark:bg-slate-900/95 border border-slate-200/80 dark:border-slate-800 p-4 flex items-start gap-3.5 shadow-2xs">
                  <div className="w-10 h-10 rounded-xl bg-sky-50 dark:bg-sky-950/60 text-sky-600 dark:text-sky-400 flex items-center justify-center shrink-0">
                    <Phone className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                      Telepon Kantor &amp; Email Resmi
                    </p>
                    <p className="text-sm font-bold text-slate-900 dark:text-white tabular-nums">
                      {siteContent.phone}
                    </p>
                    <div className="mt-1 flex flex-col text-xs text-slate-600 dark:text-slate-300 space-y-0.5">
                      {siteContent.emailPrimary && (
                        <a href={`mailto:${siteContent.emailPrimary}`} className="inline-flex items-center gap-1.5 hover:text-[#6f2282]">
                          <Mail className="w-3.5 h-3.5" />
                          <span>{siteContent.emailPrimary}</span>
                        </a>
                      )}
                      {siteContent.emailSecondary && (
                        <a href={`mailto:${siteContent.emailSecondary}`} className="inline-flex items-center gap-1.5 hover:text-[#6f2282]">
                          <Mail className="w-3.5 h-3.5" />
                          <span>{siteContent.emailSecondary}</span>
                        </a>
                      )}
                    </div>
                  </div>
                </div>

                <div className="rounded-2xl bg-white/95 dark:bg-slate-900/95 border border-slate-200/80 dark:border-slate-800 p-4 flex items-start gap-3.5 shadow-2xs">
                  <div className="w-10 h-10 rounded-xl bg-purple-50 dark:bg-purple-950/60 text-[#6f2282] dark:text-purple-300 flex items-center justify-center shrink-0">
                    <MapPin className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                      Alamat Kantor Operasional
                    </p>
                    <p className="text-xs sm:text-sm font-medium text-slate-800 dark:text-slate-200 mt-0.5 leading-relaxed">
                      {siteContent.address}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Inline Collaboration Form */}
            <div className="lg:col-span-7">
              <div className="rounded-2xl bg-white/95 dark:bg-slate-900/95 border border-purple-100 dark:border-slate-800 border-t-4 border-t-[#0ea5e9] p-6 sm:p-7 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
                  <div>
                    <h3 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
                      Formulir Permintaan Kerja Sama &amp; Penawaran
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      Pesan Anda langsung masuk ke dasbor manajemen tim kami atau lanjutkan via WhatsApp.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => openBriefWithTopic()}
                    className="text-xs font-semibold text-[#6f2282] dark:text-purple-300 hover:underline cursor-pointer"
                  >
                    Buka Form Lengkap →
                  </button>
                </div>

                {!quickSent ? (
                  <form onSubmit={handleQuickContactSubmit} className="space-y-4">
                    {quickError && (
                      <div className="rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 px-4 py-2.5 text-xs text-rose-700 dark:text-rose-300">
                        {quickError}
                      </div>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                          Nama PIC *
                        </label>
                        <input
                          type="text"
                          value={quickPic}
                          onChange={(e) => setQuickPic(e.target.value)}
                          placeholder="Nama lengkap Anda"
                          className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                          Instansi / Perusahaan *
                        </label>
                        <input
                          type="text"
                          value={quickOrg}
                          onChange={(e) => setQuickOrg(e.target.value)}
                          placeholder="Kementerian / BUMN / Perusahaan"
                          className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                          Nomor WhatsApp / Email *
                        </label>
                        <input
                          type="text"
                          value={quickContact}
                          onChange={(e) => setQuickContact(e.target.value)}
                          placeholder="08xx-xxxx-xxxx / email"
                          className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                          Kategori Kebutuhan
                        </label>
                        <select
                          value={quickEventType}
                          onChange={(e) => setQuickEventType(e.target.value)}
                          className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                        >
                          <option value="MICE / Seminar / Konferensi">MICE / Seminar / Konferensi</option>
                          <option value="Festival / Konser / Hiburan">Festival / Konser / Hiburan</option>
                          <option value="Exhibition / Expo / Bazar">Exhibition / Expo / Bazar</option>
                          <option value="Product Launching / Gathering">Product Launching / Gathering</option>
                          <option value="Produksi Audio-Visual / Pengadaan">Produksi Audio-Visual / Pengadaan</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                        Ringkasan Rencana Acara
                      </label>
                      <textarea
                        rows={3}
                        value={quickMessage}
                        onChange={(e) => setQuickMessage(e.target.value)}
                        placeholder="Ceritakan perkiraan tanggal, lokasi, jumlah peserta, atau permintaan dokumen penawaran..."
                        className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                      />
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                      <span className="text-xs text-slate-500 dark:text-slate-400">
                        Konsultasi awal &amp; estimasi RAB gratis
                      </span>
                      <button
                        type="submit"
                        disabled={quickSubmitting}
                        className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#7e22ce] to-[#9333ea] hover:from-[#6b21a8] hover:to-[#7e22ce] text-white px-6 py-2.5 text-sm font-semibold shadow-sm cursor-pointer disabled:opacity-60"
                      >
                        {quickSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                        <span>{quickSubmitting ? 'Mengirim Pesan...' : 'Kirim Pesan Kerja Sama'}</span>
                      </button>
                    </div>
                  </form>
                ) : (
                  <div className="space-y-4">
                    <div className="rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 p-4">
                      <h4 className="text-sm font-bold text-emerald-900 dark:text-emerald-200">
                        {quickSavedToInbox
                          ? `Pesan Berhasil Diterima atas nama ${quickPic} (${quickOrg})`
                          : `Data Siap Dikirim atas nama ${quickPic} (${quickOrg})`}
                      </h4>
                      <p className="text-xs text-emerald-700 dark:text-emerald-300 mt-1">
                        Anda juga dapat langsung menghubungi WhatsApp atau Email resmi kami di bawah ini untuk respon instan.
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                      <a
                        href={whatsappDirectUrl(
                          `Halo tim ${siteContent.brandName},\nNama PIC: ${quickPic}\nInstansi: ${quickOrg}\nKontak: ${quickContact}\nKategori: ${quickEventType}\nRencana Acara: ${quickMessage || '-'}`
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-2.5 text-xs font-semibold shadow-sm"
                      >
                        <MessageCircle className="w-4 h-4" />
                        <span>Lanjutkan via WhatsApp</span>
                      </a>
                      <a
                        href={`mailto:${siteContent.emailPrimary}?subject=${encodeURIComponent(
                          `Permintaan Kerja Sama Event - ${quickOrg}`
                        )}&body=${encodeURIComponent(
                          `Nama PIC: ${quickPic}\nInstansi: ${quickOrg}\nKontak: ${quickContact}\nKategori: ${quickEventType}\n\nRencana Acara:\n${quickMessage}`
                        )}`}
                        className="inline-flex items-center gap-2 rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-5 py-2.5 text-xs font-semibold text-slate-800 dark:text-slate-100"
                      >
                        <Mail className="w-4 h-4" />
                        <span>Kirim via Email</span>
                      </a>
                      <button
                        type="button"
                        onClick={() => setQuickSent(false)}
                        className="text-xs font-semibold text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 px-2 py-1 cursor-pointer"
                      >
                        Kirim Pesan Baru
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* CLOSING COLLABORATION BANNER */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 pb-14 sm:pb-16">
          <div className="ban-top-banner rounded-3xl border border-purple-200/80 dark:border-slate-800 p-7 sm:p-10 shadow-sm relative overflow-hidden">
            <div className="max-w-3xl space-y-4">
              <p className="text-xs sm:text-sm font-bold text-[#6f2282] dark:text-purple-300 inline-flex items-center gap-1.5">
                <Sparkles className="w-4 h-4" />
                <span>Siap Melangkah Bersama PT. Budaya Anak Negeri?</span>
              </p>

              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white leading-snug tracking-tight text-balance">
                Acara Hebat Dimulai dari Partner yang Tepat—Mari Ciptakan Pengalaman Tak Terlupakan Bersama Kami
              </h2>

              <p className="text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed">
                Jangan biarkan kerumitan teknis atau tenggat waktu yang ketat menghambat kesuksesan agenda strategis Anda. Dengan rekam jejak sejak 2011, legalitas lengkap siap tender, serta tim kreatif dan produksi mandiri dari tahap konsep hingga hari-H, kami berkomitmen menjaga reputasi instansi dan brand Anda di mata setiap tamu undangan.
              </p>

              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-1 text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-200">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  <span>Konsep &amp; Estimasi RAB Awal Gratis</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-sky-600 dark:text-sky-400 shrink-0" />
                  <span>Siap Tender Pemerintah, BUMN &amp; Swasta</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-[#6f2282] dark:text-purple-300 shrink-0" />
                  <span>Dokumentasi &amp; Laporan SPJ Rapi</span>
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-3">
                <a
                  href={whatsappDirectUrl(
                    `Halo tim ${siteContent.brandName}, kami tertarik bekerja sama untuk menyukseskan acara kami. Mohon info jadwal diskusi awal.`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#7e22ce] to-[#9333ea] hover:from-[#6b21a8] hover:to-[#7e22ce] text-white px-6 py-3 text-xs sm:text-sm font-semibold shadow-md transition-all"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Mulai Diskusi via WhatsApp</span>
                </a>

                <button
                  type="button"
                  onClick={() => openBriefWithTopic('Penawaran Kerja Sama & Presentasi Konsep')}
                  className="inline-flex items-center gap-2 rounded-full bg-white dark:bg-slate-900 border border-purple-200 dark:border-slate-700 hover:border-purple-400 text-slate-900 dark:text-white px-6 py-3 text-xs sm:text-sm font-semibold shadow-2xs transition-all cursor-pointer"
                >
                  <FileText className="w-4 h-4 text-[#6f2282] dark:text-purple-300" />
                  <span>Ajukan Brief &amp; Minta Penawaran</span>
                </button>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* FOOTER */}
      <footer className="relative z-10 bg-white/90 dark:bg-slate-900/95 border-t border-purple-100 dark:border-slate-800">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-600 dark:text-slate-400">
          <div className="flex items-center gap-3">
            <BrandLogo size="sm" />
            <div>
              <p className="font-bold text-slate-900 dark:text-white">
                {siteContent.brandName} — {siteContent.tagline}
              </p>
              <p className="text-[11px] text-[#6f2282] dark:text-purple-300 font-medium mt-0.5">
                Dari Ide Awal Hingga Tepuk Tangan Penutup — Kami Hadir Mengawal Kesuksesan Setiap Momen Penting Anda.
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                NIB {COMPANY_INFO.nib} · Berdiri Sejak {siteContent.foundedDate} · {siteContent.emailPrimary}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-4">
            <a href="#beranda" className="hover:text-[#6f2282] dark:hover:text-purple-300">
              Beranda
            </a>
            <a href="#layanan" className="hover:text-[#6f2282] dark:hover:text-purple-300">
              Layanan
            </a>
            <a href="#portofolio" className="hover:text-[#6f2282] dark:hover:text-purple-300">
              Portofolio
            </a>
            <a href="#berita" className="hover:text-[#6f2282] dark:hover:text-purple-300 font-semibold">
              Nusantara Satu Negeri
            </a>
            <a href="#legalitas" className="hover:text-[#6f2282] dark:hover:text-purple-300">
              Legalitas
            </a>
            <a href="#lokasi" className="hover:text-[#6f2282] dark:hover:text-purple-300">
              Lokasi
            </a>
            <a href="#kontak" className="hover:text-[#6f2282] dark:hover:text-purple-300">
              Kontak
            </a>
            <button
              type="button"
              onClick={() => {
                if (isOwner) {
                  setDashboardInitialTab('messages');
                  setDashboardOpen(true);
                } else {
                  setAuthModalOpen(true);
                }
              }}
              className="inline-flex items-center gap-1 font-semibold text-[#6f2282] dark:text-purple-300 hover:underline cursor-pointer"
            >
              <Lock className="w-3 h-3" />
              <span>{isOwner ? 'Panel Pemilik' : 'Akses Pemilik'}</span>
            </button>
          </div>
        </div>
      </footer>

      {/* MODALS */}
      <BriefProposalModal
        isOpen={briefModalOpen}
        onClose={() => setBriefModalOpen(false)}
        preselectedTopic={briefTopic}
        brandName={siteContent.brandName}
        whatsappNumber={siteContent.whatsappNumber}
        whatsappDisplay={siteContent.whatsappDisplay}
      />
      <PortfolioModal
        key={selectedPortfolio?.id || 'none'}
        item={selectedPortfolio}
        onClose={() => setSelectedPortfolio(null)}
        onRequestSimilar={(topic) => openBriefWithTopic(topic)}
      />
      <NewsReaderModal
        article={selectedArticle}
        relatedArticles={[
          ...newsArticles.filter((n) => n.status === 'terbit'),
          ...liveNewsArticles,
        ].filter((n) => n.id !== selectedArticle?.id)}
        brandName={siteContent.brandName}
        onClose={() => setSelectedArticle(null)}
        onSelectArticle={(article) => setSelectedArticle(article)}
        onCollaborate={(topic) => openBriefWithTopic(topic)}
      />
      <PdfPreviewModal document={previewDoc} onClose={() => setPreviewDoc(null)} />
      <OwnerAuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        currentUser={currentUser}
        isOwner={isOwner}
        onOpenDashboard={() => {
          setDashboardInitialTab('messages');
          setDashboardOpen(true);
        }}
      />
      {isOwner && (
        <OwnerDashboardModal
          isOpen={dashboardOpen}
          onClose={() => setDashboardOpen(false)}
          initialTab={dashboardInitialTab}
          siteContent={siteContent}
          services={services}
          portfolio={portfolio}
          legalRecords={legalRecords}
          kbliList={kbliList}
          documents={documents}
          mapPins={mapPins}
          onRefreshCms={refreshCms}
        />
      )}
    </div>
  );
}

export default App;
