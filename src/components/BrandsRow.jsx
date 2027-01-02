import { useLocation } from 'react-router-dom';
import BrandPill from './BrandPill.jsx';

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

export default function BrandsRow() {
  const location = useLocation();
  const activeSlug = location.pathname.startsWith('/brand/')
    ? location.pathname.split('/')[2]?.toLowerCase()
    : null;

  return (
    <section
      aria-label="Shop by brand"
      className="w-full bg-white dark:bg-[#0A0A0A] border-b border-[#E5E5E5] dark:border-[#2A2A2D] transition-colors duration-200"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-4 sm:py-5">
        <div
          aria-label="Browse by brand"
          className="flex items-center gap-2 sm:gap-2.5 overflow-x-auto no-scrollbar snap-x snap-mandatory py-1"
        >
          {BRAND_ITEMS.map((brand) => (
            <BrandPill
              key={brand.slug}
              name={brand.name}
              to={`/brand/${brand.slug}`}
              isSelected={activeSlug === brand.slug}
              flexDesktop
            />
          ))}
        </div>
      </div>
    </section>
  );
}
