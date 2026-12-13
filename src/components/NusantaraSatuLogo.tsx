import { useId } from 'react';

interface NusantaraSatuLogoProps {
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

export function NusantaraSatuLogo({ size = 'md', className = '' }: NusantaraSatuLogoProps) {
  const uid = useId().replace(/:/g, '');
  const gradFrame = `nsn-frame-${uid}`;
  const gradGold = `nsn-gold-${uid}`;
  const gradSea = `nsn-sea-${uid}`;
  const gradArch = `nsn-arch-${uid}`;

  const dimensions =
    size === 'xs'
      ? 'w-5 h-5'
      : size === 'sm'
        ? 'w-7 h-7'
        : size === 'md'
          ? 'w-11 h-11'
          : size === 'lg'
            ? 'w-14 h-14 sm:w-16 sm:h-16'
            : 'w-24 h-24 sm:w-28 sm:h-28';

  return (
    <svg
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`${dimensions} shrink-0 drop-shadow-xs ${className}`}
      role="img"
      aria-label="Logo Resmi Nusantara Satu Negeri"
    >
      <defs>
        <linearGradient id={gradFrame} x1="16" y1="12" x2="104" y2="108" gradientUnits="userSpaceOnUse">
          <stop stopColor="#6f2282" />
          <stop offset="0.55" stopColor="#4c1d95" />
          <stop offset="1" stopColor="#0f172a" />
        </linearGradient>
        <linearGradient id={gradGold} x1="60" y1="18" x2="60" y2="74" gradientUnits="userSpaceOnUse">
          <stop stopColor="#fcd34d" />
          <stop offset="0.55" stopColor="#f59e0b" />
          <stop offset="1" stopColor="#b45309" />
        </linearGradient>
        <linearGradient id={gradSea} x1="24" y1="74" x2="96" y2="96" gradientUnits="userSpaceOnUse">
          <stop stopColor="#0284c7" />
          <stop offset="1" stopColor="#0369a1" />
        </linearGradient>
        <linearGradient id={gradArch} x1="28" y1="54" x2="92" y2="54" gradientUnits="userSpaceOnUse">
          <stop stopColor="#dc2626" />
          <stop offset="0.5" stopColor="#ea580c" />
          <stop offset="1" stopColor="#7e22ce" />
        </linearGradient>
      </defs>

      {/* Bingkai Segi Delapan Penjuru Mata Angin Nusantara */}
      <polygon
        points="60,6 95,20 112,54 102,91 60,114 18,91 8,54 25,20"
        fill={`url(#${gradFrame})`}
        stroke="#fbbf24"
        strokeOpacity="0.55"
        strokeWidth="2.5"
      />

      {/* Ring Cakrawala Halus di Dalam Perisai */}
      <circle
        cx="60"
        cy="60"
        r="41"
        stroke="#FBF9F5"
        strokeOpacity="0.22"
        strokeWidth="1.5"
        strokeDasharray="3 3"
      />

      {/* Matahari Terbit (Aktual & Mencerahkan) */}
      <path
        d="M39 62 C39 50.4, 48.4 41, 60 41 C71.6 41, 81 50.4, 81 62 Z"
        fill={`url(#${gradGold})`}
        fillOpacity="0.28"
      />

      {/* Pena Jurnalistik Utama (Satu Pilar Fakta & Suara Negeri) */}
      <path
        d="M60 20 L74 49 L65 73 L55 73 L46 49 Z"
        fill={`url(#${gradGold})`}
      />
      <path d="M60 20 L60 55" stroke="#451a03" strokeWidth="2.2" strokeLinecap="round" />
      <circle cx="60" cy="57" r="3" fill="#451a03" />

      {/* Busur Persatuan Nusantara (Menghubungkan Barat, Tengah, Timur) */}
      <path
        d="M27 68 C40 59, 80 59, 93 68"
        stroke={`url(#${gradArch})`}
        strokeWidth="4.2"
        strokeLinecap="round"
      />

      {/* Tiga Gelombang Kepulauan & Maritim */}
      <path
        d="M25 78 C38 72, 49 72, 60 77 C71 82, 82 82, 95 76"
        stroke="#FBF9F5"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <path
        d="M31 87 C43 82, 52 83, 60 87 C68 91, 77 91, 89 85"
        stroke={`url(#${gradSea})`}
        strokeWidth="3.2"
        strokeLinecap="round"
      />

      {/* Bintang Titik Puncak Nusantara */}
      <circle cx="60" cy="14" r="2.2" fill="#fcd34d" />
    </svg>
  );
}
