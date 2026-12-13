export interface SiteContentConfig {
  brandName: string;
  bannerSubtitle: string;
  tagline: string;
  heroEyebrowLeft: string;
  heroEyebrowRight: string;
  heroGradientTitle: string;
  heroMainTitle: string;
  heroDescription: string;
  collabTitle: string;
  collabDescription: string;
  collabPoint1: string;
  collabPoint2: string;
  collabPoint3: string;
  ctaPrimaryLabel: string;
  ctaSecondaryLabel: string;
  stat1Value: string;
  stat1Label: string;
  stat2Value: string;
  stat2Label: string;
  stat3Value: string;
  stat3Label: string;
  stat4Value: string;
  stat4Label: string;
  whatsappNumber: string;
  whatsappDisplay: string;
  phone: string;
  emailPrimary: string;
  emailSecondary: string;
  address: string;
  director: string;
  commissioner: string;
  capital: string;
  foundedDate: string;
  mapQuery: string;
  defaultTheme: 'light' | 'dark';
  showFloatingWhatsapp: boolean;
}

export interface HeroSlide {
  id: string;
  image: string;
  meta: string;
  title: string;
  portfolioId: string;
}

export interface ServiceItem {
  id: string;
  code: string;
  category: 'MICE & Korporat' | 'Konser & Festival' | 'Produksi & Multimedia';
  title: string;
  summary: string;
  highlights: string[];
  order?: number;
}

export interface PortfolioItem {
  id: string;
  title: string;
  client: string;
  location: string;
  year: string;
  category: 'Festival & Hiburan' | 'MICE & Pemerintahan' | 'Produksi & Teknis';
  scale: string;
  image: string;
  gallery: string[];
  description: string;
  deliverables: string[];
  showInHero?: boolean;
  order?: number;
}

export interface KbliItem {
  id?: string;
  code: string;
  title: string;
  group: 'EO, MICE & Kreatif' | 'IT & Penunjang' | 'Perdagangan & Boga';
  risk: string;
  status: string;
}

export interface LegalRecord {
  id?: string;
  label: string;
  value: string;
  detail: string;
  copyable: boolean;
  order?: number;
}

export interface OfficialDocument {
  id: string;
  title: string;
  subtitle: string;
  meta: string;
  url: string;
  fileName: string;
  highlights: string[];
  hasPrivacyNotice: boolean;
  order?: number;
}

export interface MapPinItem {
  id: string;
  title: string;
  category: 'Kantor Pusat' | 'Lokasi Event' | 'Mitra Venue';
  address: string;
  placeId?: string;
  lat: number;
  lng: number;
  notes?: string;
}

export interface ClientMessageItem {
  id: string;
  picName: string;
  organization: string;
  contact: string;
  eventType: string;
  scale?: string;
  location?: string;
  targetDate?: string;
  needs?: string[];
  notes?: string;
  status: 'baru' | 'diproses' | 'selesai';
  source: 'brief_modal' | 'kontak_cepat';
  createdAtText?: string;
}

export type NewsCategory =
  | 'Nasional'
  | 'MICE & Korporat'
  | 'Festival & Budaya'
  | 'Rilis Resmi'
  | 'Liputan Daerah';

export interface NewsArticleItem {
  id: string;
  title: string;
  slug: string;
  category: NewsCategory;
  cityDateline: string;
  author: string;
  summary: string;
  content: string;
  coverImage: string;
  imageCaption?: string;
  publishedDate: string;
  readMinutes: number;
  isHeadline: boolean;
  status: 'terbit' | 'draf';
  tags?: string[];
  order?: number;
  sourceUrl?: string;
  sourceLabel?: string;
}

export const DEFAULT_SITE_CONTENT: SiteContentConfig = {
  brandName: 'PT. Budaya Anak Negeri',
  bannerSubtitle:
    'Partner Strategis Event Organizer & MICE Terpercaya Sejak 2011 · Siap Berkolaborasi untuk Korporat, BUMN, Instansi Pemerintah & Brand Nasional',
  tagline: 'Create Infinite Experience',
  heroEyebrowLeft: 'Mitra Resmi Event Organizer & MICE Sejak 2011',
  heroEyebrowRight: 'Siap Bermitra di Seluruh Indonesia',
  heroGradientTitle: 'Create Infinite Experience:',
  heroMainTitle: 'Wujudkan Acara Berkelas & Kolaborasi Sukses Bersama Kami',
  heroDescription:
    'Lebih dari 15 tahun mendampingi kementerian, BUMN, korporasi, dan brand nasional menghadirkan acara yang presisi, berdampak luas, serta tertib secara administrasi pengadaan dengan biaya terukur.',
  collabTitle: 'Siap Berkolaborasi untuk Agenda Acara Anda Berikutnya?',
  collabDescription:
    'Dari perancangan konsep kreatif, penyusunan RAB transparan, produksi panggung megah, manajemen audiens hingga laporan pertanggungjawaban—tim kami bekerja sebagai perpanjangan tangan Anda.',
  collabPoint1: 'Konsultasi & Konsep Awal Gratis',
  collabPoint2: 'RAB Transparan & Efisien',
  collabPoint3: 'Legalitas Lengkap Siap Tender',
  ctaPrimaryLabel: 'Mulai Kerja Sama via WhatsApp',
  ctaSecondaryLabel: 'Ajukan Brief & Proposal',
  stat1Value: '15+ Tahun',
  stat1Label: 'Pengalaman MICE & Event Nasional',
  stat2Value: '1.200+ Klien',
  stat2Label: 'Korporat, Instansi & Pemerintah',
  stat3Value: '50+ Tenaga Ahli',
  stat3Label: 'Tim Kreatif, Produksi & Teknis',
  stat4Value: '13 KBLI Resmi',
  stat4Label: 'NIB Terverifikasi & Siap Tender',
  whatsappNumber: '6281373905654',
  whatsappDisplay: '0813-7390-5654',
  phone: '(021) 390-5049',
  emailPrimary: 'ptbudayaanaknegeri@yahoo.com',
  emailSecondary: '',
  address:
    'Jl. Boshi Raya, Ruko Bekasi Regency 1, Blok L1 No. 20, Kel. Wanasari, Kec. Cibitung, Kab. Bekasi, Jawa Barat 17520',
  director: 'Budhi Aidilsyah',
  commissioner: 'Edi Mulyadi',
  capital: 'Rp 1.100.000.000',
  foundedDate: '24 Agustus 2011',
  mapQuery: 'Ruko Bekasi Regency 1 Wanasari Cibitung Kabupaten Bekasi Jawa Barat',
  defaultTheme: 'light',
  showFloatingWhatsapp: true,
};

