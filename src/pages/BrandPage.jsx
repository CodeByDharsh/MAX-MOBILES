import { useState, useMemo, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, PackageOpen, AlertCircle } from 'lucide-react';
import { BRAND_ITEMS } from '../components/BrandsRow.jsx';
import ProductCard from '../components/ProductCard.jsx';
import useFavorites from '../hooks/useFavorites.js';
import { matchesBrandFilter, matchesCategoryFilter } from '../lib/catalog.js';

const CATEGORY_TABS = ['All', 'Mobiles', 'Gadgets', 'Accessories'];

function resolveBrandDisplayName(brandParam) {
  if (!brandParam) return 'Brand';
  const normalized = brandParam.trim().toLowerCase();
  const match = BRAND_ITEMS.find(
    (b) => b.slug === normalized || b.name.toLowerCase() === normalized,
  );
  if (match) return match.name;
  return brandParam.charAt(0).toUpperCase() + brandParam.slice(1);
}

export default function BrandPage({ products = [], loading = false, error = '' }) {
  const { brandName } = useParams();
  const [activeCategory, setActiveCategory] = useState('All');
  const favorites = useFavorites();

  useEffect(() => {
    setActiveCategory('All');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [brandName]);

  const displayBrand = resolveBrandDisplayName(brandName);

  const brandProducts = useMemo(() => {
    return products.filter((product) => matchesBrandFilter(product, displayBrand));
  }, [products, displayBrand]);

  const filteredProducts = useMemo(() => {
    if (activeCategory === 'All') return brandProducts;
    return brandProducts.filter((product) =>
      matchesCategoryFilter(product, activeCategory),
    );
  }, [brandProducts, activeCategory]);

  return (
    <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      {/* Top Breadcrumb + Header */}
      <div className="mb-6 sm:mb-8 space-y-4">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-black hover:text-[#1428A0] transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Home</span>
        </Link>

        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#E5E5E5] pb-5">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#1428A0]">
              MAX MOBILES • Brand Store
            </p>
            <h1 className="mt-1 font-display text-2xl sm:text-4xl font-extrabold tracking-[-0.025em] text-black">
              {displayBrand} Store — Mobiles &amp; Gadgets
            </h1>
          </div>
          <p className="text-sm font-medium text-[#555555]">
            {loading
              ? 'Loading...'
              : `${filteredProducts.length} item${filteredProducts.length === 1 ? '' : 's'} available`}
          </p>
        </div>

        {/* Category Filter Pills */}
        <div
          role="tablist"
          aria-label={`Filter ${displayBrand} products by category`}
          className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1"
        >
          {CATEGORY_TABS.map((category) => {
            const isSelected = activeCategory === category;
            return (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setActiveCategory(category)}
                className={`shrink-0 whitespace-nowrap rounded-full px-4 py-2 text-xs sm:text-sm font-semibold transition-colors border cursor-pointer ${
                  isSelected
                    ? 'bg-black border-black text-white'
                    : 'bg-[#F5F5F7] border-[#E5E5E5] text-black hover:border-black/40'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>
      </div>

      {/* Loading Skeleton */}
      {loading && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-5">
          {[1, 2, 3, 4, 5].map((slot) => (
            <div
              key={slot}
              className="rounded-2xl border border-[#E5E5E5] bg-[#F7F7F7] p-3 animate-pulse"
            >
              <div className="mb-3 aspect-square w-full rounded-xl bg-[#EAEAEA]" />
              <div className="mx-auto mb-2 h-4 w-3/4 rounded bg-[#E0E0E0]" />
              <div className="mx-auto mb-3 h-4 w-1/3 rounded bg-[#E5E5E5]" />
              <div className="h-8 w-full rounded-full bg-[#E0E0E0]" />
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
            Unable to load {displayBrand} stock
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

          <h2 className="font-display text-xl font-bold text-black max-w-lg mx-auto">
            {activeCategory !== 'All'
              ? `No ${displayBrand} ${activeCategory.toLowerCase()} in stock right now.`
              : `No ${displayBrand} stock added yet — check back soon or WhatsApp us!`}
          </h2>

          <p className="mt-2 text-sm text-[#555555] max-w-md mx-auto">
            Message our Thoraipakkam store on WhatsApp to request a model or browse all
            available arrivals on the homepage.
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            {activeCategory !== 'All' && (
              <button
                type="button"
                onClick={() => setActiveCategory('All')}
                className="inline-flex items-center rounded-full bg-black px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#1428A0] transition-colors cursor-pointer"
              >
                Show all {displayBrand}
              </button>
            )}
            <Link
              to="/"
              className="inline-flex items-center rounded-full bg-black px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#1428A0] transition-colors"
            >
              Return Home
            </Link>
            <a
              href={`https://wa.me/917305685950?text=${encodeURIComponent(
                `Hi MAX MOBILES, I'm looking for ${displayBrand} devices in stock.`,
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center rounded-full bg-white border border-[#E5E5E5] hover:border-[#128C7E] hover:text-[#128C7E] px-6 py-2.5 text-sm font-semibold text-black transition-colors"
            >
              WhatsApp us
            </a>
          </div>
        </div>
      )}

      {/* 2-col mobile / 5-col desktop Product Grid */}
      {!loading && !error && filteredProducts.length > 0 && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-5">
          {filteredProducts.map((product) => {
            const isSaved = favorites.some(
              (fav) => String(fav.id) === String(product.id),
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
  );
}
