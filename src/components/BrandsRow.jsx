import { X, SlidersHorizontal } from 'lucide-react';

export const BRANDS = [
  'Apple',
  'Samsung',
  'Redmi',
  'OnePlus',
  'Oppo',
  'Vivo',
  'Realme',
  'Sony',
  'JBL',
  'Dell',
];

export default function BrandsRow({ selectedBrand, onSelectBrand }) {
  return (
    <section
      aria-label="Shop by brand"
      className="w-full bg-[#0D0D0D] border-b border-white/[0.06]"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-3.5 sm:py-4">
        <div className="flex items-center gap-2.5 sm:gap-3">
          <span className="hidden sm:inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#A1A1AA] shrink-0 pr-1">
            <SlidersHorizontal className="h-3.5 w-3.5 text-[#D4AF37]" />
            Brands
          </span>

          <div
            role="tablist"
            aria-label="Filter by brand"
            className="flex flex-1 items-center gap-2 overflow-x-auto no-scrollbar snap-x snap-mandatory py-0.5"
          >
            {BRANDS.map((brand) => {
              const isSelected = selectedBrand === brand;
              return (
                <button
                  key={brand}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => onSelectBrand(isSelected ? null : brand)}
                  className={`snap-start shrink-0 whitespace-nowrap rounded-full px-4 py-1.5 sm:py-2 text-xs sm:text-sm font-medium transition-all duration-200 border cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] ${
                    isSelected
                      ? 'bg-[#D4AF37] border-[#D4AF37] text-[#0D0D0D] font-semibold shadow-[0_0_18px_rgba(212,175,55,0.35)]'
                      : 'bg-[#171717] border-white/[0.08] text-white/90 hover:border-[#D4AF37]/50 hover:text-[#F3DA82]'
                  }`}
                >
                  {brand}
                </button>
              );
            })}
          </div>
        </div>

        {/* Filter status message shown when a brand chip is active */}
        {selectedBrand && (
          <div
            role="status"
            className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#171717] border border-[#D4AF37]/35 px-4 py-2.5 animate-fade-in"
          >
            <p className="text-xs sm:text-sm text-[#E4E4E7]">
              Filtering by{' '}
              <span className="font-semibold text-[#D4AF37]">{selectedBrand}</span>{' '}
              <span className="text-[#A1A1AA]">
                — pre-owned {selectedBrand} stock listing coming soon.
              </span>
            </p>
            <button
              type="button"
              onClick={() => onSelectBrand(null)}
              className="inline-flex items-center gap-1 rounded-full bg-white/[0.06] hover:bg-white/[0.12] px-3 py-1 text-xs font-medium text-white transition-colors cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
              Clear
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
