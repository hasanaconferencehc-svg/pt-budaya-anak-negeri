import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  ClientMessageItem,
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
} from '../data/companyData';
import { OperationType, auth, db, handleFirestoreError } from './firebase';

export interface PublicCmsBundle {
  siteContent: SiteContentConfig;
  services: ServiceItem[];
  portfolio: PortfolioItem[];
  legalRecords: LegalRecord[];
  kbliList: KbliItem[];
  documents: OfficialDocument[];
  mapPins: MapPinItem[];
  newsArticles: NewsArticleItem[];
}

export function isSafeHttpOrAssetUrl(url: string): boolean {
  const trimmed = url.trim();
  return /^(https?:\/\/|\/).+/.test(trimmed);
}

export async function loadPublicCmsData(): Promise<PublicCmsBundle> {
  const bundle: PublicCmsBundle = {
    siteContent: { ...DEFAULT_SITE_CONTENT },
    services: [...DEFAULT_SERVICES],
    portfolio: [...DEFAULT_PORTFOLIO_ITEMS],
    legalRecords: [...DEFAULT_LEGAL_RECORDS],
    kbliList: [...DEFAULT_KBLI_LIST],
    documents: [...DEFAULT_DOCUMENTS],
    mapPins: [],
    newsArticles: [...DEFAULT_NEWS_ARTICLES],
  };

  try {
    const [
      siteSnap,
      servicesSnap,
      portfolioSnap,
      legalSnap,
      kbliSnap,
      docsSnap,
      pinsSnap,
      newsSnap,
    ] = await Promise.all([
      getDoc(doc(db, 'site_content', 'main')),
      getDocs(query(collection(db, 'services'), orderBy('order', 'asc'), limit(50))),
      getDocs(query(collection(db, 'portfolio'), orderBy('order', 'asc'), limit(50))),
      getDocs(query(collection(db, 'legal_records'), orderBy('order', 'asc'), limit(50))),
      getDocs(query(collection(db, 'kbli_items'), limit(50))),
      getDocs(query(collection(db, 'documents'), orderBy('order', 'asc'), limit(50))),
      getDocs(query(collection(db, 'map_pins'), limit(30))),
      getDocs(query(collection(db, 'news_articles'), where('status', '==', 'terbit'), limit(40))),
    ]);

    if (siteSnap.exists()) {
      const data = siteSnap.data() as Partial<SiteContentConfig>;
      bundle.siteContent = { ...DEFAULT_SITE_CONTENT, ...data };
    }
    if (!servicesSnap.empty) {
      bundle.services = servicesSnap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<ServiceItem, 'id'>),
      }));
    }
    if (!portfolioSnap.empty) {
      bundle.portfolio = portfolioSnap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<PortfolioItem, 'id'>),
      }));
    }
    if (!legalSnap.empty) {
      bundle.legalRecords = legalSnap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<LegalRecord, 'id'>),
      }));
    }
    if (!kbliSnap.empty) {
      bundle.kbliList = kbliSnap.docs
        .map((d) => ({
          id: d.id,
          ...(d.data() as Omit<KbliItem, 'id'>),
        }))
        .sort((a, b) => a.code.localeCompare(b.code));
    }
    if (!docsSnap.empty) {
      bundle.documents = docsSnap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<OfficialDocument, 'id'>),
      }));
    }
    if (!pinsSnap.empty) {
      bundle.mapPins = pinsSnap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<MapPinItem, 'id'>),
      }));
    }
    if (!newsSnap.empty) {
      bundle.newsArticles = newsSnap.docs
        .map((d) => {
          const item = {
            id: d.id,
            ...(d.data() as Omit<NewsArticleItem, 'id'>),
          };
          return {
            ...item,
            author: (item.author || 'Redaksi Nusantara Satu Negeri').replace(
              /Berita Satu Indonesia/gi,
              'Nusantara Satu Negeri'
            ),
          };
        })
        .sort((a, b) => Number(a.order ?? 99) - Number(b.order ?? 99));
    }
  } catch (err) {
    // Public fallback keeps landing page fast even if Firestore isn't seeded yet
    console.warn('Menggunakan data default situs:', err);
  }

  return bundle;
}