export const COMPANY_INFO = {
  name: DEFAULT_SITE_CONTENT.brandName,
  shortTag: 'Professional Conference Organizer · Meeting · Incentive · Conference · Exhibition',
  tagline: DEFAULT_SITE_CONTENT.tagline,
  foundedDate: DEFAULT_SITE_CONTENT.foundedDate,
  nib: '9120205162481',
  nibIssued: '28 Januari 2019 (Pembaruan Cetak 11 Desember 2024)',
  npwp: '31.408.548.1-435.000',
  skt: 'PEM-0018360ER/WPJ.22/KP.1303/2011',
  pkp: 'PEM-00294/WPJ.22/KP.1303/2012',
  iup: '70/EDAR/PP-FS.RV/PTSPPUSAT/V/2016',
  capital: DEFAULT_SITE_CONTENT.capital,
  director: DEFAULT_SITE_CONTENT.director,
  commissioner: DEFAULT_SITE_CONTENT.commissioner,
  address: DEFAULT_SITE_CONTENT.address,
  phone: DEFAULT_SITE_CONTENT.phone,
  whatsappDisplay: DEFAULT_SITE_CONTENT.whatsappDisplay,
  whatsappNumber: DEFAULT_SITE_CONTENT.whatsappNumber,
  emailPrimary: DEFAULT_SITE_CONTENT.emailPrimary,
  emailSecondary: DEFAULT_SITE_CONTENT.emailSecondary,
};

export const COLLABORATION_PILLARS = [
  {
    step: '01',
    title: 'Brief & Pematangan Konsep (Gratis)',
    description:
      'Tim konseptor kami membedah objektif acara, profil tamu VIP, dan target audiens lalu menyusun deck presentasi awal dalam 1x24 jam.',
  },
  {
    step: '02',
    title: 'RAB Transparan & Kelengkapan Administrasi',
    description:
      'Struktur anggaran terperinci, kompetitif, dan didukung legalitas PKP, Akta 2024, serta 13 KBLI aktif untuk mekanisme penunjukan maupun tender.',
  },
  {
    step: '03',
    title: 'Produksi Mandiri & Eksekusi Presisi',
    description:
      'Didukung kru internal, perangkat panggung, tata suara, multimedia, serta manajemen protokol agar hari-H berjalan tanpa kendala.',
  },
  {
    step: '04',
    title: 'Dokumentasi & Laporan Pertanggungjawaban',
    description:
      'Penyerahan dokumentasi foto/video, rekap kehadiran, dan berita acara pekerjaan yang rapi untuk audit internal maupun SPJ instansi.',
  },
];

