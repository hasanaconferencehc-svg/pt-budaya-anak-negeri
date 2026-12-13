import { useEffect, useRef, useState } from 'react';
import {
  APIProvider,
  AdvancedMarker,
  InfoWindow,
  Map as GoogleMap,
  Pin,
  useAdvancedMarkerRef,
  useMapsLibrary,
} from '@vis.gl/react-google-maps';
import { Building2, ExternalLink, Loader2, MapPin as MapPinIcon, Navigation, Sparkles } from 'lucide-react';
import { MapPinItem } from '../data/companyData';

interface ResolvedLocation {
  id: string;
  title: string;
  category: 'Kantor Pusat' | 'Lokasi Event' | 'Mitra Venue';
  address: string;
  lat: number;
  lng: number;
  placeId?: string;
  notes?: string;
  isHeadOffice?: boolean;
}

interface MarkerWithWindowProps {
  location: ResolvedLocation;
  isSelected: boolean;
  onSelect: (id: string) => void;
  onCloseInfo: () => void;
}

function LocationMarker({ location, isSelected, onSelect, onCloseInfo }: MarkerWithWindowProps) {
  const [markerRef, marker] = useAdvancedMarkerRef();

  const pinPalette = location.isHeadOffice
    ? { background: '#7e22ce', borderColor: '#4c1d95', glyphColor: '#ffffff' }
    : location.category === 'Lokasi Event'
      ? { background: '#0284c7', borderColor: '#0369a1', glyphColor: '#ffffff' }
      : { background: '#16a34a', borderColor: '#15803d', glyphColor: '#ffffff' };

  const googleMapsUrl = location.placeId
    ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(location.title)}&query_place_id=${encodeURIComponent(location.placeId)}`
    : `https://www.google.com/maps/search/?api=1&query=${location.lat},${location.lng}`;

  return (
    <>
      <AdvancedMarker
        ref={markerRef}
        position={{ lat: location.lat, lng: location.lng }}
        title={location.title}
        onClick={() => onSelect(location.id)}
      >
        <Pin
          background={pinPalette.background}
          borderColor={pinPalette.borderColor}
          glyphColor={pinPalette.glyphColor}
          scale={location.isHeadOffice ? 1.25 : 1.05}
        />
      </AdvancedMarker>

      {isSelected && marker && (
        <InfoWindow anchor={marker} maxWidth={280} onCloseClick={onCloseInfo}>
          <div className="p-1 text-slate-900 space-y-1.5">
            <span className="inline-block text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-purple-100 text-purple-800">
              {location.category}
            </span>
            <h4 className="text-sm font-bold leading-snug">{location.title}</h4>
            <p className="text-xs text-slate-600 leading-relaxed">{location.address}</p>
            {location.notes && (
              <p className="text-[11px] text-slate-500 italic">{location.notes}</p>
            )}
            <a
              href={googleMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs font-semibold text-sky-700 hover:underline pt-1"
            >
              <span>Buka Rute di Google Maps</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </InfoWindow>
      )}
    </>
  );
}

interface MapsCanvasProps {
  brandName: string;
  address: string;
  mapQuery: string;
  mapPins: MapPinItem[];
}

