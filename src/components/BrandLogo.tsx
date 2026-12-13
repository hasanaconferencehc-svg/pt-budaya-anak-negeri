interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function BrandLogo({ size = 'lg', className = '' }: BrandLogoProps) {
  const dimensions =
    size === 'sm' ? 'w-7 h-7' : size === 'md' ? 'w-11 h-11' : 'w-20 h-20 sm:w-24 sm:h-24';

  return (
    <svg
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`${dimensions} shrink-0 drop-shadow-sm ${className}`}
      aria-hidden="true"
    >
      {/* Top-left large purple petal */}
      <path
        d="M55 46 C33 18, 5 26, 7 45 C9 62, 36 62, 55 54 Z"
        fill="url(#petalPurple)"
      />
      {/* Top vertical red-orange petal */}
      <path
        d="M61 40 C56 12, 70 4, 75 18 C79 29, 71 42, 64 46 Z"
        fill="url(#petalRed)"
      />
      {/* Upper-right small golden-amber petal */}
      <path
        d="M72 48 C87 34, 99 40, 92 52 C87 60, 74 58, 69 52 Z"
        fill="url(#petalGold)"
      />
      {/* Lower-right bright green petal */}
      <path
        d="M69 60 C86 64, 94 84, 80 88 C70 91, 63 74, 65 62 Z"
        fill="url(#petalGreen)"
      />
      {/* Bottom-left elongated sky-blue petal */}
      <path
        d="M58 63 C55 90, 34 110, 24 100 C16 92, 37 68, 54 60 Z"
        fill="url(#petalBlue)"
      />
      <defs>
        <linearGradient id="petalPurple" x1="7" y1="24" x2="55" y2="58" gradientUnits="userSpaceOnUse">
          <stop stopColor="#8b3da8" />
          <stop offset="1" stopColor="#661d7d" />
        </linearGradient>
        <linearGradient id="petalRed" x1="58" y1="8" x2="76" y2="45" gradientUnits="userSpaceOnUse">
          <stop stopColor="#ef4423" />
          <stop offset="1" stopColor="#d92b27" />
        </linearGradient>
        <linearGradient id="petalGold" x1="70" y1="36" x2="94" y2="57" gradientUnits="userSpaceOnUse">
          <stop stopColor="#fbbf24" />
          <stop offset="1" stopColor="#f59e0b" />
        </linearGradient>
        <linearGradient id="petalGreen" x1="65" y1="60" x2="86" y2="88" gradientUnits="userSpaceOnUse">
          <stop stopColor="#84cc16" />
          <stop offset="1" stopColor="#65a30d" />
        </linearGradient>
        <linearGradient id="petalBlue" x1="22" y1="102" x2="58" y2="60" gradientUnits="userSpaceOnUse">
          <stop stopColor="#0284c7" />
          <stop offset="1" stopColor="#29abe2" />
        </linearGradient>
      </defs>
    </svg>
  );
}
