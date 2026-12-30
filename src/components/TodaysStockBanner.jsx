import { useState, useEffect, useMemo, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  PackageOpen,
  AlertCircle,
  X,
  Image as ImageIcon,
  Heart,
} from 'lucide-react';
import { useReveal } from '../hooks/useReveal.js';
import useFavorites, { toggleFavorite } from '../hooks/useFavorites.js';

function formatPriceINR(value) {
  const num = Number(value);
  if (Number.isNaN(num)) return '₹0';
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(num);
}

const BRAND_ALIASES = {
  apple: ['apple', 'iphone', 'ipad', 'macbook', 'airpods', 'watch'],
  samsung: ['samsung', 'galaxy'],
  oneplus: ['oneplus', 'one plus', 'nord'],
  xiaomi: ['xiaomi', 'redmi', 'mi', 'poco'],
  vivo: ['vivo', 'iqoo'],
  oppo: ['oppo'],
  realme: ['realme'],
  nothing: ['nothing', 'cmf'],
  google: ['google', 'pixel'],
};

const ANNOUNCEMENTS = [
  'Mobiles & Gadgets Updated Daily',
  'Quality-Checked Smartphones & Gadgets',
  'Exchange Your Old Phone In-Store',
  'Visit MAX MOBILES — OMR Chennai',
];

const OFFER_SLIDES = [
  {
    id: 'arrivals',
    eyebrow: 'Daily Drop • OMR Chennai',
    title: 'Latest Arrivals',
    subtitle: 'Quality-checked smartphones & flagships updated every day.',
    cta: 'Shop Now',
    image: '/offers/iphone-arrival.jpeg',
    bgClass: 'from-[#F5F5F7] via-[#F7F7F9] to-[#EEF2FF]',
  },
  {
    id: 'exchange',
    eyebrow: 'Instant Valuation',
    title: 'Exchange Offers',
    subtitle: 'Trade in your old phone at Thoraipakkam for top upgrade value.',
    cta: 'Shop Now',
    image: '/offers/samsung-exchange.jpeg',
    bgClass: 'from-[#F5F5F7] via-[#F8F7FA] to-[#F3E8FF]',
  },
  {
    id: 'emi',
    eyebrow: 'Flexible Monthly Plans',
    title: 'Easy EMI Available',
    subtitle: 'Upgrade today on mobiles, gaming consoles & laptops.',
    cta: 'Shop Now',
    image: '/offers/gaming-emi.jpeg',
    bgClass: 'from-[#F5F5F7] via-[#F6F8FA] to-[#E0F2FE]',
  },
];

function matchesBrandFilter(product, selectedBrand) {
  if (!selectedBrand) return true;
  const normalizedSelected = selectedBrand.trim().toLowerCase();
  const searchable = [product.brand, product.name, product.category]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();

  const aliases = BRAND_ALIASES[normalizedSelected];
  if (aliases) {
    return aliases.some((alias) => searchable.includes(alias));
  }
  return searchable.includes(normalizedSelected);
}

function matchesCategoryFilter(product, selectedCategory) {
  if (!selectedCategory) return true;
  const cat = (product.category || '').trim().toLowerCase();
  const name = (product.name || '').trim().toLowerCase();
  const target = selectedCategory.trim().toLowerCase();

  if (target === 'mobiles') {
    return cat.includes('mobile') || cat.includes('phone') || name.includes('iphone');
  }
  if (target === 'gadgets') {
    return (
      cat.includes('gadget') ||
      cat.includes('watch') ||
      cat.includes('tablet') ||
      cat.includes('ipad') ||
      cat.includes('laptop') ||
      cat.includes('audio') ||
      cat.includes('game') ||
      cat.includes('console') ||
      cat.includes('accessor')
    );
  }
  return cat.includes(target);
}