export const DEFAULT_SERVICES: ServiceItem[] = [
  {
    id: 'seminar-conference',
    code: '01',
    category: 'MICE & Korporat',
    title: 'Seminar, Konferensi & Rapat Kerja',
    summary:
      'Manajemen lengkap forum diskusi, rapat koordinasi POKJA, workshop, dan pelatihan instansi maupun korporasi.',
    highlights: ['Manajemen Registrasi & Protokol', 'Ballroom & Tata Ruang Forum', 'Multi-cam & Notulensi Teknis'],
    order: 1,
  },
  {
    id: 'exhibition-expo',
    code: '02',
    category: 'MICE & Korporat',
    title: 'Exhibition / Expo & Bazar UMKM',
    summary:
      'Penyelenggaraan pameran IT, pendidikan, properti, otomotif, fesyen, hingga festival kuliner dan bazar daerah.',
    highlights: ['Desain Layout Tenant & Booth', 'Alur Pengunjung & Keamanan', 'Aktivasi Pengunjung & Kurasi'],
    order: 2,
  },
  {
    id: 'product-launching',
    code: '03',
    category: 'MICE & Korporat',
    title: 'Product Launching & Promotion Event',
    summary:
      'Konsep Grand Opening, Soft Opening, Demo Produk, dan Re-launch untuk memperkuat daya tarik merek di pasar.',
    highlights: ['Konsep Kreatif Peluncuran', 'Media & VIP Hospitality', 'Aktivasi Selling & Sampling'],
    order: 3,
  },
  {
    id: 'gathering-outbound',
    code: '04',
    category: 'MICE & Korporat',
    title: 'Company & Customer Gathering',
    summary:
      'Acara keakraban internal perusahaan, apresiasi pelanggan, pisah sambut, serta kegiatan outdoor/outbound tim.',
    highlights: ['Indoor Ballroom & Outdoor Resort', 'Games Team Building & Hiburan', 'Konsumsi & Akomodasi Peserta'],
    order: 4,
  },
  {
    id: 'concert-festival',
    code: '05',
    category: 'Konser & Festival',
    title: 'Musical Performance & Festival Daerah',
    summary:
      'Produksi festival budaya, konser musik skala kota hingga nasional, lengkap dengan pengamanan dan manajemen massa.',
    highlights: ['Tata Letak Venue Hingga 25.000+ Pax', 'Koordinasi Izin Keramaian & VVIP', 'Show Director & Stage Management'],
    order: 5,
  },
  {
    id: 'entertainment-property',
    code: '06',
    category: 'Produksi & Multimedia',
    title: 'Entertainment Property, Stage & Sound',
    summary:
      'Penyediaan panggung rigging/level 12x10m, tata suara line array, pencahayaan profesional, LED screen, hingga genset.',
    highlights: ['Rigging & Stage Custom Branding', 'Lighting & Sound System Konser', 'Genset Cadangan & FOH Control'],
    order: 6,
  },
  {
    id: 'talent-management',
    code: '07',
    category: 'Konser & Festival',
    title: 'Agency & Talent Management',
    summary:
      'Kurasi dan pengadaan artis/band nasional, MC profesional, tari tradisional/modern, penampil anak, hingga SPG.',
    highlights: ['Artis Nasional & Band Lokal', 'MC Formal Kenegaraan & Hiburan', 'Penari Adat, Modern & Usher'],
    order: 7,
  },
  {
    id: 'multimedia-advertising',
    code: '08',
    category: 'Produksi & Multimedia',
    title: 'Multimedia, Video & Periklanan',
    summary:
      'Produksi video dokumentasi acara, company profile audio-visual, materi publikasi cetak, hingga media promosi luar ruang.',
    highlights: ['Shooting Multi-cam & Drone', 'Post-Production & Video Profil', 'Cetak Backdrop, Spanduk & Kit'],
    order: 8,
  },
  {
    id: 'tour-organizer',
    code: '09',
    category: 'MICE & Korporat',
    title: 'Tour & Incentive Travel Organizer',
    summary:
      'Pengaturan perjalanan dinas, wisata insentif korporat, dan kunjungan destinasi lengkap dengan pemandu dan transportasi.',
    highlights: ['Itinerary Khusus Korporat & Dinas', 'Transportasi, Hotel & Catering', 'Dokumentasi Perjalanan'],
    order: 9,
  },
];

