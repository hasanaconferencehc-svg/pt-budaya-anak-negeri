import React, { useEffect, useState } from 'react';
import { APIProvider, useMapsLibrary } from '@vis.gl/react-google-maps';
import {
  Briefcase,
  CheckCircle2,
  CloudUpload,
  Database,
  Edit3,
  FileCheck2,
  Home,
  Image as ImageIcon,
  Inbox,
  Loader2,
  LogOut,
  Mail,
  MapPin,
  MessageCircle,
  Newspaper,
  Plus,
  RefreshCw,
  Save,
  Search,
  Settings,
  ShieldCheck,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  ClientMessageItem,
  KbliItem,
  LegalRecord,
  MapPinItem,
  NewsArticleItem,
  NewsCategory,
  OfficialDocument,
  PortfolioItem,
  ServiceItem,
  SiteContentConfig,
} from '../data/companyData';
import {
  buildNewsSlug,
  deleteDocumentItem,
  deleteKbliItem,
  deleteLegalRecord,
  deleteMapPin,
  deleteMessageItem,
  deleteNewsArticle,
  deletePortfolioItem,
  deleteServiceItem,
  loadAdminMessages,
  loadAdminNewsArticles,
  saveDocumentItem,
  saveKbliItem,
  saveLegalRecord,
  saveMapPin,
  saveNewsArticle,
  savePortfolioItem,
  saveServiceItem,
  saveSiteContent,
  syncDefaultsToFirestore,
  updateMessageStatus,
  uploadAssetToServer,
} from '../lib/cmsService';
import { auth, signOut } from '../lib/firebase';
import { NusantaraSatuLogo } from './NusantaraSatuLogo';

export type DashboardTab =
  | 'messages'
  | 'news'
  | 'home'
  | 'portfolio'
  | 'services'
  | 'legal'
  | 'documents'
  | 'settings';

interface OwnerDashboardModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialTab?: DashboardTab;
  siteContent: SiteContentConfig;
  services: ServiceItem[];
  portfolio: PortfolioItem[];
  legalRecords: LegalRecord[];
  kbliList: KbliItem[];
  documents: OfficialDocument[];
  mapPins: MapPinItem[];
  onRefreshCms: () => Promise<void>;
}