function MapsCanvas({ brandName, address, mapQuery, mapPins }: MapsCanvasProps) {
  const placesLib = useMapsLibrary('places');
  const [headOffice, setHeadOffice] = useState<ResolvedLocation | null>(null);
  const [resolving, setResolving] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>('office-main');
  const [mapCenter, setMapCenter] = useState<{ lat: number; lng: number }>({
    lat: -6.259,
    lng: 107.091,
  });

  const lastFetchedKeyRef = useRef<string>('');
  const inFlightRef = useRef<{ key: string; promise: Promise<void> } | null>(null);

  const requestKey = `${brandName}::${mapQuery.trim()}`;

  useEffect(() => {
    if (!placesLib || !mapQuery.trim()) return;
    if (lastFetchedKeyRef.current === requestKey) return;
    if (inFlightRef.current?.key === requestKey) return;

    let cancelled = false;
    setResolving(true);

    const runSearch = async () => {
      try {
        const { places } = await placesLib.Place.searchByText({
          textQuery: mapQuery.trim(),
          fields: ['id', 'displayName', 'formattedAddress', 'location'],
          maxResultCount: 1,
        });

        if (cancelled) return;
        lastFetchedKeyRef.current = requestKey;

        const first = places?.[0];
        if (first?.location) {
          const lat = first.location.lat();
          const lng = first.location.lng();
          const resolved: ResolvedLocation = {
            id: 'office-main',
            title: `${brandName} (Kantor Pusat)`,
            category: 'Kantor Pusat',
            address: address || first.formattedAddress || mapQuery,
            lat,
            lng,
            placeId: first.id,
            notes: 'Kantor operasional & konsultasi meeting klien.',
            isHeadOffice: true,
          };
          setHeadOffice(resolved);
          setMapCenter({ lat, lng });
          setSelectedId('office-main');
        }
      } catch (err) {
        if (!cancelled) {
          lastFetchedKeyRef.current = requestKey;
          const msg = err instanceof Error ? err.message : String(err);
          if (
            /RESOURCE_EXHAUSTED|OVER_QUERY_LIMIT|quota|429/i.test(msg) &&
            typeof window !== 'undefined'
          ) {
            window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
          }
        }
      } finally {
        if (!cancelled) {
          setResolving(false);
          inFlightRef.current = null;
        }
      }
    };

    const promise = runSearch();
    inFlightRef.current = { key: requestKey, promise };

    return () => {
      cancelled = true;
    };
  }, [placesLib, requestKey, brandName, address, mapQuery]);

  const allLocations: ResolvedLocation[] = [
    ...(headOffice ? [headOffice] : []),
    ...mapPins.map((p) => ({
      id: p.id,
      title: p.title,
      category: p.category,
      address: p.address,
      lat: p.lat,
      lng: p.lng,
      placeId: p.placeId,
      notes: p.notes,
      isHeadOffice: p.category === 'Kantor Pusat',
    })),
  ];

  const activeLocation =
    allLocations.find((loc) => loc.id === selectedId) || allLocations[0] || null;

  const focusLocation = (loc: ResolvedLocation) => {
    setSelectedId(loc.id);
    setMapCenter({ lat: loc.lat, lng: loc.lng });
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
      <div className="lg:col-span-8 relative rounded-2xl overflow-hidden border border-purple-100 dark:border-slate-800 shadow-sm bg-slate-100 dark:bg-slate-900 min-h-[400px] h-[420px]">
        <GoogleMap
          mapId="DEMO_MAP_ID"
          defaultCenter={mapCenter}
          center={mapCenter}
          defaultZoom={14}
          gestureHandling="cooperative"
          internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
          className="w-full h-full"
        >
          {allLocations.map((loc) => (
            <LocationMarker
              key={loc.id}
              location={loc}
              isSelected={selectedId === loc.id}
              onSelect={(id) => setSelectedId(id)}
              onCloseInfo={() => setSelectedId(null)}
            />
          ))}
        </GoogleMap>

        {resolving && (
          <div className="absolute top-3 left-3 z-10 inline-flex items-center gap-2 rounded-full bg-white/95 dark:bg-slate-900/95 border border-slate-200 dark:border-slate-700 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 shadow-sm">
            <Loader2 className="w-3.5 h-3.5 animate-spin text-[#7e22ce]" />
            <span>Memuat titik lokasi...</span>
          </div>
        )}
      </div>

      <div className="lg:col-span-4 rounded-2xl bg-white/95 dark:bg-slate-900/95 border border-purple-100 dark:border-slate-800 p-5 shadow-sm flex flex-col justify-between gap-4">
        <div className="space-y-3 overflow-y-auto max-h-[300px] pr-1">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <MapPinIcon className="w-4 h-4 text-[#7e22ce] dark:text-purple-300" />
              <span>Titik Lokasi &amp; Jangkauan</span>
            </h3>
            <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 tabular-nums">
              {allLocations.length} Lokasi
            </span>
          </div>

          {allLocations.length === 0 ? (
            <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 p-4 text-xs text-slate-600 dark:text-slate-300">
              Sedang menyinkronkan titik koordinat kantor pusat...
            </div>
          ) : (
            <div className="space-y-2.5">
              {allLocations.map((loc) => {
                const active = selectedId === loc.id;
                return (
                  <button
                    key={loc.id}
                    type="button"
                    onClick={() => focusLocation(loc)}
                    className={`w-full text-left rounded-xl p-3.5 border transition-all cursor-pointer ${
                      active
                        ? 'bg-purple-50/80 dark:bg-purple-950/40 border-purple-300 dark:border-purple-700 shadow-2xs'
                        : 'bg-slate-50/70 dark:bg-slate-800/50 border-slate-200/80 dark:border-slate-700/80 hover:border-purple-200'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[#6f2282] dark:text-purple-300">
                        {loc.category}
                      </span>
                      {loc.isHeadOffice && (
                        <Building2 className="w-3.5 h-3.5 text-[#6f2282] dark:text-purple-300" />
                      )}
                    </div>
                    <p className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white mt-0.5">
                      {loc.title}
                    </p>
                    <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 line-clamp-2 leading-relaxed">
                      {loc.address}
                    </p>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2.5">
          <p className="text-xs text-slate-600 dark:text-slate-300 flex items-start gap-2">
            <Sparkles className="w-4 h-4 text-sky-500 shrink-0 mt-0.5" />
            <span>
              Melayani survei lokasi, produksi acara, dan pengiriman kru ke seluruh Jabodetabek hingga Nusantara.
            </span>
          </p>
          <a
            href={
              activeLocation?.placeId
                ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(activeLocation.title)}&query_place_id=${encodeURIComponent(activeLocation.placeId)}`
                : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address || mapQuery)}`
            }
            target="_blank"
            rel="noopener noreferrer"
            className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#0284c7] to-[#2563eb] hover:from-[#0369a1] hover:to-[#1d4ed8] text-white px-4 py-2.5 text-xs font-semibold shadow-sm transition-all"
          >
            <Navigation className="w-3.5 h-3.5" />
            <span>Petunjuk Arah di Google Maps</span>
          </a>
        </div>
      </div>
    </div>
  );
}

interface MapsSectionProps {
  brandName: string;
  address: string;
  mapQuery: string;
  mapPins: MapPinItem[];
}

export function MapsSection({ brandName, address, mapQuery, mapPins }: MapsSectionProps) {
  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '';

  return (
    <section id="lokasi" className="max-w-6xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
      <div className="mb-8">
        <p className="text-xs sm:text-sm font-semibold text-[#6f2282] dark:text-purple-300">
          Kantor Operasional &amp; Peta Kolaborasi
        </p>
        <h2 className="mt-1 text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
          Lokasi Kantor Pusat &amp; Jangkauan Venue Kami
        </h2>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 max-w-3xl">
          Jadwalkan pertemuan presentasi konsep atau peninjauan kelengkapan berkas pengadaan di kantor kami, atau konsultasikan survei venue di seluruh Indonesia.
        </p>
      </div>

      {apiKey ? (
        <APIProvider apiKey={apiKey} language="id" region="ID" libraries={['places', 'marker']}>
          <MapsCanvas
            brandName={brandName}
            address={address}
            mapQuery={mapQuery}
            mapPins={mapPins}
          />
        </APIProvider>
      ) : (
        <div className="rounded-2xl bg-white/95 dark:bg-slate-900/95 border border-purple-100 dark:border-slate-800 p-6 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">{brandName}</h3>
            <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">{address}</p>
          </div>
          <a
            href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address || mapQuery)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full bg-[#0284c7] text-white px-5 py-2.5 text-xs font-semibold shrink-0"
          >
            <Navigation className="w-4 h-4" />
            <span>Buka Google Maps</span>
          </a>
        </div>
      )}
    </section>
  );
}