export const DEFAULT_PORTFOLIO_ITEMS: PortfolioItem[] = [
  {
    id: 'pesawaran-culture',
    title: 'Festival Wisata Pesawaran "Culture Celebrate"',
    client: 'Pemerintah Kabupaten Pesawaran & Mitra Pariwisata',
    location: 'Kabupaten Pesawaran, Lampung',
    year: '2023',
    category: 'Festival & Hiburan',
    scale: '25.000+ Pengunjung · Venue 150m × 90m · Panggung 12×10m',
    image: '/assets/portfolio/pesawaran-stage.jpg',
    gallery: ['/assets/portfolio/pesawaran-stage.jpg', '/assets/portfolio/pesawaran-foh.jpg'],
    description:
      'Produksi penuh festival pariwisata berskala besar lengkap dengan perencanaan masterplan area seluas 150m × 90m, panggung utama rigging 12×10m dengan LED visual, area VVIP Pemerintah Daerah, tenda FOH, zona tenant UMKM, dan area camping.',
    deliverables: [
      'Masterplan & Layout Venue 150m × 90m',
      'Panggung Utama Rigging 12×10m & LED Display',
      'Tenda VVIP Pemda, FOH, Gate & Area Tenant',
      'Tata Suara, Lighting & Genset Operasional',
    ],
    showInHero: true,
    order: 1,
  },
  {
    id: 'festival-gurita',
    title: 'Festival Gurita Kaur 2023 & Kaur Surf Contest',
    client: 'Karisma Event Nusantara (KEN) · Pemkab Kaur · Kemenparekraf',
    location: 'Pantai Laguna, Kabupaten Kaur, Bengkulu',
    year: '2023',
    category: 'Festival & Hiburan',
    scale: '21–22 Juni 2023 · Pantai Laguna · Kab. Kaur, Bengkulu',
    image: '/assets/portfolio/gurita-kaur.jpg',
    gallery: ['/assets/portfolio/gurita-kaur.jpg', '/assets/portfolio/gurita-surf.jpg'],
    description:
      'Penyelenggaraan rangkaian agenda Kharisma Event Nusantara (KEN) 2023 di Pantai Laguna meliputi bazar kuliner & UMKM lokal, kompetisi selancar nasional Kaur Surf Contest, serta panggung hiburan musik malam.',
    deliverables: [
      'Panggung Utama & Backdrop Acara Nasional',
      'Zona Bazar Kuliner & Tenda Pameran UMKM',
      'Panggung Pemenang & Koordinasi Kaur Surf Contest',
      'Live Band Stage & Sistem Tata Suara Pesisir',
    ],
    showInHero: true,
    order: 2,
  },
  {
    id: 'forum-muslim',
    title: 'Forum Diskusi Penguatan Wisata Ramah Muslim',
    client: 'Kementerian Pariwisata dan Ekonomi Kreatif RI',
    location: 'Auditorium Nasional',
    year: '2024',
    category: 'MICE & Pemerintahan',
    scale: 'Kemenparekraf RI · Deputi Pengembangan Destinasi',
    image: '/assets/portfolio/forum-wisata-muslim.jpg',
    gallery: ['/assets/portfolio/forum-wisata-muslim.jpg', '/assets/portfolio/forum-auditorium.jpg'],
    description:
      'Pengelolaan forum diskusi resmi Deputi Bidang Pengembangan Destinasi dan Infrastruktur Kemenparekraf RI, mulai dari registrasi peserta, penataan panggung panel narasumber, visual layar ganda, hingga dokumentasi multi-kamera.',
    deliverables: [
      'Meja Registrasi & Alur Penerimaan Tamu VIP',
      'Backdrop Forum, Roll-up Banner & Dual Screen',
      'Manajemen Sesi Panel & Tata Suara Auditorium',
      'Dokumentasi Foto & Video Multi-sudut',
    ],
    showInHero: true,
    order: 3,
  },
  {
    id: 'rakor-gastronomi',
    title: 'Rapat Kerja & Diskusi Pakar Destinasi Gastronomi',
    client: 'Pusbang SDM Parekraf · Kemenparekraf RI',
    location: 'Sthala A Tribute Hotel',
    year: '2023',
    category: 'MICE & Pemerintahan',
    scale: '22 Desember 2023 · Sthala A Tribute Hotel · Ballroom',
    image: '/assets/portfolio/diskusi-pakar.jpg',
    gallery: ['/assets/portfolio/diskusi-pakar.jpg', '/assets/portfolio/rakor-pokja.jpg'],
    description:
      'Eksekusi rapat kerja penyusunan program kegiatan dan diskusi pakar strategi pengembangan destinasi gastronomi di ballroom hotel berbintang, mencakup dekorasi panggung floral, layar proyeksi ganda, dan signage area.',
    deliverables: [
      'Setup Ballroom & Panggung Diskusi Pakar',
      'Spanduk Penyambutan & Directional Signage',
      'Sistem Presentasi Dual Screen & Audio Konferensi',
      'Registrasi Peserta & Kit Rapat Resmi',
    ],
    showInHero: true,
    order: 4,
  },
  {
    id: 'rakor-pokja',
    title: 'Rapat Koordinasi POKJA & Manajemen Ballroom',
    client: 'Lembaga Sensor Film & Mitra Ballroom Nasional',
    location: 'Jakarta & Jabodetabek',
    year: '2023',
    category: 'MICE & Pemerintahan',
    scale: 'Full-Service Ballroom Crew & Koordinasi Teknis Pengadaan',
    image: '/assets/portfolio/rakor-pokja.jpg',
    gallery: ['/assets/portfolio/rakor-pokja.jpg', '/assets/portfolio/ballroom-crew.jpg'],
    description:
      'Koordinasi teknis tim kelompok kerja pengadaan serta operasional kru panggung di Golden Ballroom untuk memastikan kesiapan protokol tamu, registrasi terstruktur, dan kelancaran acara seremonial.',
    deliverables: [
      'Tim Liaison Officer & Meja Registrasi VIP',
      'Koordinasi Rundown & Show Caller',
      'Persiapan Teknis Ruang Rapat & Ballroom',
    ],
    showInHero: false,
    order: 5,
  },
  {
    id: 'sound-multimedia',
    title: 'Produksi Sound System, Lighting & Multimedia',
    client: 'Korporat, BUMN & Produksi Film/Profil Perusahaan',
    location: 'Seluruh Indonesia',
    year: '2024',
    category: 'Produksi & Teknis',
    scale: 'Perlengkapan Audio-Visual Mandiri & Tim Operator Berpengalaman',
    image: '/assets/portfolio/sound-production.jpg',
    gallery: ['/assets/portfolio/sound-production.jpg', '/assets/portfolio/pesawaran-foh.jpg'],
    description:
      'Dukungan teknis menyeluruh dengan inventaris perangkat audio mixer digital, sistem nirkabel multi-channel, lampu sorot panggung, hingga unit produksi video lapangan dan penyuntingan pascaproduksi.',
    deliverables: [
      'Audio Mixer, Wireless Mic & Line Array System',
      'Lighting Panggung Indoor & Outdoor',
      'Tim Operator Audio, Lighting & Kameramen',
    ],
    showInHero: false,
    order: 6,
  },
];