export default function TodaysStockBanner({
  products = [],
  loading = false,
  error = '',
  selectedBrand = null,
  selectedCategory = null,
  searchQuery = '',
  onClearBrand,
  onClearCategory,
  onClearSearch,
}) {
  const [activeSlide, setActiveSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const touchStartX = useRef(null);
  const stockReveal = useReveal();
  const favorites = useFavorites();

  useEffect(() => {
    if (isPaused) return;
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % OFFER_SLIDES.length);
    }, 4500);
    return () => clearInterval(timer);
  }, [isPaused]);

  const handleTouchStart = (e) => {
    touchStartX.current = e.touches[0].clientX;
    setIsPaused(true);
  };

  const handleTouchEnd = (e) => {
    if (touchStartX.current === null) return;
    const diff = touchStartX.current - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 40) {
      setActiveSlide((prev) =>
        diff > 0
          ? (prev + 1) % OFFER_SLIDES.length
          : (prev - 1 + OFFER_SLIDES.length) % OFFER_SLIDES.length,
      );
    }
    touchStartX.current = null;
    setIsPaused(false);
  };

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredProducts = useMemo(() => {
    const tokens = normalizedQuery
      .split(/\s+/)
      .filter(Boolean);

    return products.filter((product) => {
      if (!matchesBrandFilter(product, selectedBrand)) {
        return false;
      }

      if (!matchesCategoryFilter(product, selectedCategory)) {
        return false;
      }

      if (tokens.length > 0) {
        const haystack = [
          product.name,
          product.brand,
          product.category,
          product.storage,
          product.colour,
          product.condition,
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();

        if (!tokens.every((token) => haystack.includes(token))) {
          return false;
        }
      }

      return true;
    });
  }, [products, selectedBrand, selectedCategory, normalizedQuery]);

  const hasActiveFilter = Boolean(selectedBrand || selectedCategory || normalizedQuery);

  return (
    <div className="bg-white">
      {/* Subtle Scrolling Announcement Strip */}
      <div
        aria-label="Store announcements"
        className="announcement-strip w-full overflow-hidden bg-[#F5F5F7] border-b border-[#E5E5E5] py-2"
      >
        <div className="announcement-track text-[11px] sm:text-xs font-medium text-[#555555] tracking-wide">
          {[...ANNOUNCEMENTS, ...ANNOUNCEMENTS].map((text, idx) => (
            <span key={idx} className="inline-flex items-center whitespace-nowrap px-6">
              <span className="h-1 w-1 rounded-full bg-[#1428A0] mr-3" />
              {text}
            </span>
          ))}
        </div>
      </div>

      {/* Compact Auto-Sliding / Swipeable Offer & Deals Carousel */}
      <section
        aria-label="Featured offers and deals"
        className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-4 sm:pt-6 pb-2 sm:pb-4"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl border border-[#E5E5E5] bg-[#F5F5F7]">
          <div
            className="flex transition-transform duration-500 ease-out"
            style={{ transform: `translateX(-${activeSlide * 100}%)` }}
          >
            {OFFER_SLIDES.map((slide) => (
              <div
                key={slide.id}
                className={`w-full shrink-0 bg-gradient-to-r ${slide.bgClass}`}
              >
                <div className="grid grid-cols-12 items-center gap-3 sm:gap-6 px-5 py-5 sm:px-10 sm:py-7 lg:px-14 lg:py-8 min-h-[170px] sm:min-h-[210px] lg:min-h-[235px]">
                  <div className="col-span-7 sm:col-span-8 space-y-2 sm:space-y-3">
                    <p className="text-[10px] sm:text-xs font-bold uppercase tracking-[0.14em] text-[#1428A0]">
                      {slide.eyebrow}
                    </p>
                    <h1 className="font-display text-xl sm:text-3xl lg:text-4xl font-extrabold tracking-[-0.025em] text-black leading-tight">
                      {slide.title}
                    </h1>
                    <p className="text-xs sm:text-sm lg:text-base text-[#555555] max-w-lg line-clamp-2">
                      {slide.subtitle}
                    </p>
                    <div className="pt-1">
                      <a
                        href="#stock-grid"
                        className="inline-flex items-center gap-1.5 rounded-full bg-black hover:bg-[#1428A0] px-4 py-2 sm:px-5 sm:py-2.5 text-xs sm:text-sm font-semibold text-white transition-colors"
                      >
                        <span>{slide.cta}</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </a>
                    </div>
                  </div>

                  <div className="col-span-5 sm:col-span-4 flex items-center justify-end pr-2 sm:pr-4">
                    <div className="h-28 w-28 sm:h-40 sm:w-40 lg:h-44 lg:w-44 overflow-hidden rounded-2xl bg-white border border-[#E5E5E5] shadow-sm">
                      <img
                        src={slide.image}
                        alt={slide.title}
                        className="h-full w-full object-cover"
                      />
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Desktop Prev/Next Arrows */}
          <button
            type="button"
            onClick={() =>
              setActiveSlide((prev) => (prev - 1 + OFFER_SLIDES.length) % OFFER_SLIDES.length)
            }
            aria-label="Previous offer slide"
            className="hidden sm:flex absolute left-3 top-1/2 -translate-y-1/2 h-8 w-8 items-center justify-center rounded-full bg-white/90 border border-[#E5E5E5] text-black shadow-xs hover:border-black transition-colors cursor-pointer"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setActiveSlide((prev) => (prev + 1) % OFFER_SLIDES.length)}
            aria-label="Next offer slide"
            className="hidden sm:flex absolute right-3 top-1/2 -translate-y-1/2 h-8 w-8 items-center justify-center rounded-full bg-white/90 border border-[#E5E5E5] text-black shadow-xs hover:border-black transition-colors cursor-pointer"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>

        {/* Dot Indicators */}
        <div className="mt-2.5 flex items-center justify-center gap-1.5" role="tablist" aria-label="Offer slides">
          {OFFER_SLIDES.map((slide, idx) => {
            const isActive = idx === activeSlide;
            return (
              <button
                key={slide.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-label={`Show ${slide.title}`}
                onClick={() => setActiveSlide(idx)}
                className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                  isActive ? 'w-6 bg-black' : 'w-1.5 bg-[#D4D4D8] hover:bg-[#A1A1AA]'
                }`}
              />
            );
          })}
        </div>
      </section>

      {/* Studio Product Grid */}
      <section
        id="stock-grid"
        ref={stockReveal.ref}
        aria-labelledby="available-stock-heading"
        className={`scroll-mt-24 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 sm:py-12 lg:py-16 space-y-8 reveal ${
          stockReveal.visible ? 'reveal-visible' : ''
        }`}
      >
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#E5E5E5] pb-5">
          <div>
            <h2
              id="available-stock-heading"
              className="font-display text-2xl sm:text-3xl font-bold tracking-[-0.02em] text-black"
            >
              Available Mobiles &amp; Gadgets
            </h2>
            <p className="mt-1 text-sm text-[#555555]">
              {loading
                ? 'Loading latest arrivals...'
                : hasActiveFilter
                  ? `Showing ${filteredProducts.length} of ${products.length} item${products.length === 1 ? '' : 's'}`
                  : `${products.length} verified device${products.length === 1 ? '' : 's'} ready in store`}
            </p>
          </div>

          {hasActiveFilter && (
            <div className="flex flex-wrap items-center gap-2 animate-fade-in">
              {selectedCategory && (
                <button
                  type="button"
                  onClick={() => onClearCategory?.()}
                  className="inline-flex items-center gap-1.5 rounded-full bg-black px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#1428A0] transition-colors cursor-pointer"
                >
                  {selectedCategory}
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
              {selectedBrand && (
                <button
                  type="button"
                  onClick={() => onClearBrand?.()}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#F5F5F7] border border-black/30 px-3.5 py-1.5 text-xs font-semibold text-black hover:bg-black hover:text-white transition-colors cursor-pointer"
                >
                  {selectedBrand}
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
              {normalizedQuery && (
                <button
                  type="button"
                  onClick={() => onClearSearch?.()}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#F5F5F7] border border-[#E5E5E5] px-3.5 py-1.5 text-xs font-semibold text-black hover:border-black transition-colors cursor-pointer"
                >
                  Search: &ldquo;{searchQuery.trim()}&rdquo;
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          )}
        </div>

        {/* Loading Skeleton */}
        {loading && (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-5 xl:grid-cols-6">
            {[1, 2, 3, 4].map((slot) => (
              <div
              key={slot}
              className="rounded-2xl border border-[#E5E5E5] bg-[#F7F7F7] p-3 animate-pulse sm:rounded-3xl sm:p-5"
              >
              <div className="mb-3 aspect-square w-full rounded-xl bg-[#EAEAEA] sm:mb-5 sm:rounded-2xl" />
              <div className="mx-auto mb-3 h-4 w-3/4 rounded bg-[#E0E0E0]" />
              <div className="mx-auto mb-4 h-4 w-1/3 rounded bg-[#E5E5E5] sm:mb-5" />
                <div className="h-9 w-28 mx-auto rounded-full bg-[#E0E0E0]" />
              </div>
            ))}
          </div>
        )}

        {/* Error State */}
        {!loading && error && (
          <div
            role="alert"
            className="rounded-3xl bg-[#F5F5F7] border border-[#E5E5E5] px-6 py-12 text-center"
          >
            <AlertCircle className="h-8 w-8 text-[#555555] mx-auto mb-3" />
            <p className="text-base font-semibold text-black">
              Unable to load Today&apos;s Stock
            </p>
            <p className="text-sm text-[#555555] mt-1 max-w-md mx-auto">{error}</p>
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && filteredProducts.length === 0 && (
          <div className="rounded-3xl bg-[#F5F5F7] border border-[#E5E5E5] px-6 py-16 text-center animate-fade-in">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-white border border-[#E5E5E5] text-black mb-4">
              <PackageOpen className="h-6 w-6" />
            </div>

            <h3 className="font-display text-xl font-bold text-black max-w-lg mx-auto">
              {selectedBrand
                ? `No ${selectedBrand} stock added yet — check back soon or WhatsApp us to request!`
                : hasActiveFilter
                  ? 'No matching devices found'
                  : 'No stock listed yet'}
            </h3>

            <p className="mt-2 text-sm text-[#555555] max-w-md mx-auto">
              {hasActiveFilter
                ? 'Tap "View all stock" to browse all available arrivals in our Thoraipakkam store.'
                : 'New devices added by the store will appear here automatically.'}
            </p>

            {hasActiveFilter && (
              <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    onClearBrand?.();
                    onClearCategory?.();
                    onClearSearch?.();
                  }}
                  className="inline-flex items-center rounded-full bg-black px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#1428A0] transition-colors cursor-pointer"
                >
                  View all stock
                </button>
                <a
                  href={`https://wa.me/917305685950?text=${encodeURIComponent(
                    `Hi MAX MOBILES, I'm looking for ${selectedBrand || selectedCategory || searchQuery || 'pre-owned stock'}.`,
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center rounded-full bg-white border border-[#E5E5E5] hover:border-black px-6 py-2.5 text-sm font-semibold text-black transition-colors"
                >
                  WhatsApp us
                </a>
              </div>
            )}
          </div>
        )}

        {/* Clean Studio-Style Product Grid with gentle hover zoom + shadow lift */}
        {!loading && !error && filteredProducts.length > 0 && (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-5 xl:grid-cols-6">
            {filteredProducts.map((product) => {
              const isSaved = favorites.some(
                (favorite) => String(favorite.id) === String(product.id),
              );

              return (
                <article
                  key={product.id}
                  className="group relative flex flex-col rounded-2xl border border-[#E5E5E5] bg-[#F7F7F7] p-2.5 transition-all duration-300 ease-out hover:-translate-y-1 hover:border-black/25 hover:bg-white hover:shadow-[0_18px_40px_rgba(0,0,0,0.08)] sm:rounded-2xl sm:p-3 lg:p-3"
                >
                  <Link
                    to={`/product/${product.id}`}
                    state={{ product }}
                    className="flex flex-1 flex-col focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1428A0]"
                  >
                    {/* Studio Photo Frame */}
                    <div className="mb-2 flex aspect-square w-full items-center justify-center overflow-hidden rounded-xl border border-[#E5E5E5]/70 bg-white sm:mb-3">
                      {product.image_url || product.image_urls?.[0] ? (
                        <img
                          src={product.image_url || product.image_urls[0]}
                          alt={product.name}
                          loading="lazy"
                          className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.06]"
                        />
                      ) : (
                        <ImageIcon className="h-10 w-10 text-[#A1A1AA]" />
                      )}
                    </div>

                    {/* Minimal Editorial Info */}
                    <div className="flex flex-1 flex-col items-center text-center">
                      <h3 className="line-clamp-2 font-display text-xs font-semibold leading-snug tracking-[-0.015em] text-black transition-colors group-hover:text-[#1428A0] sm:text-sm">
                        {product.name}
                      </h3>

                      <p className="mt-1 font-display text-sm font-bold text-black sm:mt-1.5 sm:text-base">
                        {formatPriceINR(product.price)}
                      </p>

                      <div className="mt-auto flex items-center justify-center gap-2 pt-2 sm:pt-3">
                        <span className="inline-flex items-center justify-center rounded-full bg-black px-3 py-1.5 text-[10px] font-semibold text-white transition-colors duration-200 group-hover:bg-[#1428A0] sm:px-3.5 sm:py-2 sm:text-[11px]">
                          View details
                        </span>
                      </div>
                    </div>
                  </Link>
                  <button
                    type="button"
                    onClick={() => toggleFavorite(product)}
                    aria-pressed={isSaved}
                    aria-label={`${isSaved ? 'Remove' : 'Save'} ${product.name} ${
                      isSaved ? 'from' : 'to'
                    } saved gadgets`}
                    className="absolute right-5 top-5 z-10 flex h-9 w-9 items-center justify-center rounded-full border border-[#E5E5E5] bg-white/95 text-[#555555] shadow-sm transition-colors hover:text-[#1428A0] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1428A0] sm:right-8 sm:top-8"
                  >
                    <Heart
                      className={`h-4 w-4 ${
                        isSaved ? 'fill-[#1428A0] text-[#1428A0]' : ''
                      }`}
                    />
                  </button>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
