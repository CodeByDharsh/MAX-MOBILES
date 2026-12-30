import { Heart, Image as ImageIcon } from 'lucide-react';
import { Link } from 'react-router-dom';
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

export default function SavedPage() {
  const favorites = useFavorites();

  return (
    <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 sm:py-12 lg:py-16">
      <div className="mb-6 border-b border-[#E5E5E5] pb-5 sm:mb-8">
        <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#1428A0]">
          MAX MOBILES • OMR Chennai
        </p>
        <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold tracking-[-0.02em] text-black">
          Saved gadgets
        </h1>
        <p className="mt-1 text-sm text-[#555555]">
          {favorites.length} saved item{favorites.length === 1 ? '' : 's'}
        </p>
      </div>

      {favorites.length === 0 ? (
        <div className="rounded-3xl border border-[#E5E5E5] bg-[#F5F5F7] px-5 py-12 text-center sm:px-8 sm:py-16">
          <Heart className="mx-auto mb-4 h-8 w-8 text-[#555555]" />
          <h2 className="font-display text-lg font-bold text-black">
            No saved gadgets yet
          </h2>
          <p className="mt-2 text-sm text-[#555555]">
            Tap the heart on any product to keep it here.
          </p>
          <Link
            to="/#stock-grid"
            className="mt-5 inline-flex rounded-full bg-black px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1428A0]"
          >
            Browse gadgets
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-3 xl:grid-cols-4">
          {favorites.map((product) => (
            <article
              key={product.id}
              className="relative flex flex-col rounded-2xl border border-[#E5E5E5] bg-[#F7F7F7] p-3 sm:rounded-3xl sm:p-6"
            >
              <Link
                to={`/product/${product.id}`}
                state={{ product }}
                className="group flex flex-1 flex-col focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1428A0]"
              >
                <div className="mb-3 flex aspect-square w-full items-center justify-center overflow-hidden rounded-xl border border-[#E5E5E5]/70 bg-white sm:mb-5 sm:rounded-2xl">
                  {product.image_url || product.image_urls?.[0] ? (
                    <img
                      src={product.image_url || product.image_urls[0]}
                      alt={product.name}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.05]"
                    />
                  ) : (
                    <ImageIcon className="h-9 w-9 text-[#A1A1AA]" />
                  )}
                </div>
                <h2 className="line-clamp-2 font-display text-sm font-bold leading-snug text-black group-hover:text-[#1428A0] sm:text-lg">
                  {product.name}
                </h2>
                <p className="mt-2 font-display text-base font-semibold text-black sm:text-lg">
                  {formatPriceINR(product.price)}
                </p>
                <span className="mt-auto pt-4 text-xs font-semibold text-[#555555]">
                  View details
                </span>
              </Link>
              <button
                type="button"
                onClick={() => toggleFavorite(product)}
                aria-label={`Remove ${product.name} from saved gadgets`}
                className="absolute right-5 top-5 flex h-9 w-9 items-center justify-center rounded-full border border-[#E5E5E5] bg-white text-[#1428A0] shadow-sm transition-colors hover:bg-[#F5F5F7] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1428A0] sm:right-8 sm:top-8"
              >
                <Heart className="h-4 w-4 fill-[#1428A0]" />
              </button>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