export const DEFAULT_LEGAL_RECORDS: LegalRecord[] = [
  {
    id: 'nib',
    label: 'Nomor Induk Berusaha (NIB)',
    value: '9120205162481',
    detail: 'Terbit 28 Januari 2019 · Cetak OSS 11 Desember 2024 · PMDN (Usaha Kecil)',
    copyable: true,
    order: 1,
  },
  {
    id: 'akta-pendirian',
    label: 'Akta Pendirian Perseroan',
    value: 'Akta No. 08 (24 Agustus 2011)',
    detail: 'Notaris Dini Hayati, S.H. · SK Kemenkumham AHU-44419.AH.01.01.Tahun 2011',
    copyable: true,
    order: 2,
  },
  {
    id: 'akta-perubahan',
    label: 'Akta Perubahan Terakhir',
    value: 'Akta No. 12 (21 November 2024)',
    detail: 'Notaris Novitawati Yudhianingsih, S.H. · SK Menteri Hukum AHU-0075980.AH.01.02.TAHUN 2024',
    copyable: true,
    order: 3,
  },
  {
    id: 'npwp',
    label: 'NPWP Perusahaan',
    value: '31.408.548.1-435.000',
    detail: 'KPP Pratama Cibitung · Status Pengusaha Kena Pajak (PKP) Aktif',
    copyable: true,
    order: 4,
  },
  {
    id: 'skt-pkp',
    label: 'SKT & Pengukuhan PKP',
    value: 'PEM-00294/WPJ.22/KP.1303/2012',
    detail: 'SKT: PEM-0018360ER/WPJ.22/KP.1303/2011 · Siap Administrasi e-Faktur & Tender',
    copyable: true,
    order: 5,
  },
  {
    id: 'iup',
    label: 'Izin Usaha Perfilman (IUP)',
    value: '70/EDAR/PP-FS.RV/PTSPPUSAT/V/2016',
    detail: 'PTSP Pusat / BKPM · Mendukung Produksi Audio-Visual & Dokumentasi Resmi',
    copyable: true,
    order: 6,
  },
];

export const DEFAULT_KBLI_LIST: KbliItem[] = [
  {
    id: '82301',
    code: '82301',
    title: 'Jasa Penyelenggara Pertemuan, Perjalanan Insentif, Konferensi dan Pameran (MICE)',
    group: 'EO, MICE & Kreatif',
    risk: 'Rendah',
    status: 'Terbit',
  },
  {
    id: '82302',
    code: '82302',
    title: 'Jasa Penyelenggara Event Khusus (Special Event)',
    group: 'EO, MICE & Kreatif',
    risk: 'Rendah',
    status: 'Terbit',
  },
  {
    id: '73100',
    code: '73100',
    title: 'Periklanan',
    group: 'EO, MICE & Kreatif',
    risk: 'Rendah',
    status: 'Terbit',
  },
  {
    id: '77399',
    code: '77399',
    title: 'Aktivitas Penyewaan dan Sewa Guna Usaha Tanpa Hak Opsi Mesin, Peralatan dan Barang Berwujud Lainnya',
    group: 'EO, MICE & Kreatif',
    risk: 'Rendah',
    status: 'Terbit',
  },
  {
    id: '74901',
    code: '74901',
    title: 'Aktivitas Penerjemah Atau Interpreter',
    group: 'EO, MICE & Kreatif',
    risk: 'Rendah',
    status: 'Terbit',
  },
  {
    id: '56290',
    code: '56290',
    title: 'Penyediaan Jasa Boga Periode Tertentu',
    group: 'Perdagangan & Boga',
    risk: 'Menengah Tinggi',
    status: 'Sertifikat Standar 91202051624810001',
  },
  {
    id: '62019',
    code: '62019',
    title: 'Aktivitas Pemrograman Komputer Lainnya',
    group: 'IT & Penunjang',
    risk: 'Rendah',
    status: 'Terbit',
  },
  {
    id: '62090',
    code: '62090',
    title: 'Aktivitas Teknologi Informasi dan Jasa Komputer Lainnya',
    group: 'IT & Penunjang',
    risk: 'Rendah',
    status: 'Terbit',
  },
  {
    id: '46339',
    code: '46339',
    title: 'Perdagangan Besar Makanan dan Minuman Lainnya',
    group: 'Perdagangan & Boga',
    risk: 'Rendah',
    status: 'Terbit',
  },
  {
    id: '46412',
    code: '46412',
    title: 'Perdagangan Besar Pakaian',
    group: 'Perdagangan & Boga',
    risk: 'Rendah',
    status: 'Terbit',
  },
  {
    id: '46422',
    code: '46422',
    title: 'Perdagangan Besar Barang Percetakan dan Penerbitan Dalam Berbagai Bentuk',
    group: 'Perdagangan & Boga',
    risk: 'Rendah',
    status: 'Terbit',
  },
  {
    id: '46491',
    code: '46491',
    title: 'Perdagangan Besar Peralatan dan Perlengkapan Rumah Tangga',
    group: 'Perdagangan & Boga',
    risk: 'Rendah',
    status: 'Terbit',
  },
  {
    id: '46511',
    code: '46511',
    title: 'Perdagangan Besar Komputer dan Perlengkapan Komputer',
    group: 'IT & Penunjang',
    risk: 'Rendah',
    status: 'Terbit',
  },
];