export async function submitClientMessage(input: {
  picName: string;
  organization: string;
  contact: string;
  eventType: string;
  scale?: string;
  location?: string;
  targetDate?: string;
  needs?: string[];
  notes?: string;
  source: 'brief_modal' | 'kontak_cepat';
}): Promise<string> {
  const path = 'messages';
  try {
    const payload = {
      picName: input.picName.trim().slice(0, 120),
      organization: input.organization.trim().slice(0, 160),
      contact: input.contact.trim().slice(0, 160),
      eventType: input.eventType.trim().slice(0, 120),
      scale: (input.scale || '').trim().slice(0, 120),
      location: (input.location || '').trim().slice(0, 160),
      targetDate: (input.targetDate || '').trim().slice(0, 80),
      needs: (input.needs || []).slice(0, 12).map((n) => String(n).slice(0, 80)),
      notes: (input.notes || '').trim().slice(0, 2000),
      status: 'baru' as const,
      source: input.source,
      createdAt: serverTimestamp(),
    };
    const ref = await addDoc(collection(db, path), payload);
    return ref.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function saveSiteContent(content: SiteContentConfig): Promise<void> {
  const path = 'site_content/main';
  try {
    const cleanWhatsapp = content.whatsappNumber.replace(/[^0-9]/g, '').slice(0, 16) || '6281373905654';
    await setDoc(doc(db, 'site_content', 'main'), {
      brandName: content.brandName.trim().slice(0, 120),
      bannerSubtitle: content.bannerSubtitle.trim().slice(0, 300),
      tagline: content.tagline.trim().slice(0, 120),
      heroEyebrowLeft: content.heroEyebrowLeft.trim().slice(0, 140),
      heroEyebrowRight: content.heroEyebrowRight.trim().slice(0, 140),
      heroGradientTitle: content.heroGradientTitle.trim().slice(0, 120),
      heroMainTitle: content.heroMainTitle.trim().slice(0, 220),
      heroDescription: content.heroDescription.trim().slice(0, 800),
      collabTitle: content.collabTitle.trim().slice(0, 180),
      collabDescription: content.collabDescription.trim().slice(0, 600),
      collabPoint1: content.collabPoint1.trim().slice(0, 100),
      collabPoint2: content.collabPoint2.trim().slice(0, 100),
      collabPoint3: content.collabPoint3.trim().slice(0, 100),
      ctaPrimaryLabel: content.ctaPrimaryLabel.trim().slice(0, 80),
      ctaSecondaryLabel: content.ctaSecondaryLabel.trim().slice(0, 80),
      stat1Value: content.stat1Value.trim().slice(0, 40),
      stat1Label: content.stat1Label.trim().slice(0, 100),
      stat2Value: content.stat2Value.trim().slice(0, 40),
      stat2Label: content.stat2Label.trim().slice(0, 100),
      stat3Value: content.stat3Value.trim().slice(0, 40),
      stat3Label: content.stat3Label.trim().slice(0, 100),
      stat4Value: content.stat4Value.trim().slice(0, 40),
      stat4Label: content.stat4Label.trim().slice(0, 100),
      whatsappNumber: cleanWhatsapp,
      whatsappDisplay: content.whatsappDisplay.trim().slice(0, 30),
      phone: content.phone.trim().slice(0, 40),
      emailPrimary: content.emailPrimary.trim().slice(0, 120),
      emailSecondary: content.emailSecondary.trim().slice(0, 120),
      address: content.address.trim().slice(0, 300),
      director: content.director.trim().slice(0, 120),
      commissioner: content.commissioner.trim().slice(0, 120),
      capital: content.capital.trim().slice(0, 80),
      foundedDate: content.foundedDate.trim().slice(0, 60),
      mapQuery: content.mapQuery.trim().slice(0, 240),
      defaultTheme: content.defaultTheme,
      showFloatingWhatsapp: Boolean(content.showFloatingWhatsapp),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function saveServiceItem(item: ServiceItem): Promise<string> {
  const safeId = (item.id || `svc-${Date.now()}`).replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 120);
  const path = `services/${safeId}`;
  try {
    await setDoc(doc(db, 'services', safeId), {
      code: item.code.trim().slice(0, 16),
      category: item.category,
      title: item.title.trim().slice(0, 150),
      summary: item.summary.trim().slice(0, 600),
      highlights: item.highlights.slice(0, 10).map((h) => String(h).trim().slice(0, 120)).filter(Boolean),
      order: Number(item.order || 99),
      updatedAt: serverTimestamp(),
    });
    return safeId;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteServiceItem(id: string): Promise<void> {
  const path = `services/${id}`;
  try {
    await deleteDoc(doc(db, 'services', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function savePortfolioItem(item: PortfolioItem): Promise<string> {
  if (!isSafeHttpOrAssetUrl(item.image)) {
    throw new Error('URL foto harus diawali https://, http://, atau /');
  }
  const safeId = (item.id || `prj-${Date.now()}`).replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 120);
  const path = `portfolio/${safeId}`;
  try {
    const cleanGallery = (item.gallery || [item.image])
      .filter((g) => isSafeHttpOrAssetUrl(g))
      .slice(0, 10);
    await setDoc(doc(db, 'portfolio', safeId), {
      title: item.title.trim().slice(0, 180),
      client: item.client.trim().slice(0, 180),
      location: item.location.trim().slice(0, 150),
      year: item.year.trim().slice(0, 20),
      category: item.category,
      scale: (item.scale || '').trim().slice(0, 180),
      image: item.image.trim().slice(0, 500),
      gallery: cleanGallery,
      description: item.description.trim().slice(0, 1200),
      deliverables: (item.deliverables || []).slice(0, 12).map((d) => String(d).trim().slice(0, 120)).filter(Boolean),
      showInHero: Boolean(item.showInHero),
      order: Number(item.order || 99),
      updatedAt: serverTimestamp(),
    });
    return safeId;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deletePortfolioItem(id: string): Promise<void> {
  const path = `portfolio/${id}`;
  try {
    await deleteDoc(doc(db, 'portfolio', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function saveLegalRecord(item: LegalRecord): Promise<string> {
  const safeId = (item.id || `leg-${Date.now()}`).replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 120);
  const path = `legal_records/${safeId}`;
  try {
    await setDoc(doc(db, 'legal_records', safeId), {
      label: item.label.trim().slice(0, 150),
      value: item.value.trim().slice(0, 180),
      detail: item.detail.trim().slice(0, 400),
      copyable: Boolean(item.copyable),
      order: Number(item.order || 99),
      updatedAt: serverTimestamp(),
    });
    return safeId;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteLegalRecord(id: string): Promise<void> {
  const path = `legal_records/${id}`;
  try {
    await deleteDoc(doc(db, 'legal_records', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function saveKbliItem(item: KbliItem): Promise<string> {
  const cleanCode = item.code.replace(/[^0-9]/g, '').slice(0, 10);
  if (cleanCode.length < 4) {
    throw new Error('Kode KBLI harus terdiri dari 4–10 digit angka.');
  }
  const safeId = (item.id || cleanCode).replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 120);
  const path = `kbli_items/${safeId}`;
  try {
    await setDoc(doc(db, 'kbli_items', safeId), {
      code: cleanCode,
      title: item.title.trim().slice(0, 240),
      group: item.group,
      risk: item.risk.trim().slice(0, 60),
      status: item.status.trim().slice(0, 120),
      updatedAt: serverTimestamp(),
    });
    return safeId;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteKbliItem(id: string): Promise<void> {
  const path = `kbli_items/${id}`;
  try {
    await deleteDoc(doc(db, 'kbli_items', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function saveDocumentItem(item: OfficialDocument): Promise<string> {
  if (!isSafeHttpOrAssetUrl(item.url)) {
    throw new Error('URL dokumen harus diawali https://, http://, atau /');
  }
  const safeId = (item.id || `doc-${Date.now()}`).replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 120);
  const path = `documents/${safeId}`;
  try {
    await setDoc(doc(db, 'documents', safeId), {
      title: item.title.trim().slice(0, 180),
      subtitle: item.subtitle.trim().slice(0, 300),
      meta: item.meta.trim().slice(0, 150),
      url: item.url.trim().slice(0, 600),
      fileName: item.fileName.trim().slice(0, 180),
      highlights: (item.highlights || []).slice(0, 10).map((h) => String(h).trim().slice(0, 140)).filter(Boolean),
      hasPrivacyNotice: Boolean(item.hasPrivacyNotice),
      order: Number(item.order || 99),
      updatedAt: serverTimestamp(),
    });
    return safeId;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteDocumentItem(id: string): Promise<void> {
  const path = `documents/${id}`;
  try {
    await deleteDoc(doc(db, 'documents', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function saveMapPin(pin: MapPinItem): Promise<string> {
  const safeId = (pin.id || `pin-${Date.now()}`).replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 120);
  const path = `map_pins/${safeId}`;
  try {
    await setDoc(doc(db, 'map_pins', safeId), {
      title: pin.title.trim().slice(0, 140),
      category: pin.category,
      address: pin.address.trim().slice(0, 300),
      placeId: (pin.placeId || '').trim().slice(0, 160),
      lat: Number(pin.lat),
      lng: Number(pin.lng),
      notes: (pin.notes || '').trim().slice(0, 300),
      updatedAt: serverTimestamp(),
    });
    return safeId;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteMapPin(id: string): Promise<void> {
  const path = `map_pins/${id}`;
  try {
    await deleteDoc(doc(db, 'map_pins', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function loadAdminNewsArticles(): Promise<NewsArticleItem[]> {
  const path = 'news_articles';
  try {
    const snap = await getDocs(query(collection(db, path), limit(100)));
    if (snap.empty) {
      return [...DEFAULT_NEWS_ARTICLES];
    }
    return snap.docs
      .map((d) => {
        const item = {
          id: d.id,
          ...(d.data() as Omit<NewsArticleItem, 'id'>),
        };
        return {
          ...item,
          author: (item.author || 'Redaksi Nusantara Satu Negeri').replace(
            /Berita Satu Indonesia/gi,
            'Nusantara Satu Negeri'
          ),
        };
      })
      .sort((a, b) => Number(a.order ?? 99) - Number(b.order ?? 99));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export function buildNewsSlug(raw: string): string {
  const cleaned = raw
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 160);
  return cleaned.length >= 3 ? cleaned : `berita-${Date.now()}`;
}

export async function saveNewsArticle(article: NewsArticleItem): Promise<string> {
  if (!isSafeHttpOrAssetUrl(article.coverImage)) {
    throw new Error('URL foto berita harus diawali https://, http://, atau /');
  }
  const safeId = (article.id || `news-${Date.now()}`)
    .replace(/[^a-zA-Z0-9_-]/g, '-')
    .slice(0, 120);
  const path = `news_articles/${safeId}`;
  const cleanTitle = article.title.trim().slice(0, 200);
  const cleanSummary = article.summary.trim().slice(0, 600);
  const cleanContent = article.content.trim().slice(0, 12000);

  if (cleanTitle.length < 5) {
    throw new Error('Judul berita minimal 5 karakter.');
  }
  if (cleanSummary.length < 10) {
    throw new Error('Teras / ringkasan berita minimal 10 karakter.');
  }
  if (cleanContent.length < 20) {
    throw new Error('Isi berita minimal 20 karakter.');
  }

  try {
    const cleanSlug = buildNewsSlug(article.slug || cleanTitle);
    const cleanTags = (article.tags || [])
      .slice(0, 6)
      .map((t) => String(t).trim().slice(0, 40))
      .filter(Boolean);

    await setDoc(doc(db, 'news_articles', safeId), {
      title: cleanTitle,
      slug: cleanSlug,
      category: article.category,
      cityDateline: (article.cityDateline || 'JAKARTA').trim().slice(0, 100),
      author: (article.author || 'Redaksi Nusantara Satu Negeri').trim().slice(0, 120),
      summary: cleanSummary,
      content: cleanContent,
      coverImage: article.coverImage.trim().slice(0, 600),
      imageCaption: (article.imageCaption || '').trim().slice(0, 260),
      publishedDate: (article.publishedDate || 'Hari ini').trim().slice(0, 60),
      readMinutes: Math.max(1, Math.min(60, Math.round(Number(article.readMinutes) || 3))),
      isHeadline: Boolean(article.isHeadline),
      status: article.status === 'draf' ? 'draf' : 'terbit',
      tags: cleanTags,
      order: Number(article.order ?? 1),
      updatedAt: serverTimestamp(),
    });
    return safeId;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteNewsArticle(id: string): Promise<void> {
  const path = `news_articles/${id}`;
  try {
    await deleteDoc(doc(db, 'news_articles', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function loadAdminMessages(): Promise<ClientMessageItem[]> {
  const path = 'messages';
  try {
    const snap = await getDocs(query(collection(db, path), orderBy('createdAt', 'desc'), limit(100)));
    return snap.docs.map((d) => {
      const data = d.data() as Record<string, unknown>;
      const ts = data.createdAt as { toDate?: () => Date } | undefined;
      const createdAtText = ts?.toDate
        ? ts.toDate().toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' })
        : 'Baru saja';
      return {
        id: d.id,
        picName: String(data.picName || ''),
        organization: String(data.organization || ''),
        contact: String(data.contact || ''),
        eventType: String(data.eventType || ''),
        scale: data.scale ? String(data.scale) : '',
        location: data.location ? String(data.location) : '',
        targetDate: data.targetDate ? String(data.targetDate) : '',
        needs: Array.isArray(data.needs) ? data.needs.map(String) : [],
        notes: data.notes ? String(data.notes) : '',
        status: (data.status as ClientMessageItem['status']) || 'baru',
        source: (data.source as ClientMessageItem['source']) || 'brief_modal',
        createdAtText,
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function updateMessageStatus(
  id: string,
  status: 'baru' | 'diproses' | 'selesai'
): Promise<void> {
  const path = `messages/${id}`;
  try {
    await updateDoc(doc(db, 'messages', id), { status });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteMessageItem(id: string): Promise<void> {
  const path = `messages/${id}`;
  try {
    await deleteDoc(doc(db, 'messages', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function syncDefaultsToFirestore(): Promise<void> {
  try {
    const batch = writeBatch(db);
    batch.set(doc(db, 'site_content', 'main'), {
      ...DEFAULT_SITE_CONTENT,
      updatedAt: serverTimestamp(),
    });
    for (const s of DEFAULT_SERVICES) {
      batch.set(doc(db, 'services', s.id), {
        code: s.code,
        category: s.category,
        title: s.title,
        summary: s.summary,
        highlights: s.highlights,
        order: s.order || 1,
        updatedAt: serverTimestamp(),
      });
    }
    for (const p of DEFAULT_PORTFOLIO_ITEMS) {
      batch.set(doc(db, 'portfolio', p.id), {
        title: p.title,
        client: p.client,
        location: p.location,
        year: p.year,
        category: p.category,
        scale: p.scale,
        image: p.image,
        gallery: p.gallery,
        description: p.description,
        deliverables: p.deliverables,
        showInHero: Boolean(p.showInHero),
        order: p.order || 1,
        updatedAt: serverTimestamp(),
      });
    }
    for (const l of DEFAULT_LEGAL_RECORDS) {
      const id = l.id || `leg-${l.order || 1}`;
      batch.set(doc(db, 'legal_records', id), {
        label: l.label,
        value: l.value,
        detail: l.detail,
        copyable: l.copyable,
        order: l.order || 1,
        updatedAt: serverTimestamp(),
      });
    }
    for (const k of DEFAULT_KBLI_LIST) {
      batch.set(doc(db, 'kbli_items', k.code), {
        code: k.code,
        title: k.title,
        group: k.group,
        risk: k.risk,
        status: k.status,
        updatedAt: serverTimestamp(),
      });
    }
    for (const d of DEFAULT_DOCUMENTS) {
      batch.set(doc(db, 'documents', d.id), {
        title: d.title,
        subtitle: d.subtitle,
        meta: d.meta,
        url: d.url,
        fileName: d.fileName,
        highlights: d.highlights,
        hasPrivacyNotice: d.hasPrivacyNotice,
        order: d.order || 1,
        updatedAt: serverTimestamp(),
      });
    }
    for (const n of DEFAULT_NEWS_ARTICLES) {
      batch.set(doc(db, 'news_articles', n.id), {
        title: n.title,
        slug: n.slug,
        category: n.category,
        cityDateline: n.cityDateline,
        author: n.author,
        summary: n.summary,
        content: n.content,
        coverImage: n.coverImage,
        imageCaption: n.imageCaption || '',
        publishedDate: n.publishedDate,
        readMinutes: n.readMinutes,
        isHeadline: Boolean(n.isHeadline),
        status: n.status,
        tags: n.tags || [],
        order: n.order || 1,
        updatedAt: serverTimestamp(),
      });
    }
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'batch_seed');
  }
}

export async function uploadAssetToServer(
  file: File,
  folder: 'photos' | 'documents'
): Promise<{ url: string; fileName: string; sizeBytes: number }> {
  const user = auth.currentUser;
  if (!user) {
    throw new Error('Silakan masuk sebagai pemilik web terlebih dahulu.');
  }
  const token = await user.getIdToken();

  const base64Data = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Gagal membaca file dari perangkat.'));
    reader.readAsDataURL(file);
  });

  const res = await fetch('/api/upload', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      fileName: file.name,
      folder,
      base64Data,
    }),
  });

  const json = (await res.json()) as { url?: string; fileName?: string; sizeBytes?: number; error?: string };
  if (!res.ok || !json.url || !json.fileName) {
    throw new Error(json.error || 'Gagal mengunggah berkas ke server.');
  }
  return {
    url: json.url,
    fileName: json.fileName,
    sizeBytes: json.sizeBytes || file.size,
  };
}
