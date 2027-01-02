import { useState } from 'react';
import { Link } from 'react-router-dom';

const BRAND_LOGO_MAP = {
  apple: { src: '/brands/apple.webp', imgClass: 'h-6 sm:h-7' },
  samsung: { src: '/brands/samsung.webp', imgClass: 'h-7 sm:h-8 scale-[2.2]' },
  oneplus: { src: '/brands/oneplus.png', imgClass: 'h-7 sm:h-8 scale-[2.1]' },
  xiaomi: { src: '/brands/xiaomi.png', imgClass: 'h-6 sm:h-7' },
  vivo: { src: '/brands/vivo.svg', imgClass: 'h-6 sm:h-[26px]' },
  oppo: { src: '/brands/oppo.svg', imgClass: 'h-6 sm:h-[26px]' },
  realme: { src: '/brands/realme.svg', imgClass: 'h-6 sm:h-[26px]' },
  nothing: { src: '/brands/nothing.svg', imgClass: 'h-5 sm:h-[22px]' },
  google: { src: '/brands/google.svg', imgClass: 'h-6 sm:h-7' },
  dell: { src: '/brands/dell.png', imgClass: 'h-6 sm:h-7' },
  sony: { src: '/brands/sony.png', imgClass: 'h-6 sm:h-7' },
  motorola: { src: 'https://cdn.simpleicons.org/motorola', imgClass: 'h-6 sm:h-7' },
  hp: { src: 'https://cdn.simpleicons.org/hp', imgClass: 'h-6 sm:h-7' },
  lenovo: { src: 'https://cdn.simpleicons.org/lenovo', imgClass: 'h-5 sm:h-6' },
  asus: { src: 'https://cdn.simpleicons.org/asus', imgClass: 'h-5 sm:h-6' },
  acer: { src: 'https://cdn.simpleicons.org/acer', imgClass: 'h-5 sm:h-6' },
  msi: { src: 'https://cdn.simpleicons.org/msi', imgClass: 'h-5 sm:h-6' },
  jbl: { src: 'https://cdn.simpleicons.org/jbl', imgClass: 'h-5 sm:h-6' },
  boat: { src: 'https://cdn.simpleicons.org/boat', imgClass: 'h-5 sm:h-6' },
  noise: { src: 'https://cdn.simpleicons.org/noise', imgClass: 'h-5 sm:h-6' },
  iqoo: { src: 'https://cdn.simpleicons.org/iqoo', imgClass: 'h-5 sm:h-6' },
  poco: { src: 'https://cdn.simpleicons.org/poco', imgClass: 'h-5 sm:h-6' },
  amazfit: { src: 'https://cdn.simpleicons.org/amazfit', imgClass: 'h-5 sm:h-6' },
  anker: { src: 'https://cdn.simpleicons.org/anker', imgClass: 'h-5 sm:h-6' },
};

export function getBrandLogoInfo(brandName) {
  const key = String(brandName || '')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, '');
  if (BRAND_LOGO_MAP[key]) {
    return BRAND_LOGO_MAP[key];
  }
  return null;
}

export default function BrandPill({
  name,
  to,
  isSelected = false,
  flexDesktop = false,
}) {
  const [imgFailed, setImgFailed] = useState(false);
  const logoInfo = getBrandLogoInfo(name);

  return (
    <Link
      to={to}
      aria-current={isSelected ? 'page' : undefined}
      aria-label={`Browse ${name} products`}
      title={name}
      className={`snap-start relative shrink-0 ${
        flexDesktop ? 'lg:shrink lg:flex-1 lg:min-w-0' : ''
      } group flex h-12 sm:h-14 min-w-[88px] sm:min-w-[100px] overflow-hidden items-center justify-center rounded-2xl px-3.5 ${
        flexDesktop ? 'lg:px-2' : ''
      } transition-all duration-300 ease-out active:scale-[0.96] border focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1428A0] ${
        isSelected
          ? 'bg-black/[0.04] dark:bg-white/15 border-black dark:border-white ring-1 ring-black dark:ring-white shadow-[0_6px_18px_rgba(0,0,0,0.12)] -translate-y-0.5'
          : 'bg-white dark:bg-[#161618] border-[#E5E5E5] dark:border-[#2A2A2D] hover:bg-[#F7F7F7] dark:hover:bg-[#1E1E22] hover:border-black/40 dark:hover:border-white/40 hover:-translate-y-0.5 hover:shadow-xs'
      }`}
    >
      {logoInfo && !imgFailed ? (
        <span className="inline-flex items-center justify-center dark:bg-white/95 dark:rounded-lg dark:px-2 dark:py-0.5">
          <img
            src={logoInfo.src}
            alt={name}
            onError={() => setImgFailed(true)}
            className={`${logoInfo.imgClass} max-w-[78px] w-auto object-contain mix-blend-multiply transition-all duration-300 ${
              isSelected ? 'opacity-100 scale-105' : 'opacity-90 group-hover:opacity-100'
            }`}
          />
        </span>
      ) : (
        <span className="text-xs sm:text-sm font-semibold tracking-tight whitespace-nowrap text-black dark:text-[#F5F5F7]">
          {name}
        </span>
      )}

      {/* Animated active bottom indicator */}
      <span
        aria-hidden="true"
        className={`absolute bottom-0 left-1/2 -translate-x-1/2 h-[2.5px] rounded-full bg-black dark:bg-white transition-all duration-300 ease-out ${
          isSelected ? 'w-8 opacity-100' : 'w-0 opacity-0'
        }`}
      />
    </Link>
  );
}