export const DEFAULT_DOCUMENTS: OfficialDocument[] = [
  {
    id: 'company-profile',
    title: 'Company Profile PT. Budaya Anak Negeri',
    subtitle: 'Profil Perusahaan, Visi Misi, Struktur Layanan & Portofolio Acara',
    meta: 'PDF Resmi · 39 Halaman · 5,8 MB',
    url: '/assets/aistudio/COMPANY_PROFILE_PT_BUDAYA_ANAK_NEGERI_.__302cde37.pdf',
    fileName: 'Company-Profile-PT-Budaya-Anak-Negeri.pdf',
    highlights: [
      'Profil & pengalaman 15+ tahun sejak 2011',
      'Rincian layanan MICE, Festival, Talent & Multimedia',
      'Dokumentasi foto dan layout teknis acara',
    ],
    hasPrivacyNotice: false,
    order: 1,
  },
  {
    id: 'nib-oss',
    title: 'Nomor Induk Berusaha (NIB 9120205162481)',
    subtitle: 'Dokumen OSS RBA Terverifikasi Beserta 13 Kode KBLI Aktif',
    meta: 'PDF Resmi · 3 Halaman · Cetak 11 Des 2024',
    url: '/assets/aistudio/NIB_PT._BUDAYA_ANAK_NEGERI__1__0670e5f1.pdf',
    fileName: 'NIB-PT-Budaya-Anak-Negeri-9120205162481.pdf',
    highlights: [
      'KBLI 82301 (MICE) & 82302 (Special Event)',
      'Sertifikat Standar Jasa Boga & Izin Perdagangan',
      'Siap verifikasi pengadaan LPSE / e-Katalog / BUMN',
    ],
    hasPrivacyNotice: false,
    order: 2,
  },
  {
    id: 'legalitas-perusahaan',
    title: 'Berkas Legalitas Perusahaan Lengkap',
    subtitle: 'Akta Pendirian 2011, Akta Perubahan Nov 2024, SK Kemenkumham, NPWP & PKP',
    meta: 'PDF Resmi · 114 Halaman · Arsip Pengadaan',
    url: '/assets/aistudio/LEGALITAS_PT_BUDAYA_ANAK_NEGERI_.__c6b144cf.pdf',
    fileName: 'Legalitas-PT-Budaya-Anak-Negeri.pdf',
    highlights: [
      'Akta Perubahan No. 12 (21 Nov 2024) & SK AHU 2024',
      'NPWP, SKT & Surat Pengukuhan PKP Aktif',
      'Izin Usaha Perfilman (IUP) & Domisili Resmi',
    ],
    hasPrivacyNotice: true,
    order: 3,
  },
];