function PlaceSearchAdder({
  onSelectPlace,
  disabled,
}: {
  onSelectPlace: (place: { title: string; address: string; placeId: string; lat: number; lng: number }) => void;
  disabled?: boolean;
}) {
  const placesLib = useMapsLibrary('places');
  const [queryText, setQueryText] = useState('');
  const [searching, setSearching] = useState(false);
  const [results, setResults] = useState<
    { title: string; address: string; placeId: string; lat: number; lng: number }[]
  >([]);
  const [searchErr, setSearchErr] = useState('');

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!placesLib || !queryText.trim()) return;
    setSearching(true);
    setSearchErr('');
    try {
      const { places } = await placesLib.Place.searchByText({
        textQuery: queryText.trim(),
        fields: ['id', 'displayName', 'formattedAddress', 'location'],
        maxResultCount: 5,
      });
      interface PlaceCandidate {
        id?: string;
        displayName?: string | null;
        formattedAddress?: string | null;
        location?: { lat(): number; lng(): number } | null;
      }
      const mapped = ((places || []) as PlaceCandidate[])
        .filter((p) => Boolean(p.location))
        .map((p) => ({
          title: p.displayName || queryText.trim(),
          address: p.formattedAddress || '',
          placeId: p.id || '',
          lat: p.location!.lat(),
          lng: p.location!.lng(),
        }));
      setResults(mapped);
      if (mapped.length === 0) {
        setSearchErr('Lokasi tidak ditemukan. Coba kata kunci nama gedung/kota yang lebih spesifik.');
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      if (/RESOURCE_EXHAUSTED|OVER_QUERY_LIMIT|quota|429/i.test(msg)) {
        window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
      }
      setSearchErr('Gagal mencari lokasi di Google Maps.');
    } finally {
      setSearching(false);
    }
  };

  return (
    <div className="space-y-3">
      <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-2">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={queryText}
            onChange={(e) => setQueryText(e.target.value)}
            placeholder="Cari lokasi gedung/venue/kantor cabang..."
            className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 pl-9 pr-3 py-2 text-xs text-slate-900 dark:text-white"
          />
        </div>
        <button
          type="submit"
          disabled={searching || disabled || !placesLib}
          className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#0284c7] text-white px-4 py-2 text-xs font-semibold cursor-pointer disabled:opacity-60 shrink-0"
        >
          {searching ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Search className="w-3.5 h-3.5" />}
          <span>Cari di Google Maps</span>
        </button>
      </form>

      {searchErr && <p className="text-xs text-rose-600 dark:text-rose-400">{searchErr}</p>}

      {results.length > 0 && (
        <div className="space-y-2 max-h-48 overflow-y-auto">
          {results.map((r) => (
            <div
              key={`${r.placeId}-${r.lat}`}
              className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 p-2.5 text-xs"
            >
              <div className="min-w-0">
                <p className="font-bold text-slate-900 dark:text-white truncate">{r.title}</p>
                <p className="text-slate-600 dark:text-slate-300 truncate">{r.address}</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  onSelectPlace(r);
                  setResults([]);
                  setQueryText('');
                }}
                className="inline-flex items-center gap-1 rounded-lg bg-[#7e22ce] text-white px-3 py-1.5 text-[11px] font-semibold shrink-0 cursor-pointer"
              >
                <Plus className="w-3 h-3" />
                <span>Tambah Pin</span>
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function OwnerDashboardModal({
  isOpen,
  onClose,
  initialTab,
  siteContent,
  services,
  portfolio,
  legalRecords,
  kbliList,
  documents,
  mapPins,
  onRefreshCms,
}: OwnerDashboardModalProps) {
  const [activeTab, setActiveTab] = useState<DashboardTab>(initialTab || 'messages');
  const [busy, setBusy] = useState(false);
  const [bannerMsg, setBannerMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // 1. Messages state
  const [messages, setMessages] = useState<ClientMessageItem[]>([]);
  const [loadingMsgs, setLoadingMsgs] = useState(false);
  const [msgFilter, setMsgFilter] = useState<'Semua' | 'baru' | 'diproses' | 'selesai'>('Semua');

  // 1b. Newsroom (Nusantara Satu Negeri) state
  const [newsList, setNewsList] = useState<NewsArticleItem[]>([]);
  const [loadingNews, setLoadingNews] = useState(false);
  const [editingNewsId, setEditingNewsId] = useState<string | null>(null);
  const [nTitle, setNTitle] = useState('');
  const [nCategory, setNCategory] = useState<NewsCategory>('Nasional');
  const [nDateline, setNDateline] = useState('JAKARTA');
  const [nAuthor, setNAuthor] = useState('Redaksi Nusantara Satu Negeri');
  const [nPublishedDate, setNPublishedDate] = useState(() =>
    new Intl.DateTimeFormat('id-ID', { day: '2-digit', month: 'long', year: 'numeric' }).format(new Date())
  );
  const [nReadMinutes, setNReadMinutes] = useState(3);
  const [nCoverImage, setNCoverImage] = useState('/assets/portfolio/pesawaran-stage.jpg');
  const [nImageCaption, setNImageCaption] = useState('');
  const [nSummary, setNSummary] = useState('');
  const [nContent, setNContent] = useState('');
  const [nTagsText, setNTagsText] = useState('');
  const [nIsHeadline, setNIsHeadline] = useState(false);
  const [nStatus, setNStatus] = useState<'terbit' | 'draf'>('terbit');
  const [nOrder, setNOrder] = useState(1);

  // 2. SiteContent form state
  const [siteForm, setSiteForm] = useState<SiteContentConfig>(siteContent);

  // 3. Portfolio form state
  const [editingPortfolioId, setEditingPortfolioId] = useState<string | null>(null);
  const [pTitle, setPTitle] = useState('');
  const [pClient, setPClient] = useState('');
  const [pLocation, setPLocation] = useState('');
  const [pYear, setPYear] = useState(String(new Date().getFullYear()));
  const [pCategory, setPCategory] = useState<PortfolioItem['category']>('Festival & Hiburan');
  const [pScale, setPScale] = useState('');
  const [pImage, setPImage] = useState('');
  const [pGalleryText, setPGalleryText] = useState('');
  const [pDescription, setPDescription] = useState('');
  const [pDeliverablesText, setPDeliverablesText] = useState('');
  const [pShowInHero, setPShowInHero] = useState(true);
  const [pOrder, setPOrder] = useState(portfolio.length + 1);

  // 4. Service form state
  const [editingServiceId, setEditingServiceId] = useState<string | null>(null);
  const [sCode, setSCode] = useState('10');
  const [sCategory, setSCategory] = useState<ServiceItem['category']>('MICE & Korporat');
  const [sTitle, setSTitle] = useState('');
  const [sSummary, setSSummary] = useState('');
  const [sHighlightsText, setSHighlightsText] = useState('');
  const [sOrder, setSOrder] = useState(services.length + 1);

  // 5. Legal & KBLI form state
  const [editingLegalId, setEditingLegalId] = useState<string | null>(null);
  const [lLabel, setLLabel] = useState('');
  const [lValue, setLValue] = useState('');
  const [lDetail, setLDetail] = useState('');
  const [lCopyable, setLCopyable] = useState(true);
  const [lOrder, setLOrder] = useState(legalRecords.length + 1);

  const [editingKbliId, setEditingKbliId] = useState<string | null>(null);
  const [kCode, setKCode] = useState('');
  const [kTitle, setKTitle] = useState('');
  const [kGroup, setKGroup] = useState<KbliItem['group']>('EO, MICE & Kreatif');
  const [kRisk, setKRisk] = useState('Rendah');
  const [kStatus, setKStatus] = useState('Terbit');

  // 6. Documents form state
  const [editingDocId, setEditingDocId] = useState<string | null>(null);
  const [dTitle, setDTitle] = useState('');
  const [dSubtitle, setDSubtitle] = useState('');
  const [dMeta, setDMeta] = useState('PDF Resmi');
  const [dUrl, setDUrl] = useState('');
  const [dFileName, setDFileName] = useState('');
  const [dHighlightsText, setDHighlightsText] = useState('');
  const [dPrivacy, setDPrivacy] = useState(false);
  const [dOrder, setDOrder] = useState(documents.length + 1);

  // 7. Map pin category/notes
  const [newPinCategory, setNewPinCategory] = useState<MapPinItem['category']>('Lokasi Event');
  const [newPinNotes, setNewPinNotes] = useState('');

  useEffect(() => {
    setSiteForm(siteContent);
  }, [siteContent]);

  useEffect(() => {
    if (isOpen && initialTab) {
      setActiveTab(initialTab);
    }
  }, [isOpen, initialTab]);

  const fetchMessages = async () => {
    setLoadingMsgs(true);
    try {
      const list = await loadAdminMessages();
      setMessages(list);
    } catch {
      setBannerMsg({ type: 'err', text: 'Gagal memuat kotak masuk pesan.' });
    } finally {
      setLoadingMsgs(false);
    }
  };

  const fetchNews = async () => {
    setLoadingNews(true);
    try {
      const list = await loadAdminNewsArticles();
      setNewsList(list);
    } catch {
      setBannerMsg({ type: 'err', text: 'Gagal memuat daftar berita redaksi.' });
    } finally {
      setLoadingNews(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      void fetchMessages();
      void fetchNews();
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const notifyOk = (text: string) => setBannerMsg({ type: 'ok', text });
  const notifyErr = (err: unknown, fallback: string) =>
    setBannerMsg({ type: 'err', text: err instanceof Error ? err.message : fallback });

  const handleSaveSite = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      await saveSiteContent(siteForm);
      await onRefreshCms();
      notifyOk('Perubahan beranda & pengaturan web berhasil disimpan.');
    } catch (err) {
      notifyErr(err, 'Gagal menyimpan perubahan beranda.');
    } finally {
      setBusy(false);
    }
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>, addToGallery = false) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setBusy(true);
    try {
      const res = await uploadAssetToServer(file, 'photos');
      if (addToGallery) {
        setPGalleryText((prev) => (prev.trim() ? `${prev.trim()}\n${res.url}` : res.url));
      } else {
        setPImage(res.url);
        if (!pGalleryText.trim()) setPGalleryText(res.url);
      }
      notifyOk(`Foto ${res.fileName} berhasil diunggah ke server.`);
    } catch (err) {
      notifyErr(err, 'Gagal mengunggah foto.');
    } finally {
      setBusy(false);
      e.target.value = '';
    }
  };

  const resetPortfolioForm = () => {
    setEditingPortfolioId(null);
    setPTitle('');
    setPClient('');
    setPLocation('');
    setPYear(String(new Date().getFullYear()));
    setPCategory('Festival & Hiburan');
    setPScale('');
    setPImage('');
    setPGalleryText('');
    setPDescription('');
    setPDeliverablesText('');
    setPShowInHero(true);
    setPOrder(portfolio.length + 1);
  };

  const handleEditPortfolio = (item: PortfolioItem) => {
    setEditingPortfolioId(item.id);
    setPTitle(item.title);
    setPClient(item.client);
    setPLocation(item.location);
    setPYear(item.year);
    setPCategory(item.category);
    setPScale(item.scale);
    setPImage(item.image);
    setPGalleryText(item.gallery.join('\n'));
    setPDescription(item.description);
    setPDeliverablesText(item.deliverables.join('\n'));
    setPShowInHero(Boolean(item.showInHero));
    setPOrder(item.order || 1);
  };

  const handleSavePortfolio = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pTitle.trim() || !pImage.trim()) {
      notifyErr(new Error('Judul acara dan URL/unggah foto utama wajib diisi.'), '');
      return;
    }
    setBusy(true);
    try {
      const gallery = pGalleryText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean);
      const deliverables = pDeliverablesText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean);

      await savePortfolioItem({
        id: editingPortfolioId || `prj-${Date.now()}`,
        title: pTitle,
        client: pClient || 'Klien Korporat / Instansi',
        location: pLocation || 'Indonesia',
        year: pYear || String(new Date().getFullYear()),
        category: pCategory,
        scale: pScale || 'Produksi Acara Penuh',
        image: pImage,
        gallery: gallery.length > 0 ? gallery : [pImage],
        description: pDescription || pTitle,
        deliverables: deliverables.length > 0 ? deliverables : ['Manajemen Acara Penuh'],
        showInHero: pShowInHero,
        order: pOrder,
      });
      await onRefreshCms();
      resetPortfolioForm();
      notifyOk('Foto & data portofolio berhasil disimpan.');
    } catch (err) {
      notifyErr(err, 'Gagal menyimpan portofolio.');
    } finally {
      setBusy(false);
    }
  };

  const resetServiceForm = () => {
    setEditingServiceId(null);
    setSCode(String(services.length + 1).padStart(2, '0'));
    setSCategory('MICE & Korporat');
    setSTitle('');
    setSSummary('');
    setSHighlightsText('');
    setSOrder(services.length + 1);
  };

  const handleSaveService = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sTitle.trim() || !sSummary.trim()) {
      notifyErr(new Error('Judul dan ringkasan layanan wajib diisi.'), '');
      return;
    }
    setBusy(true);
    try {
      await saveServiceItem({
        id: editingServiceId || `svc-${Date.now()}`,
        code: sCode || '01',
        category: sCategory,
        title: sTitle,
        summary: sSummary,
        highlights: sHighlightsText
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean),
        order: sOrder,
      });
      await onRefreshCms();
      resetServiceForm();
      notifyOk('Layanan berhasil disimpan.');
    } catch (err) {
      notifyErr(err, 'Gagal menyimpan layanan.');
    } finally {
      setBusy(false);
    }
  };

  const resetLegalForm = () => {
    setEditingLegalId(null);
    setLLabel('');
    setLValue('');
    setLDetail('');
    setLCopyable(true);
    setLOrder(legalRecords.length + 1);
  };

  const handleSaveLegal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!lLabel.trim() || !lValue.trim()) {
      notifyErr(new Error('Nama izin dan nomor/nilai legalitas wajib diisi.'), '');
      return;
    }
    setBusy(true);
    try {
      await saveLegalRecord({
        id: editingLegalId || `leg-${Date.now()}`,
        label: lLabel,
        value: lValue,
        detail: lDetail,
        copyable: lCopyable,
        order: lOrder,
      });
      await onRefreshCms();
      resetLegalForm();
      notifyOk('Data legalitas / izin usaha berhasil disimpan.');
    } catch (err) {
      notifyErr(err, 'Gagal menyimpan izin usaha.');
    } finally {
      setBusy(false);
    }
  };

  const resetKbliForm = () => {
    setEditingKbliId(null);
    setKCode('');
    setKTitle('');
    setKGroup('EO, MICE & Kreatif');
    setKRisk('Rendah');
    setKStatus('Terbit');
  };

  const handleSaveKbli = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!kCode.trim() || !kTitle.trim()) {
      notifyErr(new Error('Kode KBLI (angka) dan judul klasifikasi wajib diisi.'), '');
      return;
    }
    setBusy(true);
    try {
      await saveKbliItem({
        id: editingKbliId || kCode.replace(/[^0-9]/g, ''),
        code: kCode,
        title: kTitle,
        group: kGroup,
        risk: kRisk,
        status: kStatus,
      });
      await onRefreshCms();
      resetKbliForm();
      notifyOk('Kode KBLI berhasil disimpan.');
    } catch (err) {
      notifyErr(err, 'Gagal menyimpan KBLI.');
    } finally {
      setBusy(false);
    }
  };

  const handleDocUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setBusy(true);
    try {
      const res = await uploadAssetToServer(file, 'documents');
      setDUrl(res.url);
      if (!dFileName.trim()) setDFileName(res.fileName);
      const mb = (res.sizeBytes / (1024 * 1024)).toFixed(2);
      setDMeta(`PDF Resmi · ${mb} MB`);
      notifyOk(`Berkas ${res.fileName} berhasil diunggah.`);
    } catch (err) {
      notifyErr(err, 'Gagal mengunggah berkas PDF.');
    } finally {
      setBusy(false);
      e.target.value = '';
    }
  };

  const resetDocForm = () => {
    setEditingDocId(null);
    setDTitle('');
    setDSubtitle('');
    setDMeta('PDF Resmi');
    setDUrl('');
    setDFileName('');
    setDHighlightsText('');
    setDPrivacy(false);
    setDOrder(documents.length + 1);
  };

  const handleSaveDoc = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!dTitle.trim() || !dUrl.trim()) {
      notifyErr(new Error('Judul dokumen dan URL/unggah PDF wajib diisi.'), '');
      return;
    }
    setBusy(true);
    try {
      await saveDocumentItem({
        id: editingDocId || `doc-${Date.now()}`,
        title: dTitle,
        subtitle: dSubtitle || dTitle,
        meta: dMeta || 'PDF Resmi',
        url: dUrl,
        fileName: dFileName || 'Dokumen-Resmi.pdf',
        highlights: dHighlightsText
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean),
        hasPrivacyNotice: dPrivacy,
        order: dOrder,
      });
      await onRefreshCms();
      resetDocForm();
      notifyOk('Berkas dokumen resmi berhasil disimpan.');
    } catch (err) {
      notifyErr(err, 'Gagal menyimpan dokumen.');
    } finally {
      setBusy(false);
    }
  };

  const handleAddMapPin = async (place: {
    title: string;
    address: string;
    placeId: string;
    lat: number;
    lng: number;
  }) => {
    setBusy(true);
    try {
      await saveMapPin({
        id: `pin-${Date.now()}`,
        title: place.title,
        category: newPinCategory,
        address: place.address,
        placeId: place.placeId,
        lat: place.lat,
        lng: place.lng,
        notes: newPinNotes,
      });
      setNewPinNotes('');
      await onRefreshCms();
      notifyOk(`Pin lokasi "${place.title}" ditambahkan ke peta.`);
    } catch (err) {
      notifyErr(err, 'Gagal menambah pin peta.');
    } finally {
      setBusy(false);
    }
  };

  const handleSyncDefaults = async () => {
    setBusy(true);
    try {
      await syncDefaultsToFirestore();
      await onRefreshCms();
      notifyOk('Seluruh data bawaan perusahaan disinkronkan ke cloud database.');
    } catch (err) {
      notifyErr(err, 'Gagal menyinkronkan data bawaan.');
    } finally {
      setBusy(false);
    }
  };

  const handleLogout = async () => {
    await signOut(auth);
    onClose();
  };

  const resetNewsForm = () => {
    setEditingNewsId(null);
    setNTitle('');
    setNCategory('Nasional');
    setNDateline('JAKARTA');
    setNAuthor('Redaksi Nusantara Satu Negeri');
    setNPublishedDate(
      new Intl.DateTimeFormat('id-ID', { day: '2-digit', month: 'long', year: 'numeric' }).format(
        new Date()
      )
    );
    setNReadMinutes(3);
    setNCoverImage('/assets/portfolio/pesawaran-stage.jpg');
    setNImageCaption('');
    setNSummary('');
    setNContent('');
    setNTagsText('');
    setNIsHeadline(false);
    setNStatus('terbit');
    setNOrder(1);
  };

  const handleNewsPhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setBusy(true);
    try {
      const res = await uploadAssetToServer(file, 'photos');
      setNCoverImage(res.url);
      notifyOk(`Foto berita ${res.fileName} berhasil diunggah.`);
    } catch (err) {
      notifyErr(err, 'Gagal mengunggah foto berita.');
    } finally {
      setBusy(false);
      e.target.value = '';
    }
  };

  const handleSaveNews = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nTitle.trim() || !nSummary.trim() || !nContent.trim() || !nCoverImage.trim()) {
      notifyErr(new Error('Judul, foto sampul, ringkasan, dan isi berita wajib diisi.'), '');
      return;
    }
    setBusy(true);
    try {
      await saveNewsArticle({
        id: editingNewsId || `news-${Date.now()}`,
        title: nTitle,
        slug: buildNewsSlug(nTitle),
        category: nCategory,
        cityDateline: nDateline || 'JAKARTA',
        author: nAuthor || 'Redaksi Nusantara Satu Negeri',
        summary: nSummary,
        content: nContent,
        coverImage: nCoverImage,
        imageCaption: nImageCaption,
        publishedDate: nPublishedDate,
        readMinutes: nReadMinutes,
        isHeadline: nIsHeadline,
        status: nStatus,
        tags: nTagsText
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean)
          .slice(0, 6),
        order: nOrder,
      });
      await fetchNews();
      await onRefreshCms();
      resetNewsForm();
      notifyOk('Berita NUSANTARA SATU NEGERI berhasil disimpan.');
    } catch (err) {
      notifyErr(err, 'Gagal menyimpan berita.');
    } finally {
      setBusy(false);
    }
  };

  const filteredMessages = messages.filter((m) =>
    msgFilter === 'Semua' ? true : m.status === msgFilter
  );
  const newMessageCount = messages.filter((m) => m.status === 'baru').length;

  const tabs: { id: DashboardTab; label: string; icon: React.ReactNode; badge?: number }[] = [
    { id: 'messages', label: 'Pesan Masuk', icon: <Inbox className="w-4 h-4" />, badge: newMessageCount },
    { id: 'news', label: 'Nusantara Satu Negeri', icon: <Newspaper className="w-4 h-4" /> },
    { id: 'home', label: 'Edit Beranda', icon: <Home className="w-4 h-4" /> },
    { id: 'portfolio', label: 'Foto & Portofolio', icon: <ImageIcon className="w-4 h-4" /> },
    { id: 'services', label: 'Layanan', icon: <Briefcase className="w-4 h-4" /> },
    { id: 'legal', label: 'Izin & Legalitas', icon: <ShieldCheck className="w-4 h-4" /> },
    { id: 'documents', label: 'File & Dokumen', icon: <FileCheck2 className="w-4 h-4" /> },
    { id: 'settings', label: 'Maps & Pengaturan Web', icon: <Settings className="w-4 h-4" /> },
  ];

  const mapsApiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-sm p-2 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="owner-dashboard-title"
    >
      <div className="relative w-full max-w-6xl h-[92vh] rounded-2xl bg-white dark:bg-slate-900 border border-purple-100 dark:border-slate-800 shadow-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="ban-top-banner px-5 py-3.5 border-b border-purple-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#6f2282] text-white flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h2 id="owner-dashboard-title" className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                Panel Manajemen Pemilik — {siteContent.brandName}
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-300">
                Masuk sebagai {auth.currentUser?.email}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleSyncDefaults}
              disabled={busy}
              className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-3.5 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 cursor-pointer"
            >
              <Database className="w-3.5 h-3.5 text-[#6f2282]" />
              <span>Sinkronkan Data Bawaan</span>
            </button>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 px-3.5 py-1.5 text-xs font-semibold text-rose-700 dark:text-rose-300 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Keluar</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-white/90 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 flex items-center justify-center cursor-pointer"
              aria-label="Tutup panel manajemen"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="border-b border-slate-200 dark:border-slate-800 px-4 py-2 flex items-center gap-1.5 overflow-x-auto bg-slate-50/80 dark:bg-slate-950/50 shrink-0">
          {tabs.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                  active
                    ? 'bg-[#6f2282] text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-800'
                }`}
              >
                {tab.icon}
                <span>{tab.label}</span>
                {typeof tab.badge === 'number' && tab.badge > 0 && (
                  <span className="ml-1 px-1.5 py-0.5 rounded-full bg-amber-400 text-slate-950 text-[10px] font-bold tabular-nums">
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Feedback Banner */}
        {bannerMsg && (
          <div
            className={`px-5 py-2.5 text-xs font-semibold flex items-center justify-between gap-2 shrink-0 ${
              bannerMsg.type === 'ok'
                ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-200 border-b border-emerald-200 dark:border-emerald-800'
                : 'bg-rose-50 dark:bg-rose-950/50 text-rose-800 dark:text-rose-200 border-b border-rose-200 dark:border-rose-800'
            }`}
          >
            <span className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              {bannerMsg.text}
            </span>
            <button type="button" onClick={() => setBannerMsg(null)} className="cursor-pointer">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Tab Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-6">
          {/* TAB 1: PESAN MASUK */}
          {activeTab === 'messages' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
                    Kotak Masuk Permintaan Kerja Sama &amp; Brief Klien
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Semua pengajuan dari formulir konsultasi &amp; modal brief tersimpan di sini secara real-time.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  {(['Semua', 'baru', 'diproses', 'selesai'] as const).map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setMsgFilter(st)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize cursor-pointer ${
                        msgFilter === st
                          ? 'bg-[#6f2282] text-white'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={fetchMessages}
                    className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 cursor-pointer"
                    title="Muat ulang pesan"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${loadingMsgs ? 'animate-spin' : ''}`} />
                  </button>
                </div>
              </div>

              {filteredMessages.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 p-8 text-center text-xs text-slate-500 dark:text-slate-400">
                  Belum ada pesan masuk pada filter &ldquo;{msgFilter}&rdquo;.
                </div>
              ) : (
                <div className="space-y-3">
                  {filteredMessages.map((msg) => (
                    <div
                      key={msg.id}
                      className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50 p-4 space-y-2.5"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-sm font-bold text-slate-900 dark:text-white">
                              {msg.picName}
                            </span>
                            <span className="text-xs font-semibold text-[#6f2282] dark:text-purple-300">
                              — {msg.organization}
                            </span>
                            <span
                              className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-md ${
                                msg.status === 'baru'
                                  ? 'bg-amber-100 text-amber-800'
                                  : msg.status === 'diproses'
                                    ? 'bg-sky-100 text-sky-800'
                                    : 'bg-emerald-100 text-emerald-800'
                              }`}
                            >
                              {msg.status}
                            </span>
                          </div>
                          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                            Kontak: <span className="font-semibold text-slate-700 dark:text-slate-200">{msg.contact}</span> · Jenis: {msg.eventType} · {msg.createdAtText}
                          </p>
                        </div>

                        <div className="flex items-center gap-2">
                          <select
                            value={msg.status}
                            onChange={async (e) => {
                              const next = e.target.value as ClientMessageItem['status'];
                              await updateMessageStatus(msg.id, next);
                              await fetchMessages();
                            }}
                            className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1 text-xs font-semibold text-slate-700 dark:text-slate-200"
                          >
                            <option value="baru">Baru</option>
                            <option value="diproses">Diproses</option>
                            <option value="selesai">Selesai</option>
                          </select>
                          <button
                            type="button"
                            onClick={async () => {
                              await deleteMessageItem(msg.id);
                              await fetchMessages();
                            }}
                            className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
                            title="Hapus pesan"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      {(msg.scale || msg.location || msg.targetDate || (msg.needs && msg.needs.length > 0)) && (
                        <p className="text-xs text-slate-600 dark:text-slate-300">
                          {msg.scale && `Skala: ${msg.scale} · `}
                          {msg.location && `Lokasi: ${msg.location} · `}
                          {msg.targetDate && `Jadwal: ${msg.targetDate} · `}
                          {msg.needs && msg.needs.length > 0 && `Kebutuhan: ${msg.needs.join(', ')}`}
                        </p>
                      )}

                      {msg.notes && (
                        <p className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200/70 dark:border-slate-700 p-3 text-xs text-slate-700 dark:text-slate-200 whitespace-pre-wrap">
                          {msg.notes}
                        </p>
                      )}

                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        <a
                          href={`https://wa.me/${siteContent.whatsappNumber}?text=${encodeURIComponent(
                            `Halo ${msg.picName} (${msg.organization}), menindaklanjuti brief ${msg.eventType} dari website ${siteContent.brandName}...`
                          )}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 text-white px-3.5 py-1.5 text-[11px] font-semibold"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                          <span>Balas via WhatsApp</span>
                        </a>
                        {msg.contact.includes('@') && (
                          <a
                            href={`mailto:${msg.contact}?subject=${encodeURIComponent(
                              `Tindak Lanjut Kerja Sama Event — ${siteContent.brandName}`
                            )}`}
                            className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-1.5 text-[11px] font-semibold text-slate-700 dark:text-slate-200"
                          >
                            <Mail className="w-3.5 h-3.5" />
                            <span>Balas Email</span>
                          </a>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 1B: REDAKSI NUSANTARA SATU NEGERI */}
          {activeTab === 'news' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <form
                onSubmit={handleSaveNews}
                className="lg:col-span-6 rounded-2xl border border-purple-100 dark:border-slate-800 p-4 sm:p-5 space-y-3 bg-slate-50/50 dark:bg-slate-800/30"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <NusantaraSatuLogo size="sm" />
                    <div>
                      <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                        {editingNewsId ? 'Edit Berita' : 'Tulis Berita Baru — NUSANTARA SATU NEGERI'}
                      </h3>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        Terbitkan liputan nasional, rilis resmi, dan warta kegiatan {siteContent.brandName}.
                      </p>
                    </div>
                  </div>
                  {editingNewsId && (
                    <button
                      type="button"
                      onClick={resetNewsForm}
                      className="text-xs font-semibold text-slate-500 hover:underline cursor-pointer"
                    >
                      Batal Edit
                    </button>
                  )}
                </div>

                <input
                  type="text"
                  value={nTitle}
                  onChange={(e) => setNTitle(e.target.value)}
                  placeholder="Judul Berita Nasional (minimal 5 karakter) *"
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-xs font-semibold text-slate-900 dark:text-white"
                />

                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={nCategory}
                    onChange={(e) => setNCategory(e.target.value as NewsCategory)}
                    className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-2.5 py-2 text-xs text-slate-900 dark:text-white"
                  >
                    <option value="Nasional">Nasional</option>
                    <option value="MICE & Korporat">MICE &amp; Korporat</option>
                    <option value="Festival & Budaya">Festival &amp; Budaya</option>
                    <option value="Rilis Resmi">Rilis Resmi</option>
                    <option value="Liputan Daerah">Liputan Daerah</option>
                  </select>
                  <input
                    type="text"
                    value={nDateline}
                    onChange={(e) => setNDateline(e.target.value)}
                    placeholder="Kota Liputan (mis. JAKARTA)"
                    className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-xs text-slate-900 dark:text-white"
                  />
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <input
                    type="text"
                    value={nAuthor}
                    onChange={(e) => setNAuthor(e.target.value)}
                    placeholder="Penulis / Redaksi"
                    className="col-span-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-xs text-slate-900 dark:text-white"
                  />
                  <input
                    type="text"
                    value={nPublishedDate}
                    onChange={(e) => setNPublishedDate(e.target.value)}
                    placeholder="Tanggal Terbit"
                    className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-xs text-slate-900 dark:text-white"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                    Foto Liputan Utama (Unggah foto atau tempel URL) *
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={nCoverImage}
                      onChange={(e) => setNCoverImage(e.target.value)}
                      placeholder="/assets/portfolio/... atau /uploads/photos/..."
                      className="flex-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-xs text-slate-900 dark:text-white"
                    />
                    <label className="inline-flex items-center gap-1 rounded-xl bg-[#6f2282] text-white px-3 py-2 text-xs font-semibold cursor-pointer shrink-0">
                      <Upload className="w-3.5 h-3.5" />
                      <span>Unggah</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleNewsPhotoUpload}
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>

                <input
                  type="text"
                  value={nImageCaption}
                  onChange={(e) => setNImageCaption(e.target.value)}
                  placeholder="Keterangan foto / Fig. (opsional)"
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-xs text-slate-900 dark:text-white"
                />

                <textarea
                  rows={2}
                  value={nSummary}
                  onChange={(e) => setNSummary(e.target.value)}
                  placeholder="Teras / Ringkasan berita singkat (minimal 10 karakter) *"
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-xs text-slate-900 dark:text-white"
                />

                <textarea
                  rows={6}
                  value={nContent}
                  onChange={(e) => setNContent(e.target.value)}
                  placeholder="Isi berita lengkap (pisahkan paragraf dengan Enter 2x; awali subjudul dengan ## Judul Subjudul) *"
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-xs text-slate-900 dark:text-white"
                />

                <div className="grid grid-cols-3 gap-2">
                  <input
                    type="text"
                    value={nTagsText}
                    onChange={(e) => setNTagsText(e.target.value)}
                    placeholder="Tag (pisah koma)"
                    className="col-span-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-xs text-slate-900 dark:text-white"
                  />
                  <select
                    value={nStatus}
                    onChange={(e) => setNStatus(e.target.value as 'terbit' | 'draf')}
                    className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-2.5 py-2 text-xs font-semibold text-slate-900 dark:text-white"
                  >
                    <option value="terbit">Terbit (Publik)</option>
                    <option value="draf">Draf (Privat)</option>
                  </select>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-700 dark:text-slate-300">
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={nIsHeadline}
                      onChange={(e) => setNIsHeadline(e.target.checked)}
                    />
                    <span>Jadikan Berita Utama (Headline)</span>
                  </label>
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] text-slate-500">Urutan:</span>
                    <input
                      type="number"
                      min={1}
                      value={nOrder}
                      onChange={(e) => setNOrder(Number(e.target.value) || 1)}
                      className="w-16 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-2 py-1 text-xs"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={busy}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#7e22ce] to-[#9333ea] text-white px-5 py-2.5 text-xs font-semibold cursor-pointer disabled:opacity-60"
                >
                  <Save className="w-4 h-4" />
                  <span>{editingNewsId ? 'Simpan Perubahan Berita' : 'Terbitkan ke NUSANTARA SATU NEGERI'}</span>
                </button>
              </form>

              <div className="lg:col-span-6 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    Daftar Berita Redaksi ({newsList.length})
                  </h3>
                  <button
                    type="button"
                    onClick={fetchNews}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1 text-xs text-slate-600 dark:text-slate-300 cursor-pointer"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${loadingNews ? 'animate-spin' : ''}`} />
                    <span>Muat Ulang</span>
                  </button>
                </div>

                <div className="space-y-2.5 max-h-[620px] overflow-y-auto pr-1">
                  {newsList.map((item) => (
                    <div
                      key={item.id}
                      className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800/60 p-3 flex items-start justify-between gap-3"
                    >
                      <div className="flex items-start gap-3 min-w-0">
                        <img
                          src={item.coverImage}
                          alt={item.title}
                          referrerPolicy="no-referrer"
                          className="w-16 h-12 rounded-lg object-cover shrink-0 bg-slate-200"
                        />
                        <div className="min-w-0">
                          <p className="text-[11px] font-bold uppercase text-[#6f2282] dark:text-purple-300">
                            {item.status === 'terbit' ? 'TERBIT' : 'DRAF'}
                            {item.isHeadline ? ' · HEADLINE' : ''} · {item.category}
                          </p>
                          <p className="text-xs font-bold text-slate-900 dark:text-white line-clamp-2">
                            {item.title}
                          </p>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400">
                            {item.cityDateline} · {item.publishedDate}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingNewsId(item.id);
                            setNTitle(item.title);
                            setNCategory(item.category);
                            setNDateline(item.cityDateline);
                            setNAuthor(item.author);
                            setNPublishedDate(item.publishedDate);
                            setNReadMinutes(item.readMinutes);
                            setNCoverImage(item.coverImage);
                            setNImageCaption(item.imageCaption || '');
                            setNSummary(item.summary);
                            setNContent(item.content);
                            setNTagsText((item.tags || []).join(', '));
                            setNIsHeadline(Boolean(item.isHeadline));
                            setNStatus(item.status);
                            setNOrder(item.order || 1);
                          }}
                          className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 cursor-pointer"
                          title="Edit berita"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            await deleteNewsArticle(item.id);
                            await fetchNews();
                            await onRefreshCms();
                            notifyOk('Berita dihapus.');
                          }}
                          className="p-1.5 rounded-lg border border-rose-200 text-rose-600 cursor-pointer"
                          title="Hapus berita"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: EDIT BERANDA */}
          {activeTab === 'home' && (
            <form onSubmit={handleSaveSite} className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Subjudul Banner Atas
                  </label>
                  <input
                    type="text"
                    value={siteForm.bannerSubtitle}
                    onChange={(e) => setSiteForm({ ...siteForm, bannerSubtitle: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 py-2 text-xs text-slate-900 dark:text-white"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Eyebrow Kiri
                    </label>
                    <input
                      type="text"
                      value={siteForm.heroEyebrowLeft}
                      onChange={(e) => setSiteForm({ ...siteForm, heroEyebrowLeft: e.target.value })}
                      className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs text-slate-900 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Eyebrow Kanan
                    </label>
                    <input
                      type="text"
                      value={siteForm.heroEyebrowRight}
                      onChange={(e) => setSiteForm({ ...siteForm, heroEyebrowRight: e.target.value })}
                      className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs text-slate-900 dark:text-white"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Judul Gradien Beranda
                  </label>
                  <input
                    type="text"
                    value={siteForm.heroGradientTitle}
                    onChange={(e) => setSiteForm({ ...siteForm, heroGradientTitle: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 py-2 text-xs text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Judul Utama Beranda
                  </label>
                  <input
                    type="text"
                    value={siteForm.heroMainTitle}
                    onChange={(e) => setSiteForm({ ...siteForm, heroMainTitle: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 py-2 text-xs text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Paragraf Pengantar Beranda
                </label>
                <textarea
                  rows={2}
                  value={siteForm.heroDescription}
                  onChange={(e) => setSiteForm({ ...siteForm, heroDescription: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 py-2 text-xs text-slate-900 dark:text-white"
                />
              </div>

              <div className="rounded-2xl border border-purple-100 dark:border-slate-800 p-4 space-y-3 bg-purple-50/30 dark:bg-slate-800/30">
                <h4 className="text-xs font-bold text-[#6f2282] dark:text-purple-300">
                  Kotak Ajakan Kolaborasi &amp; 3 Keunggulan
                </h4>
                <input
                  type="text"
                  value={siteForm.collabTitle}
                  onChange={(e) => setSiteForm({ ...siteForm, collabTitle: e.target.value })}
                  placeholder="Judul Kotak Kolaborasi"
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-xs text-slate-900 dark:text-white"
                />
                <textarea
                  rows={2}
                  value={siteForm.collabDescription}
                  onChange={(e) => setSiteForm({ ...siteForm, collabDescription: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-xs text-slate-900 dark:text-white"
                />
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <input
                    type="text"
                    value={siteForm.collabPoint1}
                    onChange={(e) => setSiteForm({ ...siteForm, collabPoint1: e.target.value })}
                    className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-xs text-slate-900 dark:text-white"
                  />
                  <input
                    type="text"
                    value={siteForm.collabPoint2}
                    onChange={(e) => setSiteForm({ ...siteForm, collabPoint2: e.target.value })}
                    className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-xs text-slate-900 dark:text-white"
                  />
                  <input
                    type="text"
                    value={siteForm.collabPoint3}
                    onChange={(e) => setSiteForm({ ...siteForm, collabPoint3: e.target.value })}
                    className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-xs text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {[1, 2, 3, 4].map((idx) => {
                  const valKey = `stat${idx}Value` as keyof SiteContentConfig;
                  const lblKey = `stat${idx}Label` as keyof SiteContentConfig;
                  return (
                    <div
                      key={idx}
                      className="rounded-xl border border-slate-200 dark:border-slate-700 p-3 space-y-2"
                    >
                      <p className="text-[11px] font-bold text-slate-500">Kartu Statistik #{idx}</p>
                      <input
                        type="text"
                        value={String(siteForm[valKey])}
                        onChange={(e) => setSiteForm({ ...siteForm, [valKey]: e.target.value })}
                        className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-2.5 py-1.5 text-xs font-bold text-slate-900 dark:text-white"
                      />
                      <input
                        type="text"
                        value={String(siteForm[lblKey])}
                        onChange={(e) => setSiteForm({ ...siteForm, [lblKey]: e.target.value })}
                        className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-2.5 py-1.5 text-xs text-slate-900 dark:text-white"
                      />
                    </div>
                  );
                })}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Teks Tombol Utama (WhatsApp)
                  </label>
                  <input
                    type="text"
                    value={siteForm.ctaPrimaryLabel}
                    onChange={(e) => setSiteForm({ ...siteForm, ctaPrimaryLabel: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 py-2 text-xs text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Teks Tombol Kedua (Brief)
                  </label>
                  <input
                    type="text"
                    value={siteForm.ctaSecondaryLabel}
                    onChange={(e) => setSiteForm({ ...siteForm, ctaSecondaryLabel: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3.5 py-2 text-xs text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={busy}
                  className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#7e22ce] to-[#9333ea] text-white px-6 py-2.5 text-xs font-semibold shadow-sm cursor-pointer disabled:opacity-60"
                >
                  <Save className="w-4 h-4" />
                  <span>{busy ? 'Menyimpan...' : 'Simpan Perubahan Beranda'}</span>
                </button>
              </div>
            </form>
          )}

          {/* TAB 3: FOTO & PORTOFOLIO */}
          {activeTab === 'portfolio' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <form
                onSubmit={handleSavePortfolio}
                className="lg:col-span-5 rounded-2xl border border-purple-100 dark:border-slate-800 p-4 space-y-3 bg-slate-50/50 dark:bg-slate-800/30"
              >
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    {editingPortfolioId ? 'Edit Foto & Portofolio' : 'Tambah Foto & Portofolio Baru'}
                  </h3>
                  {editingPortfolioId && (
                    <button
                      type="button"
                      onClick={resetPortfolioForm}
                      className="text-xs font-semibold text-slate-500 hover:underline cursor-pointer"
                    >
                      Batal Edit
                    </button>
                  )}
                </div>

                <input
                  type="text"
                  value={pTitle}
                  onChange={(e) => setPTitle(e.target.value)}
                  placeholder="Judul Acara *"
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-xs text-slate-900 dark:text-white"
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={pClient}
                    onChange={(e) => setPClient(e.target.value)}
                    placeholder="Klien / Instansi"
                    className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-xs text-slate-900 dark:text-white"
                  />
                  <input
                    type="text"
                    value={pLocation}
                    onChange={(e) => setPLocation(e.target.value)}
                    placeholder="Lokasi Kota"
                    className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-xs text-slate-900 dark:text-white"
                  />
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <select
                    value={pCategory}
                    onChange={(e) => setPCategory(e.target.value as PortfolioItem['category'])}
                    className="col-span-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-2.5 py-2 text-xs text-slate-900 dark:text-white"
                  >
                    <option value="Festival & Hiburan">Festival &amp; Hiburan</option>
                    <option value="MICE & Pemerintahan">MICE &amp; Pemerintahan</option>
                    <option value="Produksi & Teknis">Produksi &amp; Teknis</option>
                  </select>
                  <input
                    type="text"
                    value={pYear}
                    onChange={(e) => setPYear(e.target.value)}
                    placeholder="Tahun"
                    className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-2.5 py-2 text-xs text-slate-900 dark:text-white"
                  />
                </div>
                <input
                  type="text"
                  value={pScale}
                  onChange={(e) => setPScale(e.target.value)}
                  placeholder="Skala Acara (misal: 10.000+ Pengunjung · Ballroom)"
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-xs text-slate-900 dark:text-white"
                />

                <div className="space-y-1.5">
                  <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                    Foto Utama (Unggah langsung atau tempel URL) *
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={pImage}
                      onChange={(e) => setPImage(e.target.value)}
                      placeholder="/assets/portfolio/... atau https://..."
                      className="flex-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-xs text-slate-900 dark:text-white"
                    />
                    <label className="inline-flex items-center gap-1 rounded-xl bg-sky-600 text-white px-3 py-2 text-xs font-semibold cursor-pointer shrink-0">
                      <Upload className="w-3.5 h-3.5" />
                      <span>Unggah</span>
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={(e) => handlePhotoUpload(e, false)}
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                      Galeri Foto Tambahan (1 URL per baris)
                    </label>
                    <label className="text-[11px] font-semibold text-[#6f2282] dark:text-purple-300 cursor-pointer hover:underline">
                      + Unggah ke Galeri
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={(e) => handlePhotoUpload(e, true)}
                        className="hidden"
                      />
                    </label>
                  </div>
                  <textarea
                    rows={2}
                    value={pGalleryText}
                    onChange={(e) => setPGalleryText(e.target.value)}
                    placeholder="/uploads/photos/foto-1.jpg"
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-xs text-slate-900 dark:text-white"
                  />
                </div>

                <textarea
                  rows={2}
                  value={pDescription}
                  onChange={(e) => setPDescription(e.target.value)}
                  placeholder="Deskripsi singkat acara & pencapaian..."
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-xs text-slate-900 dark:text-white"
                />
                <textarea
                  rows={2}
                  value={pDeliverablesText}
                  onChange={(e) => setPDeliverablesText(e.target.value)}
                  placeholder="Lingkup pekerjaan (1 poin per baris)"
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-xs text-slate-900 dark:text-white"
                />

                <label className="flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={pShowInHero}
                    onChange={(e) => setPShowInHero(e.target.checked)}
                    className="rounded border-slate-300"
                  />
                  <span>Tampilkan di Carousel Foto Beranda Atas</span>
                </label>

                <button
                  type="submit"
                  disabled={busy}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#7e22ce] to-[#9333ea] text-white px-5 py-2.5 text-xs font-semibold cursor-pointer disabled:opacity-60"
                >
                  <Save className="w-4 h-4" />
                  <span>{editingPortfolioId ? 'Simpan Perubahan Foto' : 'Simpan Foto & Portofolio'}</span>
                </button>
              </form>

              <div className="lg:col-span-7 space-y-3">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  Daftar Foto &amp; Portofolio ({portfolio.length})
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {portfolio.map((item) => (
                    <div
                      key={item.id}
                      className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800/60 overflow-hidden flex flex-col justify-between"
                    >
                      <div>
                        <div className="aspect-[16/9] bg-slate-900 relative">
                          <img
                            src={item.image}
                            alt={item.title}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                          />
                          {item.showInHero && (
                            <span className="absolute top-2 left-2 rounded-md bg-[#6f2282] text-white px-2 py-0.5 text-[10px] font-bold">
                              Carousel Beranda
                            </span>
                          )}
                        </div>
                        <div className="p-3">
                          <p className="text-xs font-bold text-slate-900 dark:text-white line-clamp-1">
                            {item.title}
                          </p>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400">
                            {item.category} · {item.year}
                          </p>
                        </div>
                      </div>
                      <div className="px-3 pb-3 flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => handleEditPortfolio(item)}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1 text-[11px] font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
                        >
                          <Edit3 className="w-3 h-3" />
                          <span>Edit</span>
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            await deletePortfolioItem(item.id);
                            await onRefreshCms();
                            notifyOk('Item portofolio dihapus.');
                          }}
                          className="inline-flex items-center gap-1 rounded-lg border border-rose-200 dark:border-rose-800 px-2.5 py-1 text-[11px] font-semibold text-rose-600 cursor-pointer"
                        >
                          <Trash2 className="w-3 h-3" />
                          <span>Hapus</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: LAYANAN */}
          {activeTab === 'services' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <form
                onSubmit={handleSaveService}
                className="lg:col-span-5 rounded-2xl border border-purple-100 dark:border-slate-800 p-4 space-y-3 bg-slate-50/50 dark:bg-slate-800/30"
              >
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    {editingServiceId ? 'Ubah Layanan' : 'Tambah Layanan Baru'}
                  </h3>
                  {editingServiceId && (
                    <button
                      type="button"
                      onClick={resetServiceForm}
                      className="text-xs font-semibold text-slate-500 hover:underline cursor-pointer"
                    >
                      Batal
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <input
                    type="text"
                    value={sCode}
                    onChange={(e) => setSCode(e.target.value)}
                    placeholder="Kode (01)"
                    className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-xs text-slate-900 dark:text-white"
                  />
                  <select
                    value={sCategory}
                    onChange={(e) => setSCategory(e.target.value as ServiceItem['category'])}
                    className="col-span-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-2.5 py-2 text-xs text-slate-900 dark:text-white"
                  >
                    <option value="MICE & Korporat">MICE &amp; Korporat</option>
                    <option value="Konser & Festival">Konser &amp; Festival</option>
                    <option value="Produksi & Multimedia">Produksi &amp; Multimedia</option>
                  </select>
                </div>

                <input
                  type="text"
                  value={sTitle}
                  onChange={(e) => setSTitle(e.target.value)}
                  placeholder="Nama Layanan *"
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-xs text-slate-900 dark:text-white"
                />
                <textarea
                  rows={3}
                  value={sSummary}
                  onChange={(e) => setSSummary(e.target.value)}
                  placeholder="Ringkasan layanan yang ditawarkan *"
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-xs text-slate-900 dark:text-white"
                />
                <textarea
                  rows={3}
                  value={sHighlightsText}
                  onChange={(e) => setSHighlightsText(e.target.value)}
                  placeholder="Keunggulan / poin cakupan (1 poin per baris)"
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-xs text-slate-900 dark:text-white"
                />

                <button
                  type="submit"
                  disabled={busy}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#7e22ce] to-[#9333ea] text-white px-5 py-2.5 text-xs font-semibold cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  <span>{editingServiceId ? 'Simpan Perubahan Layanan' : 'Tambah Layanan'}</span>
                </button>
              </form>

              <div className="lg:col-span-7 space-y-2.5">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  Daftar Layanan Aktif ({services.length})
                </h3>
                {services.map((svc) => (
                  <div
                    key={svc.id}
                    className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800/60 p-3.5 flex items-start justify-between gap-3"
                  >
                    <div>
                      <p className="text-[11px] font-bold text-[#6f2282] dark:text-purple-300">
                        {svc.code} · {svc.category}
                      </p>
                      <p className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
                        {svc.title}
                      </p>
                      <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5 line-clamp-2">
                        {svc.summary}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingServiceId(svc.id);
                          setSCode(svc.code);
                          setSCategory(svc.category);
                          setSTitle(svc.title);
                          setSSummary(svc.summary);
                          setSHighlightsText(svc.highlights.join('\n'));
                          setSOrder(svc.order || 1);
                        }}
                        className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          await deleteServiceItem(svc.id);
                          await onRefreshCms();
                          notifyOk('Layanan dihapus.');
                        }}
                        className="p-1.5 rounded-lg border border-rose-200 dark:border-rose-800 text-rose-600 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 5: IZIN USAHA, LEGALITAS & KBLI */}
          {activeTab === 'legal' && (
            <div className="space-y-8">
              {/* Legal Records */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <form
                  onSubmit={handleSaveLegal}
                  className="lg:col-span-5 rounded-2xl border border-purple-100 dark:border-slate-800 p-4 space-y-3 bg-slate-50/50 dark:bg-slate-800/30"
                >
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                      {editingLegalId ? 'Edit Izin Usaha / Legalitas' : 'Tambah Izin Usaha & Legalitas'}
                    </h3>
                    {editingLegalId && (
                      <button
                        type="button"
                        onClick={resetLegalForm}
                        className="text-xs font-semibold text-slate-500 cursor-pointer"
                      >
                        Batal
                      </button>
                    )}
                  </div>

                  <input
                    type="text"
                    value={lLabel}
                    onChange={(e) => setLLabel(e.target.value)}
                    placeholder="Nama Izin / Dokumen (misal: Sertifikat Laik Sehat)"
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-xs text-slate-900 dark:text-white"
                  />
                  <input
                    type="text"
                    value={lValue}
                    onChange={(e) => setLValue(e.target.value)}
                    placeholder="Nomor Izin / Register *"
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-xs text-slate-900 dark:text-white"
                  />
                  <textarea
                    rows={2}
                    value={lDetail}
                    onChange={(e) => setLDetail(e.target.value)}
                    placeholder="Keterangan penerbit & masa berlaku"
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-xs text-slate-900 dark:text-white"
                  />
                  <label className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={lCopyable}
                      onChange={(e) => setLCopyable(e.target.checked)}
                    />
                    <span>Aktifkan tombol Salin untuk tim pengadaan klien</span>
                  </label>
                  <button
                    type="submit"
                    disabled={busy}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#7e22ce] to-[#9333ea] text-white px-5 py-2.5 text-xs font-semibold cursor-pointer"
                  >
                    <Save className="w-4 h-4" />
                    <span>Simpan Data Legalitas</span>
                  </button>
                </form>

                <div className="lg:col-span-7 space-y-2.5">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    Daftar Legalitas &amp; Perizinan ({legalRecords.length})
                  </h3>
                  {legalRecords.map((rec) => (
                    <div
                      key={rec.id || rec.label}
                      className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800/60 p-3 flex items-start justify-between gap-3"
                    >
                      <div>
                        <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                          {rec.label}
                        </p>
                        <p className="text-xs font-bold font-mono-code text-slate-900 dark:text-white">
                          {rec.value}
                        </p>
                        <p className="text-[11px] text-slate-600 dark:text-slate-300">{rec.detail}</p>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingLegalId(rec.id || null);
                            setLLabel(rec.label);
                            setLValue(rec.value);
                            setLDetail(rec.detail);
                            setLCopyable(rec.copyable);
                            setLOrder(rec.order || 1);
                          }}
                          className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 cursor-pointer"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        {rec.id && (
                          <button
                            type="button"
                            onClick={async () => {
                              await deleteLegalRecord(rec.id!);
                              await onRefreshCms();
                              notifyOk('Data legalitas dihapus.');
                            }}
                            className="p-1.5 rounded-lg border border-rose-200 text-rose-600 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* KBLI List */}
              <div className="pt-6 border-t border-slate-200 dark:border-slate-800 grid grid-cols-1 lg:grid-cols-12 gap-6">
                <form
                  onSubmit={handleSaveKbli}
                  className="lg:col-span-5 rounded-2xl border border-sky-100 dark:border-slate-800 p-4 space-y-3 bg-slate-50/50 dark:bg-slate-800/30"
                >
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                      {editingKbliId ? 'Edit Kode KBLI' : 'Tambah Kode KBLI Baru'}
                    </h3>
                    {editingKbliId && (
                      <button
                        type="button"
                        onClick={resetKbliForm}
                        className="text-xs font-semibold text-slate-500 cursor-pointer"
                      >
                        Batal
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={kCode}
                      onChange={(e) => setKCode(e.target.value)}
                      placeholder="Kode KBLI (5 digit)"
                      className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-xs text-slate-900 dark:text-white"
                    />
                    <select
                      value={kGroup}
                      onChange={(e) => setKGroup(e.target.value as KbliItem['group'])}
                      className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-2.5 py-2 text-xs text-slate-900 dark:text-white"
                    >
                      <option value="EO, MICE & Kreatif">EO, MICE &amp; Kreatif</option>
                      <option value="IT & Penunjang">IT &amp; Penunjang</option>
                      <option value="Perdagangan & Boga">Perdagangan &amp; Boga</option>
                    </select>
                  </div>
                  <input
                    type="text"
                    value={kTitle}
                    onChange={(e) => setKTitle(e.target.value)}
                    placeholder="Judul Klasifikasi Baku Lapangan Usaha *"
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-xs text-slate-900 dark:text-white"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={kRisk}
                      onChange={(e) => setKRisk(e.target.value)}
                      placeholder="Tingkat Risiko"
                      className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-xs text-slate-900 dark:text-white"
                    />
                    <input
                      type="text"
                      value={kStatus}
                      onChange={(e) => setKStatus(e.target.value)}
                      placeholder="Status OSS (Terbit)"
                      className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-xs text-slate-900 dark:text-white"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={busy}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#0284c7] text-white px-5 py-2.5 text-xs font-semibold cursor-pointer"
                  >
                    <Save className="w-4 h-4" />
                    <span>Simpan Kode KBLI</span>
                  </button>
                </form>

                <div className="lg:col-span-7 space-y-2 max-h-80 overflow-y-auto pr-1">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    KBLI Terdaftar ({kbliList.length})
                  </h3>
                  {kbliList.map((k) => (
                    <div
                      key={k.id || k.code}
                      className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800/60 p-3 flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-[#6f2282] dark:text-purple-300 font-mono-code">
                          {k.code} · {k.group}
                        </p>
                        <p className="text-xs text-slate-800 dark:text-slate-200 truncate">{k.title}</p>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingKbliId(k.id || k.code);
                            setKCode(k.code);
                            setKTitle(k.title);
                            setKGroup(k.group);
                            setKRisk(k.risk);
                            setKStatus(k.status);
                          }}
                          className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 cursor-pointer"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            await deleteKbliItem(k.id || k.code);
                            await onRefreshCms();
                            notifyOk('Kode KBLI dihapus.');
                          }}
                          className="p-1.5 rounded-lg border border-rose-200 text-rose-600 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 6: FILE & DOKUMEN */}
          {activeTab === 'documents' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <form
                onSubmit={handleSaveDoc}
                className="lg:col-span-5 rounded-2xl border border-purple-100 dark:border-slate-800 p-4 space-y-3 bg-slate-50/50 dark:bg-slate-800/30"
              >
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    {editingDocId ? 'Edit Berkas Dokumen' : 'Tambah File / Dokumen PDF Baru'}
                  </h3>
                  {editingDocId && (
                    <button
                      type="button"
                      onClick={resetDocForm}
                      className="text-xs font-semibold text-slate-500 cursor-pointer"
                    >
                      Batal
                    </button>
                  )}
                </div>

                <input
                  type="text"
                  value={dTitle}
                  onChange={(e) => setDTitle(e.target.value)}
                  placeholder="Judul Berkas (misal: Company Profile 2026) *"
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-xs text-slate-900 dark:text-white"
                />
                <input
                  type="text"
                  value={dSubtitle}
                  onChange={(e) => setDSubtitle(e.target.value)}
                  placeholder="Subjudul / Ringkasan Isi Berkas"
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-xs text-slate-900 dark:text-white"
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={dMeta}
                    onChange={(e) => setDMeta(e.target.value)}
                    placeholder="Keterangan (PDF Resmi · 2 MB)"
                    className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-xs text-slate-900 dark:text-white"
                  />
                  <input
                    type="text"
                    value={dFileName}
                    onChange={(e) => setDFileName(e.target.value)}
                    placeholder="Nama Unduhan (.pdf)"
                    className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-xs text-slate-900 dark:text-white"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                    File PDF (Unggah PDF dari perangkat atau tempel tautan) *
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={dUrl}
                      onChange={(e) => setDUrl(e.target.value)}
                      placeholder="/uploads/documents/... atau https://..."
                      className="flex-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-xs text-slate-900 dark:text-white"
                    />
                    <label className="inline-flex items-center gap-1 rounded-xl bg-sky-600 text-white px-3 py-2 text-xs font-semibold cursor-pointer shrink-0">
                      <CloudUpload className="w-3.5 h-3.5" />
                      <span>Unggah PDF</span>
                      <input
                        type="file"
                        accept="application/pdf"
                        onChange={handleDocUpload}
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>

                <textarea
                  rows={2}
                  value={dHighlightsText}
                  onChange={(e) => setDHighlightsText(e.target.value)}
                  placeholder="Poin isi berkas (1 poin per baris)"
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-xs text-slate-900 dark:text-white"
                />

                <label className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={dPrivacy}
                    onChange={(e) => setDPrivacy(e.target.checked)}
                  />
                  <span>Tampilkan catatan verifikasi tender/pengadaan resmi</span>
                </label>

                <button
                  type="submit"
                  disabled={busy}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#7e22ce] to-[#9333ea] text-white px-5 py-2.5 text-xs font-semibold cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  <span>{editingDocId ? 'Simpan Perubahan Berkas' : 'Tambahkan File PDF'}</span>
                </button>
              </form>

              <div className="lg:col-span-7 space-y-2.5">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  Pusat Berkas Resmi ({documents.length})
                </h3>
                {documents.map((docItem) => (
                  <div
                    key={docItem.id}
                    className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800/60 p-4 flex items-start justify-between gap-3"
                  >
                    <div>
                      <p className="text-[11px] font-semibold text-[#0284c7] dark:text-sky-400">
                        {docItem.meta}
                      </p>
                      <p className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
                        {docItem.title}
                      </p>
                      <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                        {docItem.subtitle}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingDocId(docItem.id);
                          setDTitle(docItem.title);
                          setDSubtitle(docItem.subtitle);
                          setDMeta(docItem.meta);
                          setDUrl(docItem.url);
                          setDFileName(docItem.fileName);
                          setDHighlightsText(docItem.highlights.join('\n'));
                          setDPrivacy(docItem.hasPrivacyNotice);
                          setDOrder(docItem.order || 1);
                        }}
                        className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          await deleteDocumentItem(docItem.id);
                          await onRefreshCms();
                          notifyOk('Dokumen dihapus.');
                        }}
                        className="p-1.5 rounded-lg border border-rose-200 text-rose-600 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 7: PENGATURAN WEB & MAPS */}
          {activeTab === 'settings' && (
            <div className="space-y-8">
              <form onSubmit={handleSaveSite} className="space-y-4">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  Identitas Perusahaan, Kontak &amp; Pengaturan Situs
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-500 mb-1">Nama Brand</label>
                    <input
                      type="text"
                      value={siteForm.brandName}
                      onChange={(e) => setSiteForm({ ...siteForm, brandName: e.target.value })}
                      className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs text-slate-900 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-500 mb-1">Tagline</label>
                    <input
                      type="text"
                      value={siteForm.tagline}
                      onChange={(e) => setSiteForm({ ...siteForm, tagline: e.target.value })}
                      className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs text-slate-900 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-500 mb-1">Tanggal Berdiri</label>
                    <input
                      type="text"
                      value={siteForm.foundedDate}
                      onChange={(e) => setSiteForm({ ...siteForm, foundedDate: e.target.value })}
                      className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs text-slate-900 dark:text-white"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                      Nomor WhatsApp (628...)
                    </label>
                    <input
                      type="text"
                      value={siteForm.whatsappNumber}
                      onChange={(e) => setSiteForm({ ...siteForm, whatsappNumber: e.target.value })}
                      className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs text-slate-900 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                      Tampilan WhatsApp
                    </label>
                    <input
                      type="text"
                      value={siteForm.whatsappDisplay}
                      onChange={(e) => setSiteForm({ ...siteForm, whatsappDisplay: e.target.value })}
                      className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs text-slate-900 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-500 mb-1">Telepon Kantor</label>
                    <input
                      type="text"
                      value={siteForm.phone}
                      onChange={(e) => setSiteForm({ ...siteForm, phone: e.target.value })}
                      className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs text-slate-900 dark:text-white"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-500 mb-1">Email Utama</label>
                    <input
                      type="text"
                      value={siteForm.emailPrimary}
                      onChange={(e) => setSiteForm({ ...siteForm, emailPrimary: e.target.value })}
                      className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs text-slate-900 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-500 mb-1">Email Kedua</label>
                    <input
                      type="text"
                      value={siteForm.emailSecondary}
                      onChange={(e) => setSiteForm({ ...siteForm, emailSecondary: e.target.value })}
                      className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs text-slate-900 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-500 mb-1">Modal Dasar/Disetor</label>
                    <input
                      type="text"
                      value={siteForm.capital}
                      onChange={(e) => setSiteForm({ ...siteForm, capital: e.target.value })}
                      className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs text-slate-900 dark:text-white"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-500 mb-1">Direktur</label>
                    <input
                      type="text"
                      value={siteForm.director}
                      onChange={(e) => setSiteForm({ ...siteForm, director: e.target.value })}
                      className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs text-slate-900 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-500 mb-1">Komisaris</label>
                    <input
                      type="text"
                      value={siteForm.commissioner}
                      onChange={(e) => setSiteForm({ ...siteForm, commissioner: e.target.value })}
                      className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs text-slate-900 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-500 mb-1">Tema Default Web</label>
                    <select
                      value={siteForm.defaultTheme}
                      onChange={(e) =>
                        setSiteForm({ ...siteForm, defaultTheme: e.target.value as 'light' | 'dark' })
                      }
                      className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs text-slate-900 dark:text-white"
                    >
                      <option value="light">Mode Terang (Default Brand)</option>
                      <option value="dark">Mode Gelap</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                      Alamat Lengkap Kantor
                    </label>
                    <input
                      type="text"
                      value={siteForm.address}
                      onChange={(e) => setSiteForm({ ...siteForm, address: e.target.value })}
                      className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs text-slate-900 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                      Kata Kunci Pencarian Google Maps (Kantor Utama)
                    </label>
                    <input
                      type="text"
                      value={siteForm.mapQuery}
                      onChange={(e) => setSiteForm({ ...siteForm, mapQuery: e.target.value })}
                      className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs text-slate-900 dark:text-white"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                  <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={siteForm.showFloatingWhatsapp}
                      onChange={(e) =>
                        setSiteForm({ ...siteForm, showFloatingWhatsapp: e.target.checked })
                      }
                    />
                    <span>Tampilkan tab WhatsApp mengambang di sisi kanan layar</span>
                  </label>

                  <button
                    type="submit"
                    disabled={busy}
                    className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#7e22ce] to-[#9333ea] text-white px-6 py-2.5 text-xs font-semibold shadow-sm cursor-pointer"
                  >
                    <Save className="w-4 h-4" />
                    <span>Simpan Pengaturan Web</span>
                  </button>
                </div>
              </form>

              {/* Map Pins Manager */}
              <div className="pt-6 border-t border-slate-200 dark:border-slate-800 space-y-4">
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-[#0284c7]" />
                    <span>Kelola Pin Lokasi Venue / Event di Google Maps</span>
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Cari tempat resmi melalui Google Maps agar titik koordinat akurat secara otomatis.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                      Kategori Pin Baru
                    </label>
                    <select
                      value={newPinCategory}
                      onChange={(e) => setNewPinCategory(e.target.value as MapPinItem['category'])}
                      className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs text-slate-900 dark:text-white"
                    >
                      <option value="Lokasi Event">Lokasi Event</option>
                      <option value="Mitra Venue">Mitra Venue</option>
                      <option value="Kantor Pusat">Kantor Cabang / Pusat</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                      Catatan Singkat Pin (Opsional)
                    </label>
                    <input
                      type="text"
                      value={newPinNotes}
                      onChange={(e) => setNewPinNotes(e.target.value)}
                      placeholder="Contoh: Venue Festival Gurita / Ballroom Partner"
                      className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs text-slate-900 dark:text-white"
                    />
                  </div>
                </div>

                {mapsApiKey && (
                  <APIProvider apiKey={mapsApiKey} language="id" region="ID" libraries={['places']}>
                    <PlaceSearchAdder onSelectPlace={handleAddMapPin} disabled={busy} />
                  </APIProvider>
                )}

                {mapPins.length > 0 && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {mapPins.map((pin) => (
                      <div
                        key={pin.id}
                        className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/50 p-3 flex items-start justify-between gap-2"
                      >
                        <div className="min-w-0">
                          <span className="text-[10px] font-bold uppercase text-[#0284c7]">
                            {pin.category}
                          </span>
                          <p className="text-xs font-bold text-slate-900 dark:text-white truncate">
                            {pin.title}
                          </p>
                          <p className="text-[11px] text-slate-600 dark:text-slate-300 truncate">
                            {pin.address}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={async () => {
                            await deleteMapPin(pin.id);
                            await onRefreshCms();
                            notifyOk('Pin peta dihapus.');
                          }}
                          className="p-1.5 rounded-lg border border-rose-200 text-rose-600 shrink-0 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
