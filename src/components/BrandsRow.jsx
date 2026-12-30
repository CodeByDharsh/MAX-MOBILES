import { useState } from 'react';
import { X } from 'lucide-react';

export const BRAND_ITEMS = [
  { name: 'Apple', slug: 'apple', logo: '/brands/apple.webp', imgClass: 'h-6 sm:h-7' },
  { name: 'Samsung', slug: 'samsung', logo: '/brands/samsung.webp', imgClass: 'h-7 sm:h-8 scale-[2.2]' },
  { name: 'OnePlus', slug: 'oneplus', logo: '/brands/oneplus.png', imgClass: 'h-7 sm:h-8 scale-[2.1]' },
  { name: 'Xiaomi', slug: 'xiaomi', logo: '/brands/xiaomi.png', imgClass: 'h-6 sm:h-7' },
  { name: 'Vivo', slug: 'vivo', logo: '/brands/vivo.svg', imgClass: 'h-6 sm:h-[26px]' },
  { name: 'OPPO', slug: 'oppo', logo: '/brands/oppo.svg', imgClass: 'h-6 sm:h-[26px]' },
  { name: 'Realme', slug: 'realme', logo: '/brands/realme.svg', imgClass: 'h-6 sm:h-[26px]' },
  { name: 'Nothing', slug: 'nothing', logo: '/brands/nothing.svg', imgClass: 'h-5 sm:h-[22px]' },
  { name: 'Google', slug: 'google', logo: '/brands/google.svg', imgClass: 'h-6 sm:h-7' },
];

export const BRANDS = [
  ...BRAND_ITEMS.map((b) => b.name),
  'Redmi',
  'Sony',
  'JBL',
  'Dell',
];

function BrandTile({ brand, isSelected, onClick }) {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <button
      type="button"
      role="tab"
      aria-selected={isSelected}
      aria-label={`Filter by ${brand.name}`}
      title={brand.name}
      onClick={onClick}
      className={`snap-start relative shrink-0 lg:shrink lg:flex-1 lg:min-w-0 group flex h-12 sm:h-14 min-w-[88px] overflow-hidden items-center justify-center rounded-2xl px-3.5 lg:px-2 transition-all duration-300 ease-out active:scale-[0.96] border cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1428A0] ${
        isSelected
          ? 'bg-black/[0.04] border-black ring-1 ring-black shadow-[0_6px_18px_rgba(0,0,0,0.12)] -translate-y-0.5'
          : 'bg-white border-[#E5E5E5] hover:bg-[#F7F7F7] hover:border-black/40 hover:-translate-y-0.5 hover:shadow-xs'
      }`}
    >
      {!imgFailed ? (
        <img
          src={brand.logo}
          alt={brand.name}
          onError={() => setImgFailed(true)}
          className={`${brand.imgClass || 'h-6 sm:h-7'} max-w-[78px] w-auto object-contain mix-blend-multiply transition-all duration-300 ${
            isSelected ? 'opacity-100 scale-105' : 'opacity-90 group-hover:opacity-100'
          }`}
        />
      ) : (
        <span className="text-xs sm:text-sm font-semibold tracking-tight whitespace-nowrap text-black">
          {brand.name}
        </span>
      )}

      {/* Animated active bottom indicator */}
      <span
        aria-hidden="true"
        className={`absolute bottom-0 left-1/2 -translate-x-1/2 h-[2.5px] rounded-full bg-black transition-all duration-300 ease-out ${
          isSelected ? 'w-8 opacity-100' : 'w-0 opacity-0'
        }`}
      />
    </button>
  );
}

export default function BrandsRow({ selectedBrand, onSelectBrand }) {
  const handleSelect = (brandName) => {
    const nextBrand = selectedBrand === brandName ? null : brandName;
    onSelectBrand(nextBrand);

    if (nextBrand) {
      const target = document.getElementById('stock-grid');
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  };

  return (
    <section
      aria-label="Shop by brand"
      className="w-full bg-white border-b border-[#E5E5E5]"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-4 sm:py-5">
        <div
          role="tablist"
          aria-label="Filter by brand"
          className="flex items-center gap-2 sm:gap-2.5 overflow-x-auto no-scrollbar snap-x snap-mandatory py-1"
        >
          {BRAND_ITEMS.map((brand) => (
            <BrandTile
              key={brand.slug}
              brand={brand}
              isSelected={selectedBrand === brand.name}
              onClick={() => handleSelect(brand.name)}
            />
          ))}
        </div>

        {/* Subtle active filter confirmation */}
        {selectedBrand && (
          <div
            role="status"
            className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-full bg-[#F5F5F7] border border-[#E5E5E5] px-4 py-1.5 animate-fade-in"
          >
            <p className="text-xs sm:text-sm text-[#555555]">
              Showing <span className="font-semibold text-black">{selectedBrand}</span>{' '}
              arrivals
            </p>
            <button
              type="button"
              onClick={() => onSelectBrand(null)}
              className="inline-flex items-center gap-1 rounded-full bg-white border border-[#E5E5E5] hover:border-black px-3 py-0.5 text-xs font-medium text-black transition-colors cursor-pointer"
            >
              <X className="h-3 w-3" />
              Reset
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