export const DEFAULT_NEWS_ARTICLES: NewsArticleItem[] = [
  {
    id: 'bina-great-sale-2026-mice-pariwisata',
    title: 'Pemerintah Luncurkan BINA Indonesia Great Sale 2026, Bidik Transaksi Rp45 Triliun Lewat Sinergi Event, Konser & MICE',
    slug: 'bina-indonesia-great-sale-2026-sinergi-event-mice',
    category: 'MICE & Korporat',
    cityDateline: 'JAKARTA',
    author: 'Redaksi Nusantara Satu Negeri',
    summary:
      'Program belanja nasional 16 Desember 2026–10 Januari 2027 mengawinkan festival ritel, konser musik, pameran UMKM, dan agenda MICE untuk menarik wisatawan domestik maupun mancanegara.',
    content: `JAKARTA — Pemerintah bersama Kementerian Koordinator Bidang Perekonomian serta Himpunan Peritel dan Penyewa Pusat Perbelanjaan Indonesia (HIPPINDO) resmi meluncurkan program BINA Indonesia Great Sale 2026 di Jakarta menjelang libur Natal dan Tahun Baru (Nataru).

Berlangsung mulai 16 Desember 2026 hingga 10 Januari 2027, agenda nasional ini membidik total transaksi Rp45 triliun dengan strategi konvergensi antara ritel modern, penyelenggaraan event musik berskala besar, festival ekonomi kreatif, dan forum MICE.

## Momentum Besar Industri Event & MICE Penghujung 2026

Pelaku usaha ritel dan Kementerian Pariwisata mendorong pergeseran kampanye dari sekadar "Belanja di Indonesia Aja" menjadi "Belanja ke Indonesia Aja", di mana daya tarik konser internasional, pameran dagang, serta eksibisi UMKM menjadi motor penggerak lama tinggal wisatawan.

PT. Budaya Anak Negeri menyambut peluang kolaborasi akhir tahun hingga awal 2027 tersebut dengan kesiapan tim produksi panggung, manajemen pameran, dan dukungan legalitas lengkap bagi korporat, brand ritel, maupun instansi pemerintah.`,
    coverImage: '/assets/portfolio/forum-auditorium.jpg',
    imageCaption: 'Fig. 1 — Sektor MICE, konser, dan eksibisi menjadi tulang punggung pariwisata bernilai tinggi Indonesia akhir tahun 2026.',
    publishedDate: '11 Desember 2026',
    readMinutes: 3,
    isHeadline: true,
    status: 'terbit',
    tags: ['Indonesia Hari Ini', 'MICE 2026', 'BINA Great Sale', 'Pariwisata'],
    order: 1,
  },
  {
    id: 'mpr-ri-pelantikan-wapres-11-des-2026',
    title: 'Sidang Paripurna MPR RI di Senayan Tetapkan Andi Amran Sulaiman sebagai Wakil Presiden RI Sisa Masa Jabatan 2024–2029',
    slug: 'sidang-paripurna-mpr-ri-tetapkan-wapres-11-desember-2026',
    category: 'Nasional',
    cityDateline: 'SENAYAN, JAKARTA',
    author: 'Biro Liputan Nasional · Nusantara Satu Negeri',
    summary:
      'Majelis Permusyawaratan Rakyat (MPR) RI menggelar Sidang Paripurna pemilihan dan penetapan Wakil Presiden Republik Indonesia sisa masa jabatan 2024–2029 di Kompleks Parlemen, Jakarta.',
    content: `SENAYAN, JAKARTA — Majelis Permusyawaratan Rakyat (MPR) RI resmi menggelar Sidang Paripurna di Kompleks Parlemen, Senayan, Jakarta, pada Jumat (11/12/2026) untuk memilih serta menetapkan Wakil Presiden Republik Indonesia sisa masa jabatan 2024–2029.

Berdasarkan keputusan pimpinan dan hasil sidang paripurna, Andi Amran Sulaiman ditetapkan sebagai Wakil Presiden Republik Indonesia untuk mengisi sisa masa jabatan periode 2024–2029 dan menegaskan fokus penyelesaian berbagai agenda kerja pembangunan nasional.

## Stabilitas Pemerintahan & Agenda Pembangunan 2027

Penetapan tersebut menjadi tonggak politik nasional penting di penghujung 2026 guna menjaga kesinambungan program prioritas pemerintah, ketahanan pangan, hilirisasi industri, serta kesiapan diplomasi ekonomi Indonesia di forum internasional.`,
    coverImage: '/assets/portfolio/forum-wisata-muslim.jpg',
    imageCaption: 'Fig. 2 — Agenda kenegaraan dan forum nasional di Jakarta pada Jumat, 11 Desember 2026.',
    publishedDate: '11 Desember 2026',
    readMinutes: 3,
    isHeadline: false,
    status: 'terbit',
    tags: ['Nasional', 'MPR RI', 'Jakarta', '11 Desember 2026'],
    order: 2,
  },
  {
    id: 'persiapan-delegasi-ri-ktt-g20-miami-2026',
    title: 'Menjelang KTT G20 Miami 14–15 Desember, Indonesia Mantapkan Diplomasi Ketahanan Energi & Investasi Inklusif',
    slug: 'persiapan-delegasi-ri-ktt-g20-miami-desember-2026',
    category: 'Nasional',
    cityDateline: 'JAKARTA',
    author: 'Desk Ekonomi & Diplomasi · Nusantara Satu Negeri',
    summary:
      'Menko Perekonomian Airlangga Hartarto memastikan kesiapan delegasi Indonesia menghadapi Konferensi Tingkat Tinggi G20 di Miami dengan fokus pertumbuhan ekonomi inklusif dan arus investasi.',
    content: `JAKARTA — Menjelang Konferensi Tingkat Tinggi (KTT) G20 yang dijadwalkan berlangsung di Miami, Amerika Serikat pada 14–15 Desember 2026, Menteri Koordinator Bidang Perekonomian Airlangga Hartarto memastikan seluruh substansi delegasi Indonesia telah siap.

Pemerintah membawa agenda prioritas meliputi penguatan stabilitas ekonomi global, ketahanan energi transisi, perluasan investasi strategis, serta pertumbuhan ekonomi yang inklusif bagi negara berkembang.

## Dampak bagi Iklim Bisnis dan Korporasi Nasional

Keaktifan diplomasi Indonesia di forum G20 diharapkan membuka ruang kemitraan investasi baru bagi BUMN, korporasi nasional, serta sektor jasa penyelenggaraan konferensi dan pameran internasional sepanjang tahun 2027.`,
    coverImage: '/assets/portfolio/diskusi-pakar.jpg',
    imageCaption: 'Fig. 3 — Rapat koordinasi perumusan agenda ekonomi nasional dan delegasi forum internasional.',
    publishedDate: '11 Desember 2026',
    readMinutes: 3,
    isHeadline: false,
    status: 'terbit',
    tags: ['G20 Miami', 'Ekonomi Nasional', 'Investasi'],
    order: 3,
  },
  {
    id: 'kemenpanrb-indeks-pelayanan-publik-2026',
    title: 'Apresiasi Gerakan Nasional Pelayanan Publik 2026: Indeks Pelayanan Publik Indonesia Lampaui Target di Angka 3,92',
    slug: 'indeks-pelayanan-publik-nasional-2026-capai-3-92',
    category: 'Nasional',
    cityDateline: 'JAKARTA',
    author: 'Redaksi Nusantara Satu Negeri',
    summary:
      'Kementerian PANRB mencatat capaian Indeks Pelayanan Publik (IPP) Nasional 2026 sebesar 3,92—melampaui target 3,84—pada forum Transformasi Melayani Negeri di Jakarta.',
    content: `JAKARTA — Menteri Pendayagunaan Aparatur Negara dan Reformasi Birokrasi (PANRB) Rini Widyantini memimpin acara "Transformasi Melayani Negeri: Apresiasi Gerakan Nasional Pelayanan Publik (GNPP) 2026" di Jakarta pada Jumat (11/12/2026).

Dalam laporan resmi tersebut, Indeks Pelayanan Publik (IPP) Nasional tahun 2026 berhasil mencapai skor 3,92, melampaui target tahunan yang dipatok pemerintah sebesar 3,84.

## Penguatan Tata Kelola dan Mitra Pengadaan Instansi

Capaian ini menegaskan peningkatan standar akuntabilitas dan kualitas layanan instansi pusat maupun daerah, yang sekaligus menuntut mitra pelaksana acara kementerian dan pemda—seperti PT. Budaya Anak Negeri—untuk senantiasa menjaga ketertiban administrasi, transparansi RAB, serta laporan SPJ yang presisi.`,
    coverImage: '/assets/portfolio/rakor-pokja.jpg',
    imageCaption: 'Fig. 4 — Dukungan manajemen forum nasional dan tata kelola acara resmi instansi pemerintahan.',
    publishedDate: '11 Desember 2026',
    readMinutes: 3,
    isHeadline: false,
    status: 'terbit',
    tags: ['Pelayanan Publik', 'KemenpanRB', 'Reformasi Birokrasi'],
    order: 4,
  },
  {
    id: 'pesawaran-culture-celebrate-nasional',
    title: 'Rekam Jejak Nasional: PT. Budaya Anak Negeri Sukses Kawal Produksi Penuh Festival Pesawaran Culture Celebrate untuk 25.000 Pengunjung',
    slug: 'pesawaran-culture-celebrate-25000-pengunjung',
    category: 'Festival & Budaya',
    cityDateline: 'PESAWARAN, LAMPUNG',
    author: 'Redaksi Budaya Anak Negeri',
    summary:
      'Masterplan venue 150x90 meter, panggung rigging 12x10 meter, serta integrasi bazar UMKM lokal mendorong geliat pariwisata daerah dan perputaran ekonomi kreatif.',
    content: `PESAWARAN, LAMPUNG — Lebih dari 25.000 pengunjung memadati kawasan utama Festival Wisata Pesawaran "Culture Celebrate" yang dirancang dan dieksekusi penuh oleh PT. Budaya Anak Negeri bersama Pemerintah Kabupaten Pesawaran serta pemangku kepentingan pariwisata daerah.

Keberhasilan agenda tersebut bertumpu pada pemetaan masterplan venue seluas 150 meter kali 90 meter yang memisahkan secara rapi zona panggung utama rigging 12x10 meter, tenda VVIP kepala daerah, pos kendali Front of House (FOH), hingga deretan stan UMKM kuliner dan kriya lokal.

## Standar Produksi Konser & Tata Kelola Pengadaan Terverifikasi

Tim teknis PT. Budaya Anak Negeri mengerahkan tata suara line array, layar LED visual, tata cahaya panggung profesional, serta genset cadangan ganda. Seluruh pekerjaan didukung legalitas resmi PT. Budaya Anak Negeri dengan NIB 9120205162481 dan 13 kode KBLI aktif OSS RBA.`,
    coverImage: '/assets/portfolio/pesawaran-stage.jpg',
    imageCaption: 'Fig. 5 — Panggung utama rigging 12x10 meter Festival Pesawaran Culture Celebrate.',
    publishedDate: '10 Desember 2026',
    readMinutes: 4,
    isHeadline: false,
    status: 'terbit',
    tags: ['Pesawaran', 'Festival Nasional', 'UMKM', 'PT Budaya Anak Negeri'],
    order: 5,
  },
  {
    id: 'ken-festival-gurita-kaur-bengkulu',
    title: 'Kharisma Event Nusantara: Festival Gurita Kaur & Surf Contest Buktikan Daya Saing Wisata Bahari Daerah',
    slug: 'karisma-event-nusantara-festival-gurita-kaur',
    category: 'Liputan Daerah',
    cityDateline: 'KAUR, BENGKULU',
    author: 'Koresponden Sumatera · Nusantara Satu Negeri',
    summary:
      'Kolaborasi kompetisi selancar nasional, bazar kuliner pesisir, dan panggung hiburan malam di Pantai Laguna menggerakkan kunjungan wisatawan ke pesisir barat Sumatera.',
    content: `KAUR, BENGKULU — Ajang Festival Gurita Kaur dan Kaur Surf Contest yang masuk dalam kurasi Karisma Event Nusantara (KEN) Kementerian Pariwisata menjadi bukti nyata bahwa potensi wisata pesisir mampu bersaing di level nasional jika dikemas dengan tata kelola acara profesional.

Berlokasi langsung di garis Pantai Laguna, PT. Budaya Anak Negeri mengoordinasikan pembangunan panggung utama pesisir, zona bazar kuliner olahan laut, panggung pemenang kompetisi selancar, hingga sistem tata suara panggung pantai.

## Sinergi Pariwisata Bahari dan Ekonomi Kreatif

Integrasi agenda olahraga air, panggung budaya daerah, serta pelaku UMKM kuliner pesisir menciptakan dampak ekonomi langsung bagi masyarakat setempat sekaligus memperkaya kalender wisata nasional.`,
    coverImage: '/assets/portfolio/gurita-kaur.jpg',
    imageCaption: 'Fig. 6 — Panggung utama dan bazar kuliner pesisir di Pantai Laguna, Kabupaten Kaur.',
    publishedDate: '08 Desember 2026',
    readMinutes: 3,
    isHeadline: false,
    status: 'terbit',
    tags: ['KEN', 'Bengkulu', 'Surf Contest', 'Bahari'],
    order: 6,
  },
];

