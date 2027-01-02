import { useState, useEffect, useMemo, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  PackageOpen,
  AlertCircle,
  X,
} from 'lucide-react';
import { useReveal } from '../hooks/useReveal.js';
import useFavorites from '../hooks/useFavorites.js';
import ProductCard from './ProductCard.jsx';
import {
  matchesBrandFilter,
  matchesCategoryFilter,
} from '../lib/catalog.js';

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

function isUpdatedToday(product) {
  const now = new Date();
  const isToday = (val) => {
    if (!val) return false;
    const d = new Date(val);
    if (Number.isNaN(d.getTime())) return false;
    return (
      d.getFullYear() === now.getFullYear() &&
      d.getMonth() === now.getMonth() &&
      d.getDate() === now.getDate()
    );
  };
  return isToday(product?.updated_at) || isToday(product?.created_at);
}

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const todayProducts = useMemo(
    () => products.filter(isUpdatedToday),
    [products],
  );

  const filteredProducts = useMemo(() => {
    const tokens = normalizedQuery
      .split(/\s+/)
      .filter(Boolean);

    return todayProducts.filter((product) => {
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
  }, [todayProducts, selectedBrand, selectedCategory, normalizedQuery]);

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
        <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl border border-[#E5E5E5] dark:border-[#2A2A2D] bg-[#F5F5F7] dark:bg-[#161618]">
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
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#E5E5E5] dark:border-[#2A2A2D] pb-5">
          <div>
            <h2
              id="available-stock-heading"
              className="font-display text-2xl sm:text-3xl font-extrabold tracking-[-0.02em] text-black dark:text-[#F5F5F7]"
            >
              TODAY&apos;S STOCK
            </h2>
            <p className="mt-1 text-sm text-[#555555] dark:text-[#A1A1AA]">
              {loading
                ? 'Loading latest arrivals...'
                : hasActiveFilter
                  ? `Showing ${filteredProducts.length} of ${todayProducts.length} freshly updated device${todayProducts.length === 1 ? '' : 's'} today`
                  : `Freshly updated devices today (${todayProducts.length})`}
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
                ? `No ${selectedBrand} stock updated today`
                : hasActiveFilter
                  ? 'No matching devices updated today'
                  : 'No new stock updated today yet'}
            </h3>

            <p className="mt-2 text-sm text-[#555555] max-w-md mx-auto">
              {hasActiveFilter
                ? 'Clear your active filter or browse all available devices by category.'
                : 'Browse our full catalog across Mobiles, Laptops, AirPods, and Accessories:'}
            </p>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
              {hasActiveFilter && (
                <button
                  type="button"
                  onClick={() => {
                    onClearBrand?.();
                    onClearCategory?.();
                    onClearSearch?.();
                  }}
                  className="inline-flex items-center rounded-full bg-black px-5 py-2 text-xs sm:text-sm font-semibold text-white hover:bg-[#1428A0] transition-colors cursor-pointer"
                >
                  Clear filters
                </button>
              )}
              <Link
                to="/category/mobiles"
                className="inline-flex items-center rounded-full bg-white border border-[#E5E5E5] hover:border-black px-4 py-2 text-xs sm:text-sm font-semibold text-black transition-colors"
              >
                Mobiles
              </Link>
              <Link
                to="/category/laptops"
                className="inline-flex items-center rounded-full bg-white border border-[#E5E5E5] hover:border-black px-4 py-2 text-xs sm:text-sm font-semibold text-black transition-colors"
              >
                Laptops
              </Link>
              <Link
                to="/category/airpods"
                className="inline-flex items-center rounded-full bg-white border border-[#E5E5E5] hover:border-black px-4 py-2 text-xs sm:text-sm font-semibold text-black transition-colors"
              >
                AirPods
              </Link>
              <Link
                to="/category/accessories"
                className="inline-flex items-center rounded-full bg-white border border-[#E5E5E5] hover:border-black px-4 py-2 text-xs sm:text-sm font-semibold text-black transition-colors"
              >
                Accessories
              </Link>
            </div>
          </div>
        )}

        {/* Clean Studio-Style Product Grid */}
        {!loading && !error && filteredProducts.length > 0 && (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-5 xl:grid-cols-6">
            {filteredProducts.map((product) => {
              const isSaved = favorites.some(
                (favorite) => String(favorite.id) === String(product.id),
              );

              return (
                <ProductCard
                  key={product.id}
                  product={product}
                  isSaved={isSaved}
                />
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
