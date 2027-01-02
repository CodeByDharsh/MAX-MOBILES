import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, Image as ImageIcon, Check, ShieldCheck, BatteryCharging } from 'lucide-react';
import {
  formatPriceINR,
  getProductPricing,
  isAppleIphone,
  isProductInStock,
  getDisplayProductCode,
  getProductWarranties,
} from '../lib/catalog.js';
import { toggleFavorite } from '../hooks/useFavorites.js';
import { addToCart } from '../hooks/useCart.js';

function formatCompactWarranty(text) {
  if (!text) return '';
  return text.replace(/1 Day Store Checking Warranty/gi, '1 Day Store Warranty');
}

export default function ProductCard({ product, isSaved = false }) {
  const [justAdded, setJustAdded] = useState(false);

  const imageSrc = product.image_url || product.image_urls?.[0] || null;
  const outOfStock = !isProductInStock(product);
  const { sellingPrice, originalPrice, discountPercent } = getProductPricing(product);
  const showBatteryBadge = isAppleIphone(product) && Boolean(product.battery_health?.trim());
  const productCode = getDisplayProductCode(product);
  const warranties = getProductWarranties(product);

  const handleAddToCart = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (outOfStock) return;
    addToCart(product, 1);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1400);
  };

  return (
    <article className="group relative flex flex-col overflow-hidden rounded-2xl border border-[#E5E5E5] dark:border-[#2A2A2D] bg-[#F5F5F7] dark:bg-[#161618] p-2.5 transition-all duration-300 ease-out hover:-translate-y-1 hover:border-black/25 dark:hover:border-white/25 hover:bg-white dark:hover:bg-[#1C1C1F] hover:shadow-[0_18px_40px_rgba(0,0,0,0.08)] sm:p-3">
      <Link
        to={`/product/${product.id}`}
        state={{ product }}
        className="flex flex-1 flex-col min-w-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1428A0] rounded-xl"
      >
        {/* Studio Photo Frame */}
        <div className="relative mb-2 flex aspect-square w-full items-center justify-center overflow-hidden rounded-xl border border-[#E5E5E5]/70 dark:border-[#2A2A2D] bg-white sm:mb-3">
          {imageSrc ? (
            <img
              src={imageSrc}
              alt={product.name}
              loading="lazy"
              className={`h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.06] ${
                outOfStock ? 'opacity-60 grayscale-[30%]' : ''
              }`}
            />
          ) : (
            <ImageIcon className={`h-10 w-10 text-[#A1A1AA] ${outOfStock ? 'opacity-60' : ''}`} />
          )}

          {outOfStock ? (
            <span className="absolute left-2 top-2 rounded-full bg-red-600 px-2.5 py-0.5 text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-white shadow-xs">
              OUT OF STOCK
            </span>
          ) : (
            discountPercent > 0 && (
              <span className="absolute left-2 top-2 rounded-full bg-emerald-600 px-2 py-0.5 text-[10px] font-bold text-white shadow-xs">
                -{discountPercent}%
              </span>
            )
          )}
        </div>

        {/* Minimal Editorial Info */}
        <div className="flex flex-1 flex-col items-center text-center w-full min-w-0">
          {(productCode || product.stock_type || showBatteryBadge) && (
            <div className="mb-1 flex flex-wrap items-center justify-center gap-1">
              {productCode && (
                <span className="rounded-full bg-white dark:bg-[#0A0A0A] border border-[#E5E5E5] dark:border-[#2A2A2D] px-1.5 py-0.5 font-mono text-[9px] font-semibold text-[#1428A0] dark:text-[#60A5FA]">
                  {productCode}
                </span>
              )}
              {product.stock_type && (
                <span className="rounded-full bg-white dark:bg-[#0A0A0A] border border-[#E5E5E5] dark:border-[#2A2A2D] px-2 py-0.5 text-[9px] font-semibold uppercase tracking-wide text-[#555555] dark:text-[#A1A1AA]">
                  {product.stock_type}
                </span>
              )}
              {showBatteryBadge && (
                <span className="inline-flex items-center gap-0.5 rounded-full bg-white dark:bg-[#0A0A0A] border border-[#E5E5E5] dark:border-[#2A2A2D] px-1.5 py-0.5 text-[9px] font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
                  <BatteryCharging className="h-2.5 w-2.5 text-emerald-600" />
                  <span>{product.battery_health}</span>
                </span>
              )}
            </div>
          )}

          <h3 className="line-clamp-2 font-display text-xs font-semibold leading-snug tracking-[-0.015em] text-[#1D1D1F] dark:text-[#F5F5F7] transition-colors group-hover:text-[#0066CC] dark:group-hover:text-[#60A5FA] sm:text-sm">
            {product.name}
          </h3>

          <div className="mt-1 flex flex-wrap items-baseline justify-center gap-1.5 sm:mt-1.5">
            <span className="font-display text-sm font-bold text-[#1D1D1F] dark:text-white sm:text-base tabular-nums">
              {formatPriceINR(sellingPrice)}
            </span>
            {originalPrice && (
              <span className="text-[11px] text-[#888888] dark:text-[#A1A1AA] line-through tabular-nums">
                {formatPriceINR(originalPrice)}
              </span>
            )}
          </div>

          {warranties.length > 0 && (
            <div className="mt-1.5 w-full max-w-full space-y-0.5 px-0.5">
              {warranties.map((w, idx) => (
                <p
                  key={`w-${idx}`}
                  className="flex items-center justify-center gap-1 max-w-full text-[11px] font-medium leading-snug text-center text-[#1428A0] dark:text-[#60A5FA] break-words"
                >
                  {idx === 0 && <ShieldCheck className="h-3 w-3 shrink-0" />}
                  <span className="break-words">{formatCompactWarranty(w)}</span>
                </p>
              ))}
            </div>
          )}
        </div>
      </Link>

      {/* Action Buttons: Samsung Flagship Vertical Stack (Buy + View details) */}
      <div className="mt-auto flex flex-col gap-2 pt-3">
        <button
          type="button"
          disabled={outOfStock}
          onClick={handleAddToCart}
          aria-label={`Buy ${product.name}`}
          className={`inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-full px-4 text-sm font-semibold whitespace-nowrap transition-colors ${
            outOfStock
              ? 'bg-neutral-200 dark:bg-neutral-800 text-neutral-500 dark:text-neutral-400 cursor-not-allowed'
              : justAdded
                ? 'bg-emerald-600 text-white cursor-pointer'
                : 'bg-[#0066CC] hover:bg-[#0052A3] text-white cursor-pointer'
          }`}
        >
          {outOfStock ? (
            <span>Out of Stock</span>
          ) : justAdded ? (
            <>
              <Check className="h-4 w-4 shrink-0" />
              <span>Added to Cart</span>
            </>
          ) : (
            <span>Buy</span>
          )}
        </button>

        <Link
          to={`/product/${product.id}`}
          state={{ product }}
          className="inline-flex h-10 w-full items-center justify-center rounded-full bg-transparent border border-neutral-300 dark:border-neutral-600 px-4 text-sm font-semibold text-neutral-900 dark:text-white hover:border-black dark:hover:border-white whitespace-nowrap transition-colors"
        >
          View details
        </Link>
      </div>

      {/* Save Heart */}
      <button
        type="button"
        onClick={() => toggleFavorite(product)}
        aria-pressed={isSaved}
        aria-label={`${isSaved ? 'Remove' : 'Save'} ${product.name} ${
          isSaved ? 'from' : 'to'
        } saved gadgets`}
        className="absolute right-4 top-4 z-10 flex h-8 w-8 items-center justify-center rounded-full border border-[#E5E5E5] dark:border-[#2A2A2D] bg-white/95 dark:bg-[#161618]/95 text-[#555555] dark:text-[#A1A1AA] shadow-sm transition-colors hover:text-[#0066CC] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1428A0] sm:right-5 sm:top-5"
      >
        <Heart className={`h-3.5 w-3.5 ${isSaved ? 'fill-[#1428A0] text-[#1428A0]' : ''}`} />
      </button>
    </article>
  );
}
