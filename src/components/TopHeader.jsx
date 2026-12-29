import { useState, useEffect, useRef } from 'react';
import { Link, NavLink, useNavigate, useLocation } from 'react-router-dom';
import { Search, ShoppingCart, Menu, X, MapPin } from 'lucide-react';

const MOBILE_NAV_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'Gadgets', to: '/gadgets' },
  { label: 'Mobiles', to: '/mobiles' },
  { label: 'Game', to: '/game' },
  { label: 'Accessories', to: '/accessories' },
  { label: 'Contact', to: '/contact' },
];

export default function TopHeader({ searchQuery = '', onSearchChange }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [feedback, setFeedback] = useState('');
  const searchInputRef = useRef(null);
  const navigate = useNavigate();
  const location = useLocation();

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

  const handleQueryInput = (value) => {
    onSearchChange?.(value);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (location.pathname !== '/') {
      navigate('/');
    }
    const trimmed = searchQuery.trim();
    if (!trimmed) {
      setFeedback('Type a phone, brand, storage, or gadget to filter Today\'s Stock.');
    }
  };

  const handleClearSearch = () => {
    onSearchChange?.('');
  };

  const handleCartClick = () => {
    setFeedback('Your cart is empty (0 items) — online checkout coming soon.');
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-[#0D0D0D]/95 backdrop-blur-md border-b border-white/[0.08]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 sm:h-[72px] items-center justify-between gap-3 sm:gap-6">
          {/* Left: Shop Logo */}
          <Link
            to="/"
            onClick={() => setMenuOpen(false)}
            className="flex items-center gap-2.5 sm:gap-3 shrink-0 group focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] rounded-lg"
            aria-label="MAX MOBILES Home"
          >
            <div className="h-11 w-11 sm:h-12 sm:w-12 rounded-lg overflow-hidden bg-[#101010] border border-[#D4AF37]/30 group-hover:border-[#D4AF37]/70 transition-colors shrink-0">
              <img
                src="/maxmobi.jpeg"
                alt="MAX MOBILES Logo"
                className="h-full w-full object-cover scale-105"
              />
            </div>
            <div className="flex flex-col leading-tight">
              <span className="font-display text-base sm:text-lg font-extrabold tracking-wider gold-gradient-text">
                MAX MOBILES
              </span>
              <span className="text-[10px] sm:text-[11px] font-medium text-[#A1A1AA] tracking-wide flex items-center gap-1">
                <MapPin className="h-2.5 w-2.5 text-[#D4AF37]" />
                OMR Chennai
              </span>
            </div>
          </Link>

          {/* Right: Search, Cart, Mobile Menu */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {/* Desktop / Tablet visible search bar */}
            <form
              onSubmit={handleSearchSubmit}
              className="hidden sm:flex items-center w-56 md:w-72 lg:w-80 rounded-full bg-[#171717] border border-white/10 focus-within:border-[#D4AF37]/70 focus-within:bg-[#1C1C1C] transition-all px-3.5 py-2"
              role="search"
            >
              <Search className="h-4 w-4 text-[#A1A1AA] shrink-0 mr-2.5" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => handleQueryInput(e.target.value)}
                placeholder="Search mobiles, gadgets..."
                aria-label="Search mobiles and gadgets"
                className="w-full bg-transparent text-sm text-white placeholder-[#A1A1AA] focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={handleClearSearch}
                  aria-label="Clear search"
                  className="ml-1.5 text-[#A1A1AA] hover:text-white transition-colors shrink-0 cursor-pointer"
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
              className="sm:hidden flex h-10 w-10 items-center justify-center rounded-full bg-[#171717] border border-white/10 text-white hover:border-[#D4AF37]/60 hover:text-[#D4AF37] transition-colors cursor-pointer"
            >
              {mobileSearchOpen ? <X className="h-[18px] w-[18px]" /> : <Search className="h-[18px] w-[18px]" />}
            </button>

            {/* Cart icon with 0 badge */}
            <button
              type="button"
              onClick={handleCartClick}
              aria-label="Shopping cart, 0 items"
              className="relative flex h-10 w-10 items-center justify-center rounded-full bg-[#171717] border border-white/10 text-white hover:border-[#D4AF37]/60 hover:text-[#D4AF37] transition-colors cursor-pointer"
            >
              <ShoppingCart className="h-[18px] w-[18px]" />
              <span
                aria-hidden="true"
                className="absolute -top-1 -right-1 flex h-[18px] min-w-[18px] items-center justify-center rounded-full gold-gradient-bg px-1 text-[10px] font-bold text-[#0D0D0D] ring-2 ring-[#0D0D0D]"
              >
                0
              </span>
            </button>

            {/* Mobile Menu / More icon */}
            <button
              type="button"
              onClick={() => {
                setMenuOpen((prev) => !prev);
                setMobileSearchOpen(false);
              }}
              aria-label="Toggle menu"
              aria-expanded={menuOpen}
              className="md:hidden flex h-10 w-10 items-center justify-center rounded-full bg-[#171717] border border-white/10 text-white hover:border-[#D4AF37]/60 hover:text-[#D4AF37] transition-colors cursor-pointer"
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
              className="flex items-center rounded-full bg-[#171717] border border-[#D4AF37]/40 px-4 py-2.5"
              role="search"
            >
              <Search className="h-4 w-4 text-[#D4AF37] shrink-0 mr-2.5" />
              <input
                ref={searchInputRef}
                type="search"
                value={searchQuery}
                onChange={(e) => handleQueryInput(e.target.value)}
                placeholder="Search mobiles, gadgets, brands..."
                aria-label="Search mobiles and gadgets"
                className="w-full bg-transparent text-sm text-white placeholder-[#A1A1AA] focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={handleClearSearch}
                  aria-label="Clear search"
                  className="mr-2 text-[#A1A1AA] hover:text-white shrink-0 cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
              <button
                type="submit"
                className="rounded-full bg-[#D4AF37] px-3 py-1 text-xs font-semibold text-[#0D0D0D] shrink-0 cursor-pointer"
              >
                Go
              </button>
            </form>
          </div>
        )}

        {/* Transient status notice for cart clicks */}
        {feedback && (
          <div
            role="status"
            className="mb-3 flex items-center justify-between gap-3 rounded-xl bg-[#171717] border border-[#D4AF37]/30 px-4 py-2.5 text-xs sm:text-sm text-[#F3DA82] animate-fade-in"
          >
            <span>{feedback}</span>
            <button
              type="button"
              onClick={() => setFeedback('')}
              aria-label="Dismiss notice"
              className="text-[#A1A1AA] hover:text-white transition-colors shrink-0 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>

      {/* Mobile Dropdown Drawer */}
      {menuOpen && (
        <div className="md:hidden border-t border-white/[0.08] bg-[#121212] animate-fade-in">
          <div className="mx-auto max-w-7xl px-4 py-4">
            <p className="mb-2.5 px-3 text-[11px] font-semibold uppercase tracking-widest text-[#A1A1AA]">
              Browse Categories
            </p>
            <div className="grid grid-cols-2 gap-2">
              {MOBILE_NAV_LINKS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  onClick={() => setMenuOpen(false)}
                  className={({ isActive }) =>
                    `rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors border ${
                      isActive
                        ? 'bg-[#D4AF37]/15 border-[#D4AF37]/50 text-[#F3DA82]'
                        : 'bg-[#171717] border-white/[0.06] text-white hover:border-[#D4AF37]/30 hover:text-[#D4AF37]'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
            </div>
            <div className="mt-4 pt-3 border-t border-white/[0.06] flex items-center justify-between text-xs text-[#A1A1AA] px-1">
              <span>Pre-Owned Gadgets &amp; Electronics</span>
              <span className="text-[#D4AF37] font-medium">OMR Chennai</span>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
