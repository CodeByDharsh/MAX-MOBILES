import { useState, useEffect, useRef } from 'react';
import { Link, NavLink, useNavigate, useLocation } from 'react-router-dom';
import { Search, ShoppingCart, Menu, X, Heart } from 'lucide-react';
import useFavorites from '../hooks/useFavorites.js';
import useCart from '../hooks/useCart.js';

const MOBILE_NAV_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'Gadgets', to: '/gadgets' },
  { label: 'Mobiles', to: '/mobiles' },
  { label: 'Game', to: '/game' },
  { label: 'Accessories', to: '/accessories' },
  { label: 'Contact', to: '/contact' },
  { label: 'Saved', to: '/saved' },
];

export default function TopHeader({ searchQuery = '', onSearchChange }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [feedback, setFeedback] = useState('');
  const searchInputRef = useRef(null);
  const navigate = useNavigate();
  const location = useLocation();
  const favorites = useFavorites();
  const { totalCount } = useCart();

  useEffect(() => {
    if (mobileSearchOpen && searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, [mobileSearchOpen]);

  useEffect(() => {
    if (!feedback) return;
    const timer = setTimeout(() => setFeedback(''), 3500);
    return () => clearTimeout(timer);
  }, [feedback]);

  const scrollToStockSection = () => {
    const attemptScroll = (retriesLeft = 6) => {
      const target = document.getElementById('stock-grid');
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } else if (retriesLeft > 0) {
        setTimeout(() => attemptScroll(retriesLeft - 1), 60);
      }
    };
    attemptScroll();
  };

  const handleQueryInput = (value) => {
    onSearchChange?.(value);
    if (value.trim() && location.pathname !== '/') {
      navigate('/');
      scrollToStockSection();
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (location.pathname !== '/') {
      navigate('/');
    }
    scrollToStockSection();
    setMobileSearchOpen(false);
  };

  const handleClearSearch = () => {
    onSearchChange?.('');
  };

  const handleCartClick = () => {
    setFeedback('Your cart is empty (0 items) — online checkout coming soon.');
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-white/95 dark:bg-[#0A0A0A]/95 backdrop-blur-md border-b border-[#E5E5E5] dark:border-[#2A2A2D] transition-colors duration-200">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between gap-4">
          {/* Left: Original Black-Background Logo + Syne Wordmark */}
          <Link
            to="/"
            onClick={() => setMenuOpen(false)}
            className="flex items-center gap-2.5 shrink-0 pr-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1428A0] rounded-lg"
            aria-label="MAX MOBILES Home"
          >
            <div className="h-9 w-9 sm:h-10 sm:w-10 rounded-lg overflow-hidden bg-[#0D0D0D] shrink-0 transition-transform duration-200 hover:scale-105">
              <img
                src="/maxmobi.jpeg"
                alt="MAX MOBILES Logo"
                className="h-full w-full object-cover scale-105"
              />
            </div>
            <div className="flex flex-col leading-none">
              <span className="font-logo text-[15px] sm:text-[17px] font-bold tracking-[0.04em] text-black dark:text-[#F5F5F7]">
                MAX MOBILES
              </span>
              <span className="text-[10px] font-medium text-[#555555] dark:text-[#A1A1AA] tracking-wide mt-0.5">
                OMR Chennai
              </span>
            </div>
          </Link>

          {/* Right: Search, Cart, Mobile Menu */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {/* Desktop / Tablet Search Pill */}
            <form
              onSubmit={handleSearchSubmit}
              className="hidden sm:flex items-center w-56 md:w-72 lg:w-80 rounded-full bg-[#F5F5F7] dark:bg-[#161618] border border-transparent dark:border-[#2A2A2D] focus-within:border-[#1428A0] focus-within:bg-white dark:focus-within:bg-[#161618] focus-within:shadow-[0_4px_16px_rgba(20,40,160,0.08)] transition-all duration-200 px-3 py-1.5"
              role="search"
            >
              <button
                type="submit"
                aria-label="Search Today's Stock"
                className="flex h-7 w-7 items-center justify-center rounded-full text-[#555555] dark:text-[#A1A1AA] hover:text-black dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/10 transition-colors shrink-0 mr-1.5 cursor-pointer"
              >
                <Search className="h-4 w-4" />
              </button>
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => handleQueryInput(e.target.value)}
                placeholder="Search mobiles, brands..."
                aria-label="Search mobiles and gadgets"
                className="w-full bg-transparent text-sm text-black dark:text-[#F5F5F7] placeholder-[#555555] dark:placeholder-[#A1A1AA] focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={handleClearSearch}
                  aria-label="Clear search"
                  className="ml-1.5 flex h-6 w-6 items-center justify-center rounded-full text-[#555555] hover:text-black hover:bg-black/5 transition-colors shrink-0 cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </form>

            {/* Mobile search toggle button */}
            <button
              type="button"
              onClick={() => {
                setMobileSearchOpen((prev) => !prev);
                setMenuOpen(false);
              }}
              aria-label="Toggle search bar"
              aria-expanded={mobileSearchOpen}
              className="sm:hidden flex h-9 w-9 items-center justify-center rounded-full text-black dark:text-[#F5F5F7] hover:bg-[#F5F5F7] dark:hover:bg-[#161618] transition-colors cursor-pointer"
            >
              {mobileSearchOpen ? <X className="h-[18px] w-[18px]" /> : <Search className="h-[18px] w-[18px]" />}
            </button>

            {/* Cart icon linking to /cart with live quantity badge */}
            <Link
              to="/cart"
              onClick={() => setMenuOpen(false)}
              aria-label={`Shopping cart, ${totalCount} item${totalCount === 1 ? '' : 's'}`}
              className="relative flex h-9 w-9 items-center justify-center rounded-full text-black dark:text-[#F5F5F7] hover:bg-[#F5F5F7] dark:hover:bg-[#161618] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1428A0]"
            >
              <ShoppingCart className="h-[18px] w-[18px]" />
              <span
                aria-hidden="true"
                className="absolute -top-0.5 -right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-black dark:bg-white px-1 text-[9px] font-bold text-white dark:text-black ring-2 ring-white dark:ring-[#0A0A0A]"
              >
                {totalCount}
              </span>
            </Link>

            {/* Mobile Menu / More icon */}
            <button
              type="button"
              onClick={() => {
                setMenuOpen((prev) => !prev);
                setMobileSearchOpen(false);
              }}
              aria-label="Toggle menu"
              aria-expanded={menuOpen}
              className="md:hidden flex h-9 w-9 items-center justify-center rounded-full text-black hover:bg-[#F5F5F7] transition-colors cursor-pointer"
            >
              {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Expandable Mobile Search Bar */}
        {mobileSearchOpen && (
          <div className="sm:hidden pb-3 animate-fade-in">
            <form
              onSubmit={handleSearchSubmit}
              className="flex items-center rounded-full bg-[#F5F5F7] border border-[#1428A0]/40 focus-within:border-[#1428A0] px-3 py-1.5"
              role="search"
            >
              <button
                type="submit"
                aria-label="Search Today's Stock"
                className="flex h-7 w-7 items-center justify-center rounded-full text-[#555555] hover:text-black shrink-0 mr-1.5 cursor-pointer"
              >
                <Search className="h-4 w-4" />
              </button>
              <input
                ref={searchInputRef}
                type="search"
                value={searchQuery}
                onChange={(e) => handleQueryInput(e.target.value)}
                placeholder="Search mobiles, brands, gadgets..."
                aria-label="Search mobiles and gadgets"
                className="w-full bg-transparent text-sm text-black placeholder-[#555555] focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={handleClearSearch}
                  aria-label="Clear search"
                  className="mr-1.5 text-[#555555] hover:text-black shrink-0 cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
              <button
                type="submit"
                className="rounded-full bg-black px-3.5 py-1 text-xs font-semibold text-white shrink-0 cursor-pointer"
              >
                Go
              </button>
            </form>
          </div>
        )}

        {/* Transient status notice */}
        {feedback && (
          <div
            role="status"
            className="mb-3 flex items-center justify-between gap-3 rounded-2xl bg-[#F5F5F7] border border-[#E5E5E5] px-4 py-2.5 text-xs sm:text-sm text-black animate-fade-in"
          >
            <span>{feedback}</span>
            <button
              type="button"
              onClick={() => setFeedback('')}
              aria-label="Dismiss notice"
              className="text-[#555555] hover:text-black transition-colors shrink-0 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>

      {/* Mobile Dropdown Drawer */}
      {menuOpen && (
        <div className="md:hidden border-t border-[#E5E5E5] bg-white animate-fade-in">
          <div className="mx-auto max-w-7xl px-4 py-4">
            <p className="mb-2.5 px-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#555555]">
              Shop
            </p>
            <div className="grid grid-cols-2 gap-2">
              {MOBILE_NAV_LINKS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  onClick={() => setMenuOpen(false)}
                  className={({ isActive }) =>
                    `rounded-full px-4 py-2 text-sm font-medium transition-colors border text-center ${
                      isActive
                        ? 'bg-black border-black text-white'
                        : 'bg-[#F5F5F7] border-[#E5E5E5] text-black hover:border-black'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
            </div>
            <div className="mt-4 flex items-center justify-between border-t border-[#E5E5E5] px-1 pt-3 text-xs text-[#555555]">
              <NavLink
                to="/saved"
                onClick={() => setMenuOpen(false)}
                className="inline-flex items-center gap-1.5"
              >
                <Heart className="h-3.5 w-3.5" />
                Saved gadgets ({favorites.length})
              </NavLink>
              <span className="font-semibold text-black">OMR Chennai</span>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
